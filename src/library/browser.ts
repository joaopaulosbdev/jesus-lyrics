import initSqlJs from 'sql.js'
import wasm from 'sql.js/dist/sql-wasm.wasm?url'
import {get,set} from 'idb-keyval'
import initial from '../../src-tauri/migrations/0001_initial.sql?raw'
import stage from '../../src-tauri/migrations/0002_stage.sql?raw'
import history from '../../src-tauri/migrations/0003_song_history.sql?raw'
import type {Draft,Song} from './songs'

const key='jesus-lyrics.sqlite3'
export const engine=initSqlJs({locateFile:()=>wasm})

export async function open(){
  const SQL=await engine
  const db=new SQL.Database(await get<Uint8Array>(key))
  const version=Number(db.exec('PRAGMA user_version')[0].values[0][0])
  if(version<1) db.run(initial)
  if(version<2) db.run(stage)
  if(version<3){
    db.run(history)
    db.run('PRAGMA user_version=3')
    await set(key,db.export())
  }
  db.run('PRAGMA foreign_keys=ON')
  return db
}

export async function list(){
  const db=await open()
  try{
    const result:Song[]=[]
    db.each("SELECT id,title,coalesce(artist,'') AS artist,lyrics,notes FROM songs ORDER BY id",
      row=>{result.push(row as Song)},()=>{})
    return result
  }finally{db.close()}
}

let pending=Promise.resolve()
export function write<T>(change:(db:import('sql.js').Database)=>T){
  const task=pending.then(async()=>{
    const db=await open()
    try{
      const result=change(db)
      await set(key,db.export())
      return result
    }finally{db.close()}
  })
  pending=task.then(()=>{},()=>{})
  return task
}

export async function save(song:Draft){
  return write(db=>{
    const values=[song.title,song.artist,song.lyrics,song.notes]
    if(song.id===null){
      db.run('INSERT INTO songs(title,artist,lyrics,notes) VALUES(?,?,?,?)',values)
    }else{
      db.run('UPDATE songs SET title=?,artist=?,lyrics=?,notes=?,updated_at=CURRENT_TIMESTAMP WHERE id=?',
        [...values,song.id])
    }
    if(!db.getRowsModified()) throw Error('Música não encontrada')
    const id=song.id??Number(db.exec('SELECT last_insert_rowid()')[0].values[0][0])
    return id
  })
}
