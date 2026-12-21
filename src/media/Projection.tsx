import {useEffect,useRef,useState} from 'react'
import {listen} from '@tauri-apps/api/event'
import {isTauri} from '@tauri-apps/api/core'
import {Screen} from '../projection/Screen'
import {channel,type Clip,type Reply,type Request} from './channel'
import {startPlayer} from './player'

export function Projection({text,black,theme}:React.ComponentProps<typeof Screen>){
  const [clip,setClip]=useState<Clip>()
  const requested=useRef<Clip|undefined>(undefined)
  function changeClip(next?:Clip){
    requested.current=next
    setClip(next)
  }
  const output=useRef<HTMLDivElement>(null)
  const [bus]=useState(channel)
  const player=useRef<ReturnType<typeof startPlayer>|null>(null)

  useEffect(()=>{
    const reply=(message:Reply)=>bus.postMessage(message)
    let opened=!isTauri()
    function close(){
      opened=false
      changeClip()
      reply({status:'closed'})
    }
    function connect(){
      opened=true
      reply({status:'connected'})
    }
    const visible=isTauri()?listen<boolean>('media-visible',e=>e.payload?connect():close()):null
    bus.onmessage=({data}:MessageEvent<Request>)=>{
      if(!opened) return
      if(data.action==='ping') connect()
      else if(data.action==='load') changeClip(data.clip)
      else if(data.action==='stop'){
        changeClip()
        reply({status:'stopped'})
      }else player.current?.command(data)
    }
    if(opened) connect()
    window.addEventListener('pagehide',close)
    return ()=>{
      window.removeEventListener('pagehide',close)
      visible?.then(unlisten=>unlisten())
      bus.close()
    }
  },[bus])

  useEffect(()=>{
    if(!clip||clip!==requested.current||!output.current) return
    const running=startPlayer(clip,output.current,(message:Reply)=>{
      // O player anterior pode enviar uma última posição antes da desmontagem.
      if(clip!==requested.current) return
      if(message.status==='stopped'||message.status==='error') changeClip()
      bus.postMessage(message)
    })
    player.current=running
    return ()=>{running.dispose();player.current=null}
  },[clip,bus])

  return <>
    {!clip&&<Screen text={text} black={black} theme={theme}/>}
    {clip&&<div style={{height:'100%',background:'black'}}>
      <div ref={output} className="media-output" style={{visibility:black?'hidden':'visible'}}/>
    </div>}
  </>
}
