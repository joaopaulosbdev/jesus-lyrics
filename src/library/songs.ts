import {invoke,isTauri} from '@tauri-apps/api/core'

export type Song={id:number,title:string,artist:string,lyrics:string,notes:string}
export type Draft=Omit<Song,'id'> & {id:number|null}

export function slidesOf(lyrics:string) {
  return lyrics.trim().split(/\r?\n[ \t]*\r?\n+/).map((block,i)=>{
    const lines=block.trim().split(/\r?\n/)
    const label=lines[0].match(/^\[([^\]]+)\]$/)?.[1]
    if(label) lines.shift()
    return {label:label||'Parte '+(i+1),text:lines.join('\n').trim()}
  })
}

export function normalize(text:string){
  return text.normalize('NFD').replace(/\p{M}/gu,'').toLowerCase().replace(/\s+/g,' ').trim()
}

export async function listSongs():Promise<Song[]>{
  if(isTauri()) return invoke('list_songs')
  return (await import('./browser')).list()
}

export async function saveSong(song:Draft):Promise<Song>{
  const id=isTauri()?await invoke<number>('save_song',{song}):await (await import('./browser')).save(song)
  return {...song,id}
}
