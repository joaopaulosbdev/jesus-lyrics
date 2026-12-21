import {ChevronRight,GripVertical,Play,SlidersHorizontal} from 'lucide-react'
import type {Item,Plan} from './items'
import {useReorder,type Move} from './reorder'
import {types} from './items'
import {clock} from '../media/channel'

type Props={plan:Plan,position:number,run:(i:number)=>void,open:()=>void,choose:(id:number)=>void,
  move:Move,titleFor:(item:Item)=>string}

export function Queue({plan,position,run,open,choose,move,titleFor}:Props){
  const grab=useReorder(move)
  return <div className="queue" role="region" aria-label="Ordem do culto">
    <button className="queue-heading" onClick={open} title="Editar ordem do culto">
      <SlidersHorizontal/><span className="truncate">{plan.name||'Organizar playlist'}</span><ChevronRight/>
    </button>
    {!plan.items.length?<div className="queue-empty">
      <p>Nenhum item na fila</p>
      <button onClick={open}>Adicionar itens <ChevronRight/></button>
    </div>:<div className="queue-items">
      {plan.items.map((item,i)=>{
        const {type,seconds,songId}=item
        const title=titleFor(item)
        const label=<><GripVertical/><span className="truncate">{title}</span></>
        return <div key={i} data-order={i} aria-current={position===i}>
        <button onClick={()=>run(i)} aria-label={'Apresentar '+types[type]+': '+title} title={'Apresentar '+title}>
          <Play/>
        </button>
        {type==='song'&&songId!==undefined?
          <button {...grab(i)} data-prepare aria-label={'Preparar '+title} title={title}
            onClick={()=>choose(songId)} onDoubleClick={()=>run(i)}>{label}</button>:
          <span {...grab(i)} title={title}>{label}</span>}
        <small>{clock(seconds)}</small>
      </div>})}
    </div>}
  </div>
}
