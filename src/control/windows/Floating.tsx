import {useLayoutEffect,useRef,useState,type ReactNode,type PointerEvent} from 'react'
import {createPortal} from 'react-dom'
import {GripHorizontal,Maximize2,Minimize2,X} from 'lucide-react'
import {defaultBox,fit,read,save,slots,snapped,target,type Box,type Position} from './position'
import './windows.css'

type Props={title:string,children:ReactNode,close:()=>void,width?:number,height?:number,
  kind?:string,busy?:boolean,accent?:string,initial?:boolean,cancel?:()=>void}
let layer=20
export function raise(el:HTMLElement){
  el.style.zIndex=String(++layer)
}
export function front(){
  return [...document.querySelectorAll<HTMLDialogElement>('dialog.floating[open]')]
    .sort((a,b)=>Number(b.style.zIndex)-Number(a.style.zIndex))[0]
}

export function Floating({title,children,close,width=670,height=700,kind='',accent,busy,initial,cancel}:Props){
  const ref=useRef<HTMLDialogElement>(null)
  const [position,set]=useState<Position>(()=>read(title))
  const [hint,preview]=useState<Box>()
  const [,refresh]=useState(0)
  const drag=useRef<{x:number,y:number,box:Box,resize:boolean,original:Position}|undefined>(undefined)
  const normal=position.box?fit(position.box):defaultBox(width,height)
  const fixed=snapped(position.snap)
  const box=fixed??normal
  function commit(value:Position){
    set(value)
    save(title,value)
    preview(undefined)
  }
  function restore(){commit({box:normal,snap:fixed?undefined:'full'})}
  useLayoutEffect(()=>{
    const el=ref.current!
    if(initial) el.showModal()
    raise(el)
    if(!el.contains(document.activeElement)) el.focus({preventScroll:true})
    const update=()=>refresh(n=>n+1)
    const reset=()=>set({})
    const reload=()=>set(read(title))
    window.addEventListener('jl-restored',reload)
    const observer=new ResizeObserver(update)
    const observe=()=>{observer.disconnect();slots().forEach(s=>observer.observe(s));update()}
    const workspace=document.querySelector('#root>.workspace')
    const mutations=new MutationObserver(observe)
    if(workspace) mutations.observe(workspace,{attributes:true,attributeFilter:['class'],childList:true})
    observe()
    window.addEventListener('resize',update)
    window.addEventListener('jl-reset-layout',reset)
    return ()=>{
      observer.disconnect()
      mutations.disconnect()
      window.removeEventListener('resize',update)
      window.removeEventListener('jl-reset-layout',reset)
      window.removeEventListener('jl-restored',reload)
    }
  },[])
  function begin(e:PointerEvent<HTMLElement>,resize=false){
    if(e.button!==0||!e.isPrimary||(e.target as HTMLElement).closest('button')) return
    e.preventDefault()
    e.currentTarget.setPointerCapture(e.pointerId)
    drag.current={x:e.clientX,y:e.clientY,box,resize,original:position}
  }
  function move(e:PointerEvent<HTMLElement>,end=false){
    const d=drag.current
    if(!d||!e.currentTarget.hasPointerCapture(e.pointerId)) return
    const dx=e.clientX-d.x,dy=e.clientY-d.y
    if(end) drag.current=undefined
    if(Math.abs(dx)+Math.abs(dy)<3){if(end){set(d.original);preview(undefined)}return}
    const snap=d.resize?undefined:target(e.clientX,e.clientY)
    const rect=d.resize?fit({...d.box,width:Math.min(innerWidth-d.box.left-6,d.box.width+dx),
      height:Math.min(innerHeight-d.box.top-6,d.box.height+dy)}):
      fit({...normal,left:e.clientX-(d.x-d.box.left)*normal.width/d.box.width,top:d.box.top+dy})
    if(end) commit({box:snap?d.original.box??defaultBox(width,height):rect,snap})
    else{set({box:rect});preview(snapped(snap))}
  }
  const pointer={onPointerMove:(e:PointerEvent<HTMLElement>)=>move(e),
    onPointerUp:(e:PointerEvent<HTMLElement>)=>move(e,true),
    onLostPointerCapture:()=>{if(drag.current){set(drag.current.original);drag.current=undefined;preview(undefined)}}}
  function dismiss(){
    if(!busy) (cancel??close)()
  }
  useLayoutEffect(()=>{
    function escape(e:KeyboardEvent){
      if(e.key!=='Escape'||e.repeat||e.defaultPrevented||document.querySelector('[role=menu],.bible-popup')||front()!==ref.current) return
      e.preventDefault();e.stopImmediatePropagation()
      if(drag.current){set(drag.current.original);drag.current=undefined;preview(undefined)}
      else dismiss()
    }
    window.addEventListener('keydown',escape,true)
    return ()=>window.removeEventListener('keydown',escape,true)
  })
  return createPortal(<>
    <dialog ref={ref} open={initial?undefined:true} aria-label={title} className={'floating '+kind}
      data-snap={fixed?position.snap:undefined} style={box} data-accent={accent}
      onPointerDownCapture={e=>raise(e.currentTarget)} onFocusCapture={e=>raise(e.currentTarget)}
      onCancel={e=>{e.preventDefault();dismiss()}}>
      <header className="window-bar" {...pointer} onPointerDown={e=>begin(e)}
        onDoubleClick={e=>{if(!(e.target as HTMLElement).closest('button')) restore()}}
        title="Arraste até uma borda ou o cabeçalho de um painel para encaixar">
        <GripHorizontal/><span className="truncate">{title}</span>
        <button type="button" aria-label={fixed?'Desencaixar':'Maximizar'} onClick={restore}>
          {fixed?<Minimize2/>:<Maximize2/>}
        </button>
        <button type="button" aria-label={'Fechar janela de '+title} onClick={close} disabled={busy}><X/></button>
      </header>
      <div className="window-content">{children}</div>
      {!fixed&&<span className="window-resize" {...pointer} title="Redimensionar" onPointerDown={e=>begin(e,true)}/>}
    </dialog>
    {hint&&<div className="snap-preview" style={hint}/>}
  </>,document.body)
}
