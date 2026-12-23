import {Transfers} from '../transfer/Transfers'
import {Queue} from '../playlist/Queue'
import {useEffect,useLayoutEffect,useMemo,useRef,useState} from 'react'
import {flushSync} from 'react-dom'
import {Navigation} from './navigation/Navigation'
import {PanelContext,usePanels} from './panels/windows'
import {LinkedLyrics,LinkedQueue,LinkedOutput} from './panels/linked'
import {useHistory} from '../history/history'
import {Reports} from '../history/Reports'
import {RosterDialog} from '../roster/RosterDialog'
import type {Mode} from '../roster/model'
import type {View} from '../history/report'
import {openOutput,publish} from '../projection/sync'
import {SettingsDialog} from '../projection/settings/SettingsDialog'
import {defaults,readSettings,display,idleTheme,songSlides,type Settings} from '../projection/settings/preferences'
import {Editor} from '../library/Editor'
import {MediaPanel} from '../media/MediaPanel'
import type {Song,Draft} from '../library/songs'
import {useProgram} from './useProgram'
import {useLayout} from './layout'
import {usePresentationKeys} from './presentationKeys'
import {Bible} from '../bible/Bible'
import {neighbors,stepIndex} from '../bible/steps'
import {reference} from '../bible/verses'
import {ThemeEditor} from '../themes/Editor'
import {Playlist} from '../playlist/Playlist'
import {Network} from '../remote/Network'
import {execute} from '../remote/commands'
import {Events} from '../events/Events'
import {useSchedule} from '../events/schedule'
import {useTools} from './windows/tools'
import {Commands} from './windows/Commands'
import './panels.css'

export function Control(){
  const [preferences,save]=useState(readSettings)
  const settings=preferences??defaults
  const [setup,configure]=useState<'initial'|'settings'|'clock'|'bible'|null>(preferences?null:'initial')
  useLayoutEffect(()=>{document.documentElement.dataset.accent=settings.accent},[settings.accent])
  const tools=useTools(),network=tools.has('Rede e OBS')
  const {tab,setTab,catalog,update,songs,setSongs,song,setSong,extra,index,select,error,setError,origin,
    media,active,library,theme:slideTheme,slides,current,present,moveReading,apply,add,playlist,output,setOutput,pending,prepare,stop}=useProgram(settings,!!setup||tools.has('Bíblia')||network)
  const idle=output==='idle'
  const reading=extra?.reading
  const windows=usePanels(setError)
  const layout=useLayout(tab,setTab,windows)
  const externalMedia=windows.away.includes('Mídia')
  const {before,after}=useMemo(()=>neighbors(reading,library.editions,settings),[reading,library.editions,settings])
  const playing=reading?.rows.find(v=>reference(v)===slides[index].label)
  const clear=output!=='content'
  const search=useRef<HTMLInputElement>(null)
  const picker=useRef<HTMLInputElement>(null)
  const [live,onAir]=useState(false)
  const [draft,edit]=useState<Draft>()
  const [black,setBlack]=useState(false)
  const [report,showReport]=useState<View>()
  const [rosterMode,openRoster]=useState<Mode>()
  const revision=useHistory(idle||extra?undefined:song,!black&&!clear&&!live,origin,setError)
  const event=useSchedule(catalog.events)
  const theme=useMemo(()=>{
    if(!clear) return display(slideTheme,settings,slides[index],!extra)
    return idleTheme(idle||catalog.events.length?active:slideTheme,settings,event?.asset)
  },[clear,idle,slideTheme,active,event,catalog.events.length,settings,slides,index,extra])
  const stage=slides[index].stage??current
  const following=slides[index+1]??after?.slides[0]
  const nextStage=following?.stage??following?.text??''
  const text=clear?'':current
  function move(direction:number,whole=false){
    if(idle) return
    setOutput('content')
    if(!reading){
      select(i=>Math.max(0,Math.min(slides.length-1,i+direction)))
      return
    }
    const target=stepIndex(slides,index,direction,whole)
    if(slides[target]) select(target)
    else if(target<0&&before) moveReading(before,whole?0:before.slides.length-1)
    else if(target>=slides.length&&after) moveReading(after,0)
  }
  const previous=()=>move(-1)
  const next=()=>move(1)
  const blackout=()=>setBlack(b=>!b)
  const clean=()=>{if(!idle) setOutput(clear?'content':'cleared')}
  function project(row:Song,start=0){
    if(live) media.current?.stop()
    present(row,{start})
  }
  function saved(updated:Song){
    setSongs(rows=>draft?.id?rows.map(row=>row.id===updated.id?updated:row):[...rows,updated])
    if(song?.id===updated.id){
      setSong(updated)
      if(!extra) select(Math.min(index,songSlides(updated,settings).length-1))
    }
    edit(undefined)
  }

  useEffect(()=>{
    if(!song) return
    publish(text,black,idle?undefined:{title:extra?.title??song.title,current:stage,next:nextStage,
      notes:extra||!settings.notes?'':song.notes,end:extra?'Fim da apresentação':'Fim da música'},JSON.stringify(theme),
      {clock:settings.clock,next:settings.next,margin:settings.stage.margin})
      .catch(e=>setError(String(e)))
  },[song,text,black,stage,nextStage,theme,extra,idle,settings])

  usePresentationKeys({previous,next,blackout,clean,verse:reading&&!live?move:undefined,
    transport:live?action=>media.current?.command({action}):undefined,
    mute:live||externalMedia||tab==='Mídia'||tools.has('Mídia')?()=>media.current?.toggleMute():undefined,stop:()=>{
    if(draft) return
    if(idle&&!live&&!black&&tab==='Bíblia') setTab('Letras')
    stop()
    setBlack(false)
  }})

  function open(target:'stage'|'projection',reuse=false){
    setError('')
    openOutput(target,settings,reuse).catch(e=>setError(String(e)))
  }
  if(!song) return <p className="p-8" role="status">{error||'Abrindo biblioteca…'}</p>
  const selected=songs.find(row=>row.id===pending?.id)??song
  const selectedExtra=pending?undefined:extra
  const parts=pending?songSlides(selected,settings):slides
  const at=Math.min(pending?.index??index,parts.length-1)

  const newSong=()=>edit({id:null,title:'',lyrics:'',artist:'',notes:''})
  const editSelected=selectedExtra?undefined:()=>edit(selected)
  function find(){
    if(windows.away.includes('Letras')) return tools.launch('search')
    flushSync(layout.showLetters)
    search.current?.focus();search.current?.select()
  }
  function enqueue(){
    add({type:'song',title:selected.title,songId:selected.id,seconds:180},false)
  }
  function choose(id:number){
    setTab('Letras')
    prepare(!extra&&id===song!.id&&!idle?undefined:{id,index:0})
  }
  const bibleQueue=settings.bible?.showList&&!windows.away.includes('Playlist')
  const bible=<Bible queue={bibleQueue&&<Queue {...playlist} choose={choose} open={()=>tools.launch('Playlist')}/>}
    configure={()=>configure('bible')} reading={settings} playing={playing} library={library} verses={catalog.verses} update={verses=>update(c=>({...c,verses}))}
    show={page=>{if(live) media.current?.stop();present(song,{page})}}
    add={p=>add({type:'bible',title:p.title,passage:p,seconds:p.slides.length*20},!tools.has('Bíblia')&&!settings.bible?.showList)}/>
  const list=<Playlist {...playlist} themes={catalog.themes} songs={songs} add={item=>add(item,false)}
    bible={()=>tools.launch('Bíblia')}/>
  const events=<Events events={catalog.events} current={event} update={events=>update(c=>({...c,events}))}/>
  const themes=<ThemeEditor themes={catalog.themes} active={active} apply={apply} text={current}/>
  function applySettings(next:Settings){
    const delta=Number(next.cover!=='off')-Number(settings.cover!=='off')
    if(delta){
      if(!extra) select(idle?0:Math.max(0,index+delta))
      if(pending) prepare({...pending,index:Math.max(0,at+delta)})
    }
    save(next)
    configure(null)
  }
  return <PanelContext.Provider value={windows}>
    <Navigation tab={tab} go={setTab} live={live} presenting={!idle||live||black} reset={layout.reset} configure={configure}
      open={open} create={newSong} edit={editSelected} report={showReport} roster={openRoster} find={find} launch={tools.launch}/>
    <Transfers queue={playlist.plan} presenting={!idle||live||black} {...{tools,songs,setSongs,catalog,update,settings,applySettings}}/>
    <Commands {...{tools,songs,edit,open,black,clear,idle,blackout,clean}} choose={row=>choose(row.id)}/>
    {error&&<button className="failure" role="alert" onClick={()=>setError('')}>{error} ×</button>}
    <div className={layout.home?'workspace home':'workspace'} style={layout.style}>
      {layout.dividers}
      <Network visible={network} wrap={node=>tools.wrap('Rede e OBS',node)??node}
        state={{text:black||live?'':text,black,clear,live,index,total:slides.length}}
        command={msg=>execute(msg,{next,previous,black:blackout,clear:clean,songs,song,
          catalog:{...catalog,verses:library.remote},present,playlist,media})}/>
      <MediaPanel ref={media} active={tab==='Mídia'&&!externalMedia||tools.has('Mídia')} wrap={node=>tools.wrap('Mídia',node)??node}
        onAir={onAir} add={item=>add(item,!externalMedia&&!tools.has('Mídia'))} videoTitle={playlist.videoTitle}
        dock={node=>layout.panel('Mídia',node)} open={()=>setTab('Mídia')}/>
      {tools.wrap('Eventos',events)}
      {tab==='Bíblia'&&bible}
      {tools.wrap('Bíblia',<div className="workspace bible-window">{bible}</div>,1180,770)}
      {tools.wrap('Temas',themes)}
      {tools.wrap('Playlist',list)??(tab==='Playlist'&&list)}
      <LinkedLyrics dock={layout.panel} library={{songs,active:selectedExtra?-1:selected.id,create:edit,project,
        search,picker,newSong,choose:row=>choose(row.id)}}
        center={tab==='Letras'||(tab==='Playlist'||tab==='Mídia')&&tools.has(tab)}
        slides={{configure:()=>configure('settings'),title:selectedExtra?.title??selected.title,subtitle:selectedExtra?'Em apresentação':selected.artist,
          parts,at,playing:!clear&&!black&&!pending&&!live,edit:editSelected,enqueue,
          show:i=>{project(selected,i);open('projection',true)},project:()=>project(selected,at),choose:i=>{
            if(idle||pending) prepare({id:selected.id,index:i})
            else{setOutput('content');select(i)}
          }}}/>
      <LinkedQueue dock={layout.panel} {...playlist} choose={choose} open={()=>windows.away.includes('Playlist')?
        tools.launch('Playlist'):setTab('Playlist')}/>
      <LinkedOutput {...{live,black,idle,clear,text,theme,slides,index,previous,next,blackout,clean}}
        hasPrevious={!!before||index>0} following={following}
        songTitle={extra?.title??song.title} isSong={!extra} eventName={event?.name}
        editTheme={()=>tools.launch('Temas')} stopMedia={()=>media.current?.stop()} stop={stop}/>
    </div>
    {draft&&<Editor song={draft} onSave={saved} close={()=>edit(undefined)}/>}
    {report&&<Reports key={report} initial={report} revision={revision} close={()=>showReport(undefined)}/>}
    {rosterMode&&<RosterDialog key={rosterMode} initial={rosterMode} data={catalog.roster} events={catalog.events}
      update={roster=>update(c=>({...c,roster}))} close={()=>openRoster(undefined)}/>}
    {setup&&<SettingsDialog key={setup} initial={setup==='initial'} clockPage={setup==='clock'} value={settings} theme={active} eventImage={event?.asset}
      biblePage={setup==='bible'} themes={catalog.themes} editions={library.editions} close={()=>configure(null)} apply={applySettings}/>}
  </PanelContext.Provider>
}
