import {useEffect,useEffectEvent} from 'react'
import type {Transport} from '../media/channel'

type Actions={stop:()=>void,previous:()=>void,next:()=>void,blackout:()=>void,clean:()=>void}

const blocked='dialog:modal,dialog:not(.tool)[open]:focus-within,[role=menu]'
function start(){
  if(document.querySelector(blocked+',.bible-popup')) return
  const panel=document.activeElement?.closest('dialog.tool')
  const root=panel??document.querySelector('#root>.workspace')
  root?.querySelector<HTMLButtonElement>('button[data-present="true"]:enabled')?.click()
}

export function acceptsEnter(target:EventTarget|null){
  if(!(target instanceof HTMLElement)||target===document.body) return true
  if(target.closest('form,[contenteditable=true],textarea,select,summary,video,[role=separator]')) return false
  if(target.matches('input')) return target.matches('.media-panel input:is([type=file],[type=url],[type=checkbox],[type=range])')
  if(target.matches('button')) return target.matches('[aria-current=true],[data-prepare],:is(.modules,.dock-head) [aria-pressed=true]')
  return true
}

type BibleKeys={verse?:(direction:number,whole:boolean)=>void}
type MediaKeys={mute?:()=>void,transport?:(action:Transport)=>void}
export function usePresentationKeys({verse,mute,transport,...actions}:Actions&BibleKeys&MediaKeys){
  const run=useEffectEvent((action:keyof Actions)=>actions[action]())
  const mediaKey=useEffectEvent((key:string,event?:KeyboardEvent)=>{
    const action=key===' '?'toggle':key==='ArrowLeft'?'rewind':key==='ArrowRight'?'forward':undefined
    if(action ? !transport : !mute||key.toLowerCase()!=='m') return false
    if(document.querySelector(blocked+',.bible-popup')) return false
    if(event){
      if(event.defaultPrevented||event.isComposing||event.ctrlKey||event.altKey||event.metaKey||
        (event.shiftKey&&action)) return false
      if(event.target instanceof HTMLElement&&event.target.closest(
        'input:not([type=range],[type=file],[type=checkbox]),textarea,select,[contenteditable=true],[role=separator],.swap')) return false
      event.preventDefault()
      event.stopPropagation()
      if(event.repeat) return true
    }
    if(action) transport?.(action)
    else mute?.()
    return true
  })
  const navigate=useEffectEvent((key:string)=>{
    if(!verse||document.querySelector(blocked+',.bible-popup')) return false
    const direction=key==='ArrowLeft'||key==='ArrowUp'?-1:1
    verse(direction,key==='ArrowUp'||key==='ArrowDown')
    return true
  })
  useEffect(()=>{
    const channel=new BroadcastChannel('jesus-lyrics-presentation')
    channel.onmessage=({data})=>{
      if(data==='exit') run('stop')
      if(data==='enter') start()
      if(typeof data!=='string'||mediaKey(data==='mute'?'m':data)) return
      if(['ArrowLeft','ArrowRight','ArrowUp','ArrowDown'].includes(data)) navigate(data)
    }
    function key(event:KeyboardEvent){
      if(event.defaultPrevented||event.isComposing||event.ctrlKey||event.altKey||event.metaKey||
        document.querySelector(blocked)) return
      if(event.key==='Enter'){
        if(event.shiftKey||!acceptsEnter(event.target)) return
        event.preventDefault()
        if(!event.repeat) start()
        return
      }
      if(event.repeat) return
      if(event.key==='Escape'){
        event.preventDefault()
        if(event.target instanceof HTMLButtonElement) event.target.blur()
        run('stop')
        return
      }
      if(event.target instanceof HTMLElement&&event.target.matches('input,textarea,select')) return
      if(event.key.startsWith('Arrow')&&document.querySelector('.bible-popup')) return
      if(event.key.startsWith('Arrow')&&navigate(event.key)){
        event.preventDefault()
        return
      }
      switch(event.key.toLowerCase()){
        case 'arrowleft': run('previous');break
        case 'arrowright': run('next');break
        case 'b': run('blackout');break
        case 'l': run('clean');break
      }
    }
    // Com mídia no ar, os controles têm prioridade sobre slides e busca bíblica.
    const onMedia=(event:KeyboardEvent)=>mediaKey(event.key,event)
    window.addEventListener('keydown',onMedia,true)
    window.addEventListener('keydown',key)
    return ()=>{
      channel.close()
      window.removeEventListener('keydown',onMedia,true)
      window.removeEventListener('keydown',key)
    }
  },[])
}
