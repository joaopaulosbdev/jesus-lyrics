import type {Contents} from './full/model'
import {invoke,isTauri} from '@tauri-apps/api/core'
import {saveCatalog} from '../database/catalog'
import query from '../../src-tauri/queries/read_preferences.sql?raw'

const keys={
  projection:'jesus-lyrics.projection.v1',layout:'jesus-lyrics.layout.v1',
  windows:'jesus-lyrics.windows.v1',filter:'jesus-lyrics.youtube.filter',
  stage:'jesus-lyrics.bible.stage',selection:'jesus-lyrics.bible.selection',
  panels:'jesus-lyrics.panels.v1'
}
type Name=keyof typeof keys
type Cache=Partial<Record<Name,string>>
const entries=Object.entries(keys) as [Name,string][]
let tail=Promise.resolve()
let previous=''
const native=isTauri()
function cached():Cache{
  const values:Cache={}
  for(const [name,key] of entries){
    const value=localStorage.getItem(key)
    if(value!==null) values[name]=value
  }
  return values
}
function fill(values:Cache,replace:boolean){
  for(const [name,key] of entries){
    if(!replace&&localStorage.getItem(key)!==null) continue
    const value=values[name]
    if(typeof value==='string') localStorage.setItem(key,value)
    else if(replace) localStorage.removeItem(key)
  }
}

export async function hydrate(){
  let raw:string
  if(native) raw=await invoke<string>('read_preferences')
  else{
    const {open}=await import('../library/browser')
    const db=await open()
    try{raw=String(db.exec(query)[0].values[0][0])}finally{db.close()}
  }
  const values=JSON.parse(raw)
  previous=JSON.stringify(values)
  fill(values,false)
  window.addEventListener('storage',event=>{if(event.key===keys.filter) mirror()})
}
function enqueue(write:()=>Promise<void>){
  const next=tail.then(write)
  tail=next.catch(()=>{previous=''})
  return next
}
export function persist(){
  const preferences=cached()
  const snapshot=JSON.stringify(preferences)
  if(previous===snapshot) return tail
  previous=snapshot
  return enqueue(()=>saveCatalog('preferences',{preferences}))
}
export function mirror(){
  persist().catch(()=>window.dispatchEvent(new Event('jl-storage-error')))
}
export function portable(){
  const values=cached()
  return Object.fromEntries(entries.flatMap(([name])=>{
    const value=values[name]
    if(value===undefined) return []
    return [[name,name==='filter'?value:JSON.parse(value)]]
  }))
}
function encoded(values:Record<string,unknown>){
  const preferences:Cache={}
  for(const [name] of entries){
    if(values[name]!==undefined) preferences[name]=name==='filter'?String(values[name]):JSON.stringify(values[name])
  }
  return preferences
}
export async function restore(values:Record<string,unknown>,themes:object[],active:string|null){
  const preferences=encoded(values)
  await enqueue(async()=>{
    const before=cached()
    try{
      fill(preferences,true)
      await saveCatalog('restore',{preferences,themes,active})
      previous=JSON.stringify(preferences)
    }catch(e){
      fill(before,true)
      throw e
    }
  })
  window.dispatchEvent(new Event('jl-restored'))
}

export const marks={favorites:'jesus-lyrics.bible.favorites',readings:'jesus-lyrics.bible.history'}
export function replaceLibrary(data:Contents){
  const {catalog,songs,history}=data
  const preferences=encoded(data.preferences)
  return enqueue(async()=>{
    const before=cached()
    const old=Object.values(marks).map(key=>[key,localStorage.getItem(key)] as const)
    try{
      sessionStorage.setItem('jl-restored-queue',data.queue??'')
      fill(preferences,true)
      localStorage.setItem(marks.favorites,JSON.stringify(data.favorites))
      localStorage.setItem(marks.readings,JSON.stringify(data.readings))
      await saveCatalog('full',{catalog,songs,history,preferences})
      previous=JSON.stringify(preferences)
    }catch(e){
      sessionStorage.removeItem('jl-restored-queue')
      for(const [key,value] of old){
        if(value===null) localStorage.removeItem(key)
        else localStorage.setItem(key,value)
      }
      fill(before,true)
      throw e
    }
  })
}
