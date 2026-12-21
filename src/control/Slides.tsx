import {useLayoutEffect,useRef} from 'react'
import {ListPlus,Pencil,Play,Settings2} from 'lucide-react'
import type {Slide} from '../bible/verses'

type Props={
  configure:()=>void,title:string,subtitle:string,parts:Slide[],at:number,playing:boolean,
  choose:(i:number)=>void,edit?:()=>void,project:()=>void,enqueue:()=>void,show:(i:number)=>void
}

export function Slides({configure,title,subtitle,parts,at,playing,choose,edit,project,enqueue,show}:Props){
  const selected=useRef<HTMLButtonElement>(null)
  useLayoutEffect(()=>{
    selected.current?.scrollIntoView({block:'nearest'})
  },[at,title])
  return <section className="slides" aria-label="Preparação dos slides">
    <div className="slide-tools">
      <div className="flex gap-3 items-center">
        <div className="min-w-0">
          <h1 className="truncate" title={title}>{title}</h1>
          {subtitle&&<small className="block truncate">{subtitle}</small>}
        </div>
        {edit&&<button className="ml-auto icon" aria-label="Editar música" title="Editar música" onClick={edit}>
          <Pencil/></button>}
      </div>
      {edit&&<div className="song-actions">
        <button className="primary" data-present="true" title="Projetar (Enter)" onClick={project}><Play fill="currentColor"/>Projetar</button>
        <button className="icon" title="Adicionar à playlist" aria-label="Adicionar à playlist" onClick={enqueue}>
          <ListPlus/></button>
        <button className="icon" title="Configurar letras" aria-label="Configurar letras" onClick={configure}><Settings2/></button>
      </div>}
      <h2>Slides <span>{at+1} / {parts.length}</span></h2>
    </div>
    <div className="slide-list" key={title}>
      {parts.map(({label,text},i)=>
        <button className="slide" key={i} ref={i===at?selected:null} aria-current={i===at} data-playing={playing&&i===at}
          title={edit?'Dois cliques para abrir a projeção neste trecho':undefined}
          onDoubleClick={edit?()=>show(i):undefined} onClick={()=>choose(i)}>
          <b>{String(i+1).padStart(2,'0')}</b>
          <div className="min-w-0"><strong>{label}</strong><p>{text}</p></div>
        </button>)}
    </div>
  </section>
}
