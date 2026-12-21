import {restoringBackup} from '../closing'
import {del} from 'idb-keyval'
import {loadFile,saveMedia,storeFile} from '../../themes/theme'
import {storeImage} from '../../events/Events'
import {readSnapshot} from '../../database/catalog'
import type {Settings} from '../../projection/settings/preferences'
import type {Plan} from '../../playlist/items'
import {marks,portable,replaceLibrary} from '../persistence'
import {downloadFile,message} from '../files'
import {hashes,pack,type Checked} from './container'
import {includeQueue,references,type Contents,type Progress,type Snapshot} from './model'

export async function createBackup(settings:Settings,queue:Plan,progress:Progress){
  progress('Lendo a biblioteca…')
  const snapshot=await readSnapshot() as Snapshot
  const data:Contents={...snapshot,date:new Date().toISOString(),media:[],
    preferences:{...portable(),projection:settings},queue:includeQueue(snapshot.catalog.lists,queue),
    favorites:JSON.parse(localStorage.getItem(marks.favorites)??'[]'),
    readings:JSON.parse(localStorage.getItem(marks.readings)??'[]')}
  const files:File[]=[]
  for(const [id,entry] of references(data)){
    try{
      const file=await loadFile(id)
      data.media.push({id,type:file.type,name:file.name,size:file.size,
        hashes:await hashes(file,progress,entry.label)})
      files.push(file)
    }catch(e){throw Error(entry.label+' · '+message(e))}
  }
  progress('Preparando arquivo…')
  const blob=await pack(data,files)
  const filename='jesus-lyrics-'+data.date.slice(0,19).replace(/:/g,'-')+'.jlbackup'
  downloadFile(blob,filename)
  return filename
}

export async function restoreBackup(checked:Checked,progress:Progress){
  const data=structuredClone(checked.data)
  const refs=references(data)
  const added:string[]=[]
  restoringBackup(true)
  try{
    for(const [i,file] of checked.files.entries()){
      const entry=refs.get(data.media[i].id)!
      progress('Restaurando arquivo '+(i+1)+' de '+checked.files.length+' · '+entry.label)
      // Preserve também vídeos cujo codec ainda não esteja instalado no destino.
      const id=entry.event?await storeImage(file):entry.kind==='image'?await storeFile(file):await saveMedia(file)
      if(id.startsWith('media-')) added.push(id)
      entry.change.forEach(change=>change(id))
    }
    progress('Restaurando a biblioteca e as configurações…')
    await replaceLibrary(data)
  }catch(e){
    await Promise.allSettled(added.map(id=>del(id)))
    restoringBackup(false)
    throw e
  }
}
