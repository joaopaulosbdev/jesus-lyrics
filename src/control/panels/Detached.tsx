import {useEffect,useRef,type ComponentProps} from 'react'
import {PanelLeftClose} from 'lucide-react'
import {Library} from '../../library/Library'
import {Queue} from '../../playlist/Queue'
import {MediaView,type MediaState} from '../../media/MediaView'
import {Output} from '../Output'
import {Slides} from '../Slides'
import {useRemote,type Send} from './bridge'
import type {Name} from './windows'
import {acceptsEnter} from '../presentationKeys'

type Values<T>={[K in keyof T as NonNullable<T[K]> extends (...args:never[])=>unknown?never:K]:T[K]}
type Lyrics=Values<ComponentProps<typeof Slides>>&Pick<ComponentProps<typeof Library>,'songs'|'active'>&{editable:boolean}
type List=Values<ComponentProps<typeof Queue>>
type Preview=Values<ComponentProps<typeof Output>>
function view(name:Name,data:unknown,send:Send,input:ReturnType<typeof useRemote>['input']){
  const call=(method:string)=>()=>send(method)
  switch(name){
    case 'Letras':return <Letters data={data as Lyrics} send={send}/>
    case 'Playlist':return <Queue {...data as List} titleFor={item=>item.title} open={call('open')}
      choose={id=>send('choose',id)} run={i=>send('run',i)} move={(i,j)=>send('move',i,j)}/>
    case 'Prévia':return <Output {...data as Preview} previous={call('previous')} next={call('next')}
      blackout={call('blackout')} clean={call('clean')} stop={call('stop')} stopMedia={call('stopMedia')}
      editTheme={call('editTheme')}/>
    case 'Mídia':return <MediaView {...data as MediaState} active link={v=>input('url','link',v)}
      pick={v=>send('pick',v)} setStart={v=>input('start','setStart',v)} setEnd={v=>input('end','setEnd',v)}
      setLoop={v=>input('loop','setLoop',v)} setVolume={v=>input('volume','setVolume',v)} toggleMute={call('toggleMute')}
      send={msg=>send('send',msg)} project={call('project')} enqueue={call('enqueue')}/>
  }
}
function Letters({data,send}:{data:Lyrics,send:Send}){
  const search=useRef<HTMLInputElement>(null)
  const picker=useRef<HTMLInputElement>(null)
  return <div className="external-lyrics">
    <Library {...{search,picker}} songs={data.songs} active={data.active}
      choose={row=>send('choose',row.id)} project={row=>send('project',row.id)}
      create={draft=>send('create',draft)} newSong={()=>send('newSong')}/>
    <Slides {...data} configure={()=>send('configure')} edit={data.editable?()=>send('edit'):undefined} choose={i=>send('slide',i)}
      show={i=>send('show',i)} project={()=>send('present')} enqueue={()=>send('enqueue')}/>
  </div>
}

function keys(e:KeyboardEvent,send:Send){
  if(e.defaultPrevented||e.altKey||e.metaKey||e.isComposing) return
  const key=e.key.length===1?e.key.toLowerCase():e.key
  if(e.ctrlKey){
    const search=document.querySelector<HTMLInputElement>('.library input[type=search]')
    if(key==='f'&&search){e.preventDefault();search.focus();search.select()}
    return
  }
  const target=e.target instanceof HTMLElement?e.target:null
  if(key==='Enter'&&acceptsEnter(target)&&!e.shiftKey){
    e.preventDefault()
    if(e.repeat) return
    const start=target?.closest('[data-order]')?.querySelector<HTMLButtonElement>('button')
      ??document.querySelector<HTMLButtonElement>('button[data-present="true"]:enabled')
    if(start) start.click()
    else if(!document.querySelector('.media-panel')) send('key','Enter')
    return
  }
  if(key!=='Escape'&&target?.matches('input:not([type=range]),select,textarea,video')) return
  if(!['Escape','ArrowLeft','ArrowRight','ArrowUp','ArrowDown',' ','m','l','b'].includes(key)) return
  if(key===' '&&target?.matches('button')&&!document.querySelector('.media-panel .media-volume,.output-stop')) return
  e.preventDefault()
  if(!e.repeat) send('key',key)
}

export function Detached({name}:{name:Name}){
  const {data,send,input}=useRemote(name)
  const title=name==='Prévia'?'Prévia da projeção':name
  useEffect(()=>{
    document.title=title+' · Jesus Lyrics'
    const onKey=(e:KeyboardEvent)=>keys(e,send)
    window.addEventListener('keydown',onKey)
    return ()=>window.removeEventListener('keydown',onKey)
  },[title,send])
  return <div className="external-panel">
    <div className="external-bar"><strong>{title}</strong>
      <button onClick={()=>data?send('dock'):window.close()} title="Voltar à janela principal"><PanelLeftClose/>Reencaixar</button>
    </div>
    {data?view(name,data,send,input):<p role="status">Conectando à Principal…</p>}
  </div>
}
