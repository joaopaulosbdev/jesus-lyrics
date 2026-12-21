import {useEditions} from '../bible/editions'
import {chosen} from '../projection/settings/format'
import {useEffect,useMemo,useRef,useState} from 'react'
import {songSlides,type Settings} from '../projection/settings/preferences'
import {readCatalog,type Catalog} from '../database/catalog'
import {listSongs,type Song} from '../library/songs'
import {asClip,blank,type Plan,type Item} from '../playlist/items'
import {useVideoTitles} from '../playlist/titles'
import {loadFile,standard,type Theme} from '../themes/theme'
import {passage,type Passage,type Slide} from '../bible/verses'
import type {MediaControl} from '../media/MediaPanel'
import {clock} from '../media/channel'
import type {Origin} from '../history/history'

type Presentation={page?:Passage,theme?:Theme,start?:number,origin?:Origin}
export type Tab='Letras'|'Mídia'|'Bíblia'|'Temas'|'Playlist'|'Eventos'|'Rede e OBS'

export function useProgram(settings:Settings,loadEditions=false){
  const [tab,setTab]=useState<Tab>('Letras')
  const [catalog,update]=useState<Catalog>({themes:[],active:null,lists:[],verses:[],events:[],
    roster:{members:[],roles:[],services:[]}})
  const [output,setOutput]=useState<'idle'|'content'|'cleared'>('idle')
  const [pending,prepare]=useState<{id:number,index:number}>()
  const [songs,setSongs]=useState<Song[]>([])
  const [song,setSong]=useState<Song>()
  const [origin,setOrigin]=useState<Origin>({source:'library'})
  const [extra,setExtra]=useState<Passage>()
  const [override,setOverride]=useState<Theme>()
  const [deadline,setDeadline]=useState(0)
  const [remaining,setRemaining]=useState(0)
  const [cursor,select]=useState(0)
  const [error,setError]=useState('')
  const [plan,setPlan]=useState<Plan>(blank)
  const videoTitles=useVideoTitles(plan.items)
  const [position,setPosition]=useState(-1)
  const media=useRef<MediaControl>(null)
  const request=useRef(0)
  const active=catalog.themes.find(t=>t.name===catalog.active)??standard
  const library=useEditions(loadEditions||tab==='Bíblia'||!!extra?.reading,catalog.verses)
  const theme=override??chosen(active,catalog.themes,extra?.reading?settings.bible:!extra?settings.music:undefined)
  const slides:Slide[]=useMemo(()=>{
    if(extra?.reading){
      const {rows,alternate,only,stageVersion,offset}=extra.reading
      return passage(rows,alternate,only,settings,stageVersion,library.editions,offset).slides
    }
    return extra?.slides??(song?songSlides(song,settings):[{label:'',text:''}])
  },[extra,song,settings,library.editions])
  const index=Math.min(cursor,slides.length-1)
  useEffect(()=>{if(cursor!==index) select(index)},[cursor,index])
  const current=deadline?extra?.title+'\n'+clock(remaining):slides[index].text

  useEffect(()=>{
    async function load(){
      const rows=await listSongs()
      const contents=await readCatalog()
      update(contents)
      const queue=sessionStorage.getItem('jl-restored-queue')
      if(queue!==null){
        setPlan(contents.lists.find(l=>l.name===queue)??blank)
      }
      setSongs(rows);setSong(rows[0])
    }
    load().catch(e=>setError('Erro ao abrir biblioteca. '+String(e)))
  },[])
  useEffect(()=>{
    if(!deadline) return
    const timer=setInterval(()=>{
      const left=Math.max(0,Math.ceil((deadline-Date.now())/1000))
      setRemaining(left)
      if(!left) clearInterval(timer)
    },200)
    return ()=>clearInterval(timer)
  },[deadline])

  function present(row:Song,{page,theme,start=0,origin={source:'library'}}:Presentation={}){
    request.current++
    prepare(undefined)
    setOutput('content')
    setOrigin(origin)
    setDeadline(0);select(start);setSong(row);setExtra(page);setOverride(theme)
  }
  function change(next:Plan,at:number){
    setPosition(at);setPlan(next)
  }
  function move(from:number,to:number){
    const items=plan.items.slice()
    const [item]=items.splice(from,1)
    if(to>=0) items.splice(to,0,item)
    change({...plan,items},items.indexOf(plan.items[position]))
  }
  function moveReading(page:Passage,at:number){
    setExtra(page)
    select(at)
  }
  function add(item:Item,openPlaylist=true){
    setPlan(prev=>({...prev,items:[...prev.items,item]}))
    if(openPlaylist) setTab('Playlist')
  }
  function stop(){
    request.current++
    media.current?.stop()
    setOutput('idle')
    if(extra){
      setDeadline(0)
      setExtra(undefined)
      setOverride(undefined)
      select(0)
    }
  }
  function saved(next:Plan){
    setPlan(current=>current===plan?next:current)
    update(c=>({...c,lists:[...c.lists.filter(l=>l.name!==next.name),next]}))
  }
  function apply(theme:Theme){
    setOverride(undefined)
    update(c=>({...c,active:theme.name,themes:[...c.themes.filter(t=>t.name!==theme.name),theme]}))
  }
  async function run(i:number){
    const item=plan.items[i]
    if(!item||!song) return
    const token=++request.current
    setError('')
    try{
      const theme=catalog.themes.find(t=>t.name===item.theme)
      if(['audio','video','youtube'].includes(item.type)){
        const clip=await asClip(item)
        if(token!==request.current) return
        media.current?.load(clip)
        setTab('Mídia')
      }else{
        const row=item.type==='song'?songs.find(s=>s.id===item.songId):song
        if(!row) throw Error('Música indisponível.')
        if(item.type==='image') await loadFile(item.source!)
        if(token!==request.current) return
        media.current?.stop()
        if(item.type==='song') present(row,{theme,origin:{source:'playlist',playlist:plan.name.trim()}})
        else{
          const image=item.type==='image'
          const page=item.passage??{title:item.title,slides:[
            {label:image?'Imagem':'Aviso',text:image?'':item.title}
          ]}
          present(row,{page,theme:image?{...standard,kind:'image',asset:item.source}:theme})
          if(item.type==='countdown'){
            setRemaining(item.seconds)
            setDeadline(Date.now()+1000*item.seconds)
          }
        }
      }
      setPosition(i)
    }catch(e){setError(String(e))}
  }
  return {tab,setTab,catalog,update,songs,setSongs,song,setSong,extra,index,select,error,setError,origin,
    media,active,theme,library,slides,current,present,moveReading,apply,add,output,setOutput,pending,prepare,stop,
    playlist:{plan,lists:catalog.lists,position,change,saved,run,move,...videoTitles}}
}
