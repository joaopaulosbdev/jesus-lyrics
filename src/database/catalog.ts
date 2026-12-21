import full from '../../src-tauri/queries/restore_full.sql?raw'
import snapshot from '../../src-tauri/queries/snapshot.sql?raw'
import {isTauri,invoke} from '@tauri-apps/api/core'
import songs from '../../src-tauri/queries/song_batch.sql?raw'
import preferences from '../../src-tauri/queries/preferences.sql?raw'
import restore from '../../src-tauri/queries/restore.sql?raw'
import catalog from '../../src-tauri/queries/catalog.sql?raw'
import bible from '../../src-tauri/queries/bible.sql?raw'
import theme from '../../src-tauri/queries/theme.sql?raw'
import playlist from '../../src-tauri/queries/playlist.sql?raw'
import events from '../../src-tauri/queries/events.sql?raw'
import history from '../../src-tauri/queries/record_song.sql?raw'
import roster from '../../src-tauri/queries/roster.sql?raw'
import type {Roster} from '../roster/model'
import type {WeeklyEvent} from '../events/schedule'
import type {Theme} from '../themes/theme'
import type {Verse} from '../bible/verses'
import type {Plan} from '../playlist/items'

const queries={full,songs,preferences,restore,bible,theme,playlist,events,history,roster}
export type Catalog={themes:Theme[],active:string|null,verses:Verse[],lists:Plan[],events:WeeklyEvent[],roster:Roster}

export async function readSnapshot():Promise<unknown>{
  if(isTauri()) return JSON.parse(await invoke<string>('catalog',{full:true}))
  const {open}=await import('../library/browser')
  const db=await open()
  try{return JSON.parse(String(db.exec(snapshot.replace('#catalog#',()=>catalog))[0].values[0][0]))}
  finally{db.close()}
}

export async function readCatalog():Promise<Catalog>{
  if(isTauri()) return JSON.parse(await invoke<string>('catalog'))
  const {open}=await import('../library/browser')
  const db=await open()
  try{return JSON.parse(String(db.exec(catalog)[0].values[0][0]))}
  finally{db.close()}
}

export async function saveCatalog(kind:keyof typeof queries,data:object){
  const payload=JSON.stringify(data)
  if(isTauri()) return invoke<void>('save_catalog',{kind,payload})
  const {write}=await import('../library/browser')
  return write(db=>{
    db.run('BEGIN')
    for(const sql of queries[kind].split(';')){
      if(sql.trim()) db.run(sql,sql.includes('?')?[payload]:undefined)
    }
    db.run('COMMIT')
  })
}
