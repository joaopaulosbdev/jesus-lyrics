import type {Catalog} from '../../database/catalog'
import type {Entry} from '../../history/history'
import type {Song} from '../../library/songs'
import type {Place} from '../../bible/selection'
import type {Backup} from '../validate'
import type {Plan} from '../../playlist/items'

export type Snapshot={
  catalog:Catalog,songs:(Song&{category:string|null,theme:string|null,updated:string})[],history:Entry[]
}
export type Media={id:string,type:string,name:string,size:number,hashes:string[]}
export type Contents=Snapshot&{
  date:string,preferences:Backup['preferences'],favorites:Place[],readings:Place[],
  media:Media[],queue?:string
}
export type Progress=(message:string)=>void
export function check(ok:unknown):asserts ok{
  if(!ok) throw Error('Backup incompleto, danificado ou incompatível. Confira o arquivo original.')
}

// Uma fila sem nome ou com mudanças pendentes vira uma lista recuperável.
export function includeQueue(lists:Plan[],queue:Plan){
  if(!queue.items.length) return
  const current=lists.find(l=>l.name===queue.name)
  if(current&&!!current.template===!!queue.template&&JSON.stringify(current.items)===JSON.stringify(queue.items))
    return current.name
  const base=queue.name.trim()||'Fila atual'
  let name=base
  for(let i=1;lists.some(l=>l.name===name);i++) name=base+' (backup '+i+')'
  lists.push({...queue,name})
  return name
}

export function references(data:Contents){
  const refs=new Map<string,{kind:string,event:boolean,label:string,change:((id:string)=>void)[]}>()
  function add(id:string|undefined,kind:string,label:string,change:(id:string)=>void,event=false){
    check(typeof id==='string'&&/^(media-[\w-]+|event-\d+\.(png|jpeg|webp))$/.test(id))
    const entry=refs.get(id)??{kind,event,label,change:[]}
    check(entry.kind===kind)
    entry.event ||= event
    entry.change.push(change)
    refs.set(id,entry)
  }
  const {themes,events,lists}=data.catalog
  const settings=data.preferences.projection
  if(settings.image) add(settings.image,'image','Papel de parede',id=>settings.image=id)
  for(const t of themes) if(t.asset) add(t.asset,t.kind,'Tema “'+t.name+'”',id=>t.asset=id)
  for(const e of events) add(e.asset,'image','Evento “'+e.name+'”',id=>e.asset=id,true)
  for(const list of lists) for(const item of list.items){
    if(['image','video','audio'].includes(item.type))
      add(item.source,item.type,'Playlist “'+list.name+'” · '+item.title,id=>item.source=id)
  }
  return refs
}
