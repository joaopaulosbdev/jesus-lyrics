import {strFromU8,strToU8,type Zippable} from 'fflate'
import {del} from 'idb-keyval'
import {loadFile,storeFile,type Theme} from '../themes/theme'
import type {Settings} from '../projection/settings/preferences'
import {portable,restore} from './persistence'
import {archive,download} from './files'
import {valid,validate,type Backup} from './validate'

type Options={settings:Settings,themes:Theme[],active:string|null}
const manifest='configuracoes.json'
const max=256*1024*1024
const path=(i:number)=>'fundos/'+i
function sources(data:Backup){
  const ids=new Map<string,string>()
  const image=data.preferences.projection.image
  if(image) ids.set(image,'image')
  for(const t of data.themes) if(t.asset) ids.set(t.asset,t.kind)
  return ids
}
export async function exportSettings({settings,themes,active}:Options){
  const files:Zippable={}
  const backup:Backup={format:'jesus-lyrics.preferences',version:1,active,themes,assets:[],
    preferences:{...portable(),projection:settings}}
  validate(backup)
  let size=0
  for(const [id,kind] of sources(backup)){
    const file=await loadFile(id)
    if(!file.type.startsWith(kind+'/')) throw Error('Confira o arquivo de fundo do tema.')
    size+=file.size
    if(size>max) throw Error('Os fundos ultrapassam o limite de 256 MB por cópia.')
    files[path(backup.assets.length)]=[new Uint8Array(await file.arrayBuffer()),{level:0}]
    backup.assets.push({id,type:file.type})
  }
  const metadata=strToU8(JSON.stringify(backup,null,2))
  if(size+metadata.length>max) throw Error('A cópia ultrapassa 256 MB.')
  files[manifest]=metadata
  download('configuracoes',files)
}

export async function openSettings(file:File){
  const entries=await archive(file,/^(configuracoes\.json|fundos\/\d+)$/,257)
  valid(entries[manifest])
  const data:unknown=JSON.parse(strFromU8(entries[manifest]))
  validate(data)
  const ids=sources(data)
  valid(ids.size===data.assets.length&&new Set(data.assets.map(a=>a.id)).size===ids.size)
  const assets=data.assets.map(({id,type},i)=>{
    const bytes=entries[path(i)]
    valid(bytes?.length&&ids.has(id)&&type.startsWith(ids.get(id)+'/')&&/^(image|video)\/[a-z0-9.+-]+$/i.test(type))
    return new File([new Uint8Array(bytes)],'fundo-'+i,{type})
  })
  return {data,assets}
}
export type Preview=Awaited<ReturnType<typeof openSettings>>

export async function applyBackup({data,assets}:Preview){
  const copy=structuredClone(data)
  const ids=new Map<string,string>()
  try{
    for(const [i,file] of assets.entries()) ids.set(copy.assets[i].id,await storeFile(file))
    const settings=copy.preferences.projection
    if(settings.image) settings.image=ids.get(settings.image)
    for(const theme of copy.themes) if(theme.asset) theme.asset=ids.get(theme.asset)
    await restore(copy.preferences,copy.themes,copy.active)
    return {settings,themes:copy.themes,active:copy.active}
  }catch(e){
    await Promise.allSettled([...ids.values()].map(id=>del(id)))
    throw e
  }
}
