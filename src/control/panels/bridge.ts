import {useContext,useEffect,useEffectEvent,useLayoutEffect,useRef,useState} from 'react'
import {PanelContext,panels,type Name} from './windows'

export type Send=(method:string,...args:unknown[])=>void
const connect=(name:Name)=>new BroadcastChannel('jesus-lyrics-'+panels[name])
type Data=Record<string,unknown>
type Actions=Record<string,((...args:never[])=>unknown)|undefined>

// A Principal mantém a sessão. Só os campos alterados cruzam a janela,
// para não reenviar toda a biblioteca ou o arquivo de vídeo a cada quadro.
export function useShare(name:Name,data:Data,actions:Actions){
  const windows=useContext(PanelContext)
  const away=windows?.away.includes(name)??false
  const bus=useRef<BroadcastChannel>(null)
  const [ack,confirm]=useState(0)
  const last=useRef<Data|null>(null)
  const sync=useEffectEvent((full=false)=>{
    const previous=last.current
    if(!full&&!previous) return
    const fields:Data={...data,ack,accent:document.documentElement.dataset.accent}
    const changes=full?fields:Object.fromEntries(Object.entries(fields)
      .filter(([key,value])=>!Object.is(previous?.[key],value)))
    if(Object.keys(changes).length) bus.current?.postMessage({...changes,ack})
    last.current=fields
  })
  const receive=useEffectEvent(({method,args,seq}:{method:string,args:never[],seq?:number})=>{
    if(method==='ready'){confirm(0);sync(true)}
    else if(seq&&Object.hasOwn(actions,method)){
      actions[method]?.(...args)
      confirm(seq)
    }
    else if(method==='dock') windows?.dock(name)
    else if(method==='key'){
      const [key]=args
      if(['Escape','Enter','ArrowLeft','ArrowRight','ArrowUp','ArrowDown',' ','m','b','l'].includes(key))
        window.dispatchEvent(new KeyboardEvent('keydown',{key,cancelable:true}))
    }else if(Object.hasOwn(actions,method)) actions[method]?.(...args)
  })
  useEffect(()=>{
    if(!away) return
    const channel=connect(name)
    bus.current=channel
    channel.onmessage=e=>receive(e.data)
    sync(true)
    return ()=>{channel.close();bus.current=null;last.current=null}
  },[name,away])
  useEffect(()=>{if(away) sync()})
  return away
}

export function useRemote(name:Name){
  const [bus]=useState(()=>connect(name))
  const sequence=useRef(0)
  const pending=useRef(new Map<string,number>())
  const [data,setData]=useState<Data>()
  const send:Send=(method,...args)=>bus.postMessage({method,args})
  useLayoutEffect(()=>{
    const ready=()=>bus.postMessage({method:'ready'})
    const timer=setInterval(ready,300)
    bus.onmessage=({data})=>{
      clearInterval(timer)
      if(data.accent) document.documentElement.dataset.accent=data.accent
      // Não sobrescrever digitação recente com a resposta de uma tecla anterior.
      pending.current.forEach((seq,key)=>{
        if(seq>data.ack) delete data[key]
        else pending.current.delete(key)
      })
      setData(old=>({...old,...data}))
    }
    ready()
    return ()=>{clearInterval(timer);bus.close()}
  },[bus])
  function input(key:string,method:string,value:unknown){
    setData(old=>({...old,[key]:value}))
    const seq=++sequence.current
    pending.current.set(key,seq)
    bus.postMessage({method,args:[value],seq})
  }
  return {data,send,input}
}
