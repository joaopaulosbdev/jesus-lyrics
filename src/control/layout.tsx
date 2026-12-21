import {mirror} from '../transfer/persistence'
import {useEffect,useState,type CSSProperties,type ReactNode} from 'react'
import {GripVertical,GalleryHorizontalEnd,ListMusic,Music2} from 'lucide-react'
import type {Tab} from './useProgram'
import {resetWindows} from './windows/position'
import {Detach,type usePanels} from './panels/windows'
import './layout.css'

const icons={Letras:Music2,'Mídia':GalleryHorizontalEnd,Playlist:ListMusic}
type Pane=keyof typeof icons
const names=Object.keys(icons) as Pane[]
const handles=['Largura esquerda','Largura direita','Altura esquerda','Altura direita']
const standard={slots:names,sizes:[25,31,71,57]}
const limits=[[20,32],[24,36],[35,78],[35,72]]
const key='jesus-lyrics.layout.v1'
const clamp=(i:number,n:number)=>Math.max(limits[i][0],Math.min(limits[i][1],n))
function read(){
  try{
    const {slots,sizes}=JSON.parse(localStorage.getItem(key)||'{}')
    if(Array.isArray(slots)&&slots.length===3&&new Set(slots).size===3&&slots.every(n=>names.includes(n))
      &&Array.isArray(sizes)&&sizes.length===4&&sizes.every(Number.isFinite))
      return {slots,sizes:sizes.map((s,i)=>clamp(i,s))} as typeof standard
  }catch{/* Usar os padrões se o perfil estiver indisponível. */}
  return standard
}

export function useLayout(tab:Tab,go:(tab:Tab)=>void,windows:ReturnType<typeof usePanels>){
  const [layout,save]=useState(read)
  const {slots,sizes}=layout
  const [drop,mark]=useState(-1)
  const home=tab==='Letras'||tab==='Mídia'||tab==='Playlist'
  useEffect(()=>{
    const reload=()=>save(read())
    window.addEventListener('jl-restored',reload)
    return ()=>window.removeEventListener('jl-restored',reload)
  },[])
  useEffect(()=>{
    const timer=setTimeout(mirror,140)
    try{localStorage.setItem(key,JSON.stringify(layout))}catch{/* A sessão continua editável. */}
    return ()=>clearTimeout(timer)
  },[layout])
  function replace(slot:number,name:Pane){
    const next=slots.slice()
    const other=slots.indexOf(name)
    if(other>=0) next[other]=slots[slot]
    next[slot]=name
    save({slots:next,sizes})
  }
  function resize(i:number,size:number){
    save(prev=>({...prev,sizes:prev.sizes.map((s,j)=>i===j?clamp(i,size):s)}))
  }
  const {away}=windows
  useEffect(()=>{
    if((tab==='Mídia'||tab==='Playlist')&&away.includes(tab)) go('Letras')
  },[tab,away,go])
  const [a,b,c,d]=[...slots,'Prévia' as const].map(name=>!away.includes(name))
  const enabled=[a||b,c||d,a&&b,c&&d]
  const dividers=home&&handles.map((label,i)=>enabled[i]&&
    <div className={'divider handle-'+i} key={label} tabIndex={0} role="separator" aria-label={label}
      title={label+' · Arraste para ajustar ou clique duas vezes para restaurar'}
      aria-orientation={i<2?'vertical':'horizontal'} aria-valuenow={Math.round(sizes[i])}
      aria-valuemin={limits[i][0]} aria-valuemax={limits[i][1]}
      onDoubleClick={()=>resize(i,standard.sizes[i])}
      onPointerDown={e=>{
        if(e.button!==0) return
        e.preventDefault()
        e.currentTarget.setPointerCapture(e.pointerId)
      }}
      onPointerMove={e=>{
        if(!e.currentTarget.hasPointerCapture(e.pointerId)) return
        const box=e.currentTarget.parentElement!.getBoundingClientRect()
        const n=i<2?(i===0?e.clientX-box.left:box.right-e.clientX)/box.width:(e.clientY-box.top)/box.height
        resize(i,n*100)
      }}
      onKeyDown={e=>{
        const arrows=i<2?['ArrowLeft','ArrowRight']:['ArrowUp','ArrowDown']
        if(!e.key.startsWith('Arrow')) return
        e.preventDefault();e.stopPropagation()
        if(!arrows.includes(e.key)) return
        resize(i,sizes[i]+(arrows[0]===e.key?-2:2)*(i===1?-1:1))
      }}/>)
  const style=home?{
    ...(!a&&!b&&{'--a':'0px'}),...(!c&&!d&&{'--c':'0px'}),
    ...(!a||!b?{'--mid':a?'100%':'0%'}:{}),...(!c||!d?{'--top':d?'100%':'0%'}:{}),
    '--left':sizes[0]+'%','--right':sizes[1]+'%',
    '--split':sizes[2]+'%','--preview':sizes[3]+'%'} as CSSProperties:undefined
  const visible=(name:Pane)=>home&&slots.includes(name)&&!away.includes(name)
  function panel(name:Pane,content:ReactNode,count?:number){
    const slot=slots.indexOf(name)
    const Icon=icons[name]
    if(!visible(name)) return null
    return <div className="dock" data-pane={name} data-slot={slot} data-target={slot===drop}>
      <div className="dock-head">
        <button aria-label={name} aria-pressed={tab===name} title={'Abrir '+name} onClick={()=>go(name)}>
          <Icon/>{name}{count!==undefined&&<small>{count}</small>}
        </button>
        <Detach name={name}/>
        <button className="swap" aria-label={'Mover painel '+name} title="Arraste até outro painel ou use as setas"
          onPointerDown={e=>{if(e.button===0) e.currentTarget.setPointerCapture(e.pointerId)}}
          onPointerMove={e=>{
            if(!e.currentTarget.hasPointerCapture(e.pointerId)) return
            const next=document.elementFromPoint(e.clientX,e.clientY)?.closest<HTMLElement>('.dock')
            mark(next?Number(next.dataset.slot):-1)
          }}
          onPointerUp={e=>{
            if(!e.currentTarget.hasPointerCapture(e.pointerId)) return
            const next=document.elementFromPoint(e.clientX,e.clientY)?.closest<HTMLElement>('.dock')
            if(next) replace(Number(next.dataset.slot),name)
            mark(-1)
          }} onLostPointerCapture={()=>mark(-1)}
          onKeyDown={e=>{
            if(!e.key.startsWith('Arrow')) return
            e.preventDefault();e.stopPropagation()
            replace((slot+(['ArrowUp','ArrowLeft'].includes(e.key)?2:1))%3,name)
          }}><GripVertical/></button>
      </div>
      {content}
    </div>
  }
  return {home,visible,panel,dividers,style,reset:()=>{windows.restore();resetWindows();save(standard);go('Letras')},
    showLetters:()=>go('Letras')}
}
