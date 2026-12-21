import {useEffect,useEffectEvent,useRef,useState,useImperativeHandle,type Ref,type ReactNode} from 'react'
import {flushSync} from 'react-dom'
import {MediaDock} from './MediaDock'
import {MediaView} from './MediaView'
import {useShare} from '../control/panels/bridge'
import {channel,defaultVolume,youtubeId,type Reply,type Report,type Request,type Command} from './channel'
import {filterEnabled} from './youtubeOption'
import type {Clip} from './channel'
import type {Item} from '../playlist/items'
import {storeFile} from '../themes/theme'

export type MediaControl={load:(clip:Clip)=>void,stop:()=>void,command:(msg:Command)=>void,toggleMute:()=>void}
type Props={active:boolean,onAir:(live:boolean)=>void,ref:Ref<MediaControl>,add:(item:Item)=>void,
  videoTitle:(id:string)=>Promise<string>,dock:(node:ReactNode)=>ReactNode,open:()=>void,wrap:(node:ReactNode)=>ReactNode}
export function MediaPanel({active,onAir,ref,add,videoTitle,dock,open,wrap}:Props){
  const picker=useRef<HTMLInputElement>(null)
  const address=useRef<HTMLInputElement>(null)
  const [bus]=useState(channel)
  const [connected,connect]=useState(false)
  const [file,setFile]=useState<File>()
  const [url,setUrl]=useState('')
  const [start,setStart]=useState('')
  const [end,setEnd]=useState('')
  const [loop,setLoop]=useState(false)
  const [volume,setVolume]=useState(defaultVolume)
  const [muted,setMuted]=useState(false)
  const [report,setReport]=useState<Report>()
  const [error,setError]=useState('')
  const id=youtubeId(url.trim())
  const playingId=report?id:''
  const [video,setVideo]=useState<{id:string,title:string}>()
  const lookup=useEffectEvent(videoTitle)
  useEffect(()=>{
    if(!playingId) return
    let current=true
    lookup(playingId).then(title=>{
      if(current&&title) setVideo({id:playingId,title})
    })
    return ()=>{current=false}
  },[playingId])
  const title=file?.name||(video?.id===id?video.title:'YouTube · '+id)
  function send(msg:Request){
    if(msg.action==='load'){
      const source=msg.clip.source
      bus.postMessage({...msg,clip:{...msg.clip,muted,
        source:'youtube' in source?{...source,filterAds:filterEnabled()}:source}})
    }else bus.postMessage(msg)
  }
  function toggleMute(){
    setMuted(!muted)
    send({action:'mute',value:!muted})
  }
  useImperativeHandle(ref,()=>({
    command:send,toggleMute,
    load(clip){
      if(!connected) throw Error('Abra a projeção antes de reproduzir mídia.')
      setFile('file' in clip.source?clip.source.file:undefined)
      setUrl('youtube' in clip.source?'https://youtu.be/'+clip.source.youtube:'')
      setStart(String(clip.start));setEnd(clip.end?String(clip.end):'')
      setLoop(clip.loop);setVolume(clip.volume);setError('')
      send({action:'load',clip})
    },
    stop(){send({action:'stop'})}
  }))
  async function enqueue(){
    try{
      const source=file?await storeFile(file):id
      add({source,type:file?(file.type.startsWith('audio/')?'audio':'video'):'youtube',
        title,seconds:end?Math.ceil(+end-Number(start)):180,
        clip:{start:Number(start),end:Number(end),loop,volume}})
    }catch(e){setError(String(e))}
  }
  useEffect(()=>{
    bus.onmessage=({data}:MessageEvent<Reply>)=>{
      if(data.status==='connected') connect(true)
      else if(data.status==='update'){
        setReport(data.report)
        onAir(true)
      }else{
        if(data.status==='closed') connect(false)
        if(data.status==='error') setError(data.message)
        setReport(undefined)
        onAir(false)
      }
    }
    const stop=()=>bus.postMessage({action:'stop'})
    window.addEventListener('pagehide',stop)
    bus.postMessage({action:'ping'})
    return ()=>{
      window.removeEventListener('pagehide',stop)
      stop()
      bus.close()
    }
  },[bus,onAir])
  function project(){
    setError('')
    send({action:'load',clip:{source:file?{file}:{youtube:id},start:Number(start),end:Number(end),loop,volume}})
  }
  function link(value:string){
    if(!value||youtubeId(value.trim())!==id) setVolume(defaultVolume)
    setFile(undefined)
    setUrl(value)
    setError('')
  }
  const state={connected,file,url,start,end,loop,volume,muted,report,error,title}
  const actions={link,pick:(selected:File)=>{link('');setFile(selected)},setStart,setEnd,setLoop,setVolume,
    toggleMute,send,project,enqueue}
  useShare('Mídia',state,actions)
  return <>
  {dock(<MediaDock {...{title,report,muted,open}} mute={toggleMute} toggle={()=>send({action:'toggle'})}
    local={()=>{flushSync(open);picker.current?.click()}}
    youtube={()=>{flushSync(open);address.current?.focus();address.current?.select()}}/>)}
  {wrap(<MediaView {...state} {...actions} {...{active,picker,address}}/>)}</>
}
