import {useEffect,useRef,useState} from 'react'
import {invoke,isTauri} from '@tauri-apps/api/core'
import historySql from '../../src-tauri/queries/song_history.sql?raw'
import {saveCatalog} from '../database/catalog'
import type {Song} from '../library/songs'

export const sources={library:'Biblioteca',playlist:'Playlist',remote:'Controle remoto'}
export type Origin={source:keyof typeof sources,playlist?:string}
export type Entry=Origin & {id:number,songId:number,title:string,artist:string,playedAt:string}

export function localStamp(date:Date){
  return new Date(date.getTime()-date.getTimezoneOffset()*60000).toISOString().slice(0,-1)
}

export function useHistory(song:Song|undefined,visible:boolean,origin:Origin,onError:(message:string)=>void){
  const counted=useRef<number|undefined>(undefined)
  const [revision,refresh]=useState(0)
  useEffect(()=>{
    if(!song){counted.current=undefined;return}
    if(!visible||counted.current===song.id) return
    counted.current=song.id
    const {id:songId,title,artist}=song
    saveCatalog('history',{songId,title,artist,playedAt:localStamp(new Date()),
      source:origin.source,playlist:origin.playlist??''})
      .then(()=>refresh(n=>n+1))
      .catch(()=>onError('Não foi possível registrar a música no histórico.'))
  },[song,visible,origin,onError])
  return revision
}

export async function readHistory(start:string,until:string):Promise<Entry[]>{
  const end=(until||'9999-12-31')+'T24'
  if(isTauri()) return JSON.parse(await invoke<string>('song_history',{start,end}))
  const {open}=await import('../library/browser')
  const db=await open()
  try{return JSON.parse(String(db.exec(historySql,[start,end])[0].values[0][0]))}
  finally{db.close()}
}
