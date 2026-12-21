import {useState} from 'react'
import {ArrowUp,ArrowDown,GripVertical,Play,Trash2} from 'lucide-react'
import {useReorder,type Move} from './reorder'
import {saveCatalog} from '../database/catalog'
import type {Song} from '../library/songs'
import type {Theme} from '../themes/theme'
import {clock} from '../media/channel'
import {blank,types,type Plan,type Item} from './items'
import {NewItem} from './NewItem'

type Props={
  songs:Song[],themes:Theme[],plan:Plan,lists:Plan[],position:number,
  move:Move,titleFor:(item:Item)=>string,forSave:()=>Promise<Item[]>,
  change:(plan:Plan,position:number)=>void,saved:(p:Plan)=>void,
  add:(item:Item)=>void,bible:()=>void,run:(i:number)=>void
}

export function Playlist({plan,lists,songs,themes,position,change,saved,add,bible,run,move:reorder,titleFor,forSave}:Props){
  const {items,name,template}=plan
  const [message,setMessage]=useState('')
  const [busy,setBusy]=useState(false)
  const [prepared,prepare]=useState<Item>()
  const selected=prepared&&items.includes(prepared)?prepared:items[Math.max(0,position)]
  function present(i:number){
    prepare(undefined)
    run(i)
  }
  function edit(changes:Partial<Plan>,at=position){
    setMessage('')
    change({...plan,...changes},at)
  }
  function move(i:number,j:number){
    setMessage('')
    reorder(i,j)
  }
  const grab=useReorder(move)
  async function save(){
    const next={...plan,name:name.trim()}
    if(lists.some(l=>l.name===next.name)&&!confirm('Atualizar a playlist '+next.name+'?')) return
    setBusy(true)
    try{
      next.items=await forSave()
      await saveCatalog('playlist',next)
      saved(next);setMessage('Playlist salva.')
    }catch(e){setMessage(String(e))}
    finally{setBusy(false)}
  }
  let elapsed=0
  const total=items.reduce((sum,v)=>sum+v.seconds,0)
  return <section className="panel">
    <h1>Playlist do culto</h1>
    <div className="pair">
      <label>Cultos e modelos<select value={lists.find(l=>l.name===name)?.name||''}
        onChange={e=>edit(lists.find(l=>l.name===e.target.value)??blank,-1)}>
        <option value="">Nova playlist</option>
        {lists.map(l=><option key={l.name} value={l.name}>{l.template?'Modelo · ':''}{l.name}</option>)}
      </select></label>
      <label>Nome do culto<input value={name} onChange={e=>edit({name:e.target.value})}/></label>
    </div>
    <div className="actions">
      <label><input type="checkbox" checked={!!template} onChange={e=>edit({template:e.target.checked})}/>Salvar como modelo</label>
      <button className="primary" disabled={busy||!name.trim()||!items.length} onClick={save}>Salvar playlist</button>
      {!!template&&<button onClick={()=>edit({name:'',template:false},-1)}>Usar modelo</button>}
    </div>
    {message&&<small role="status">{message}</small>}
    <NewItem {...{songs,themes,bible}} add={item=>{setMessage('');add(item)}}/>
    <h2>{items.length} {items.length===1?'item':'itens'} · Duração estimada {clock(total)}</h2>
    <div className="actions">
      <button disabled={position<1} onClick={()=>present(position-1)}>Item anterior</button>
      <button disabled={!items[position+1]} onClick={()=>present(position+1)}>Próximo item</button>
    </div>
    {items.map((item,i)=>{
      const offset=clock(elapsed)
      elapsed+=item.seconds
      const title=titleFor(item)
      return <div key={i} className="cue" data-order={i} aria-current={position===i}>
        <button data-present={item===selected} aria-label={'Apresentar '+(i+1)} onClick={()=>present(i)}><Play/></button>
        <button className="cue-title min-w-0 flex-1" aria-pressed={item===selected} data-prepare
          {...grab(i)} onClick={()=>prepare(item)} title={title+' · Arraste para mover ou selecione para apresentar com Enter'}>
          <GripVertical/>
          <small>{offset} · {types[item.type]}</small>
          <span className="block truncate">{title}</span>
        </button>
        <input aria-label={'Segundos '+(i+1)} type="number" value={item.seconds} min={1}
          onChange={e=>{
            const n=+e.target.value
            if(n>0&&Number.isSafeInteger(n)) edit({items:items.map((v,k)=>k===i?{...v,seconds:n}:v)})
          }}/>
        <button disabled={!i} aria-label={'Subir '+(i+1)} onClick={()=>move(i,i-1)}><ArrowUp/></button>
        <button disabled={!items[i+1]} aria-label={'Descer '+(i+1)} onClick={()=>move(i,i+1)}><ArrowDown/></button>
        <button aria-label={'Remover '+(i+1)} onClick={()=>move(i,-1)}><Trash2/></button>
      </div>
    })}
  </section>
}
