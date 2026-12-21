import {invoke,isTauri} from '@tauri-apps/api/core'
import {listen} from '@tauri-apps/api/event'
import {destination,type Monitor} from './settings/monitors'
import type {Settings} from './settings/preferences'

export type StageData={title:string,current:string,next:string,notes:string,end:string}
export type StageView={clock:boolean,next:boolean,margin:number}
type Frame={text:string,black:boolean,revision:number,stage?:StageData,theme?:string,view?:StageView}
type Output='stage'|'projection'
let latest:Frame={text:'',black:true,revision:0}
const channels=new Map<Output,BroadcastChannel>()

function connect(target:Output){
  const channel=new BroadcastChannel('jesus-lyrics-'+target)
  channels.set(target,channel)
  return channel
}

function send(){
  const {stage,view,...publicFrame}=latest
  channels.get('projection')?.postMessage(publicFrame)
  channels.get('stage')?.postMessage(latest)
}

export function serve(){
  if(isTauri()) return
  for(const target of ['stage','projection'] as const){
    connect(target).onmessage=({data})=>{
      if(data==='ready') send()
    }
  }
}

export async function publish(text:string,black:boolean,stage:StageData|undefined,theme:string,view:StageView){
  latest={text,black,stage,theme,view,revision:Math.max(Date.now(),latest.revision+1)}
  if(isTauri()) await invoke('publish',{frame:latest})
  else send()
}

export async function receive(target:Output,render:(frame:Frame)=>void) {
  const keys=new BroadcastChannel('jesus-lyrics-presentation')
  window.addEventListener('keydown',event=>{
    if(event.repeat||event.ctrlKey||event.metaKey||event.altKey||event.shiftKey||event.isComposing) return
    if(event.key.toLowerCase()==='m'){
      event.preventDefault()
      keys.postMessage('mute')
    }else if(event.key==='Escape'||event.key==='Enter'){
      event.preventDefault()
      keys.postMessage(event.key==='Escape'?'exit':'enter')
    }else if(event.key===' '||event.key.startsWith('Arrow')){
      event.preventDefault()
      keys.postMessage(event.key)
    }
  })
  function update(frame:Frame){
    if(frame.revision>=latest.revision){
      latest=frame
      render(frame)
    }
  }
  if(isTauri()){
    await listen<Frame>('slide',event=>update(event.payload))
    update(await invoke<Frame>('snapshot'))
  }else{
    const channel=connect(target)
    channel.onmessage=({data})=>update(data)
    channel.postMessage('ready')
  }
}

export async function monitors():Promise<Monitor[]>{
  if(isTauri()) return invoke('output_monitors')
  return [{id:'local',name:'Navegador',width:screen.width,height:screen.height,operator:true}]
}

const windows:Partial<Record<Output,Window>>={}
export async function openOutput(target:Output,settings:Settings,reuse=false){
  const [width,height]=settings[target].size.split('x').map(Number)
  if(isTauri()){
    const screens=(await monitors()).filter(m=>!m.operator).map(m=>m.id)
    const monitor=destination(target,screens,settings.projection.monitor,settings.stage.monitor)
    return invoke<void>('open_output',{target,monitor,width,height,reuse})
  }
  const current=windows[target]
  if(current&&!current.closed){if(!reuse) current.focus();return}
  const output=window.open('/#'+target,target,'popup,width='+width+',height='+height)
  if(!output) throw Error('Permita pop-ups para abrir a saída.')
  windows[target]=output
}
