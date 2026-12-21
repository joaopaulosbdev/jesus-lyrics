import {strToU8,type Zippable} from 'fflate'
import {saveCatalog} from '../database/catalog'
import {importSong} from '../library/import'
import {listSongs,normalize,slidesOf,type Draft,type Song} from '../library/songs'
import {archive,download,message} from './files'

export type Row={source:string,song?:Draft,error?:string}
const format='jesus-lyrics.songs'
export function inspect(rows:Row[],library:Song[]){
  const exact=new Map<string,Draft[]>(),titles=new Set<string>()
  function check(song:Draft){
    const name=normalize(song.title)
    const identity=JSON.stringify([name,song.lyrics.trim().replace(/\r\n?/g,'\n')])
    const matches=exact.get(identity)??[]
    const duplicate=matches.some(old=>(!song.artist||normalize(song.artist)===normalize(old.artist))&&
      (!song.notes||old.notes===song.notes))
    const state=duplicate?'Repetida':titles.has(name)?'Mesmo título':'Nova'
    if(!duplicate){matches.push(song);exact.set(identity,matches)}
    titles.add(name)
    return state
  }
  library.forEach(check)
  return rows.map(r=>({...r,state:r.song?check(r.song):'Inválida'}))
}

export async function parseBatch(files:File[]){
  const rows:Row[]=[]
  function append(source:string,value:unknown){
    try{
      if(!value||typeof value!=='object') throw Error('Registro inválido.')
      const {title,lyrics,artist='',notes=''}=value as Draft
      if(![title,lyrics,artist,notes].every(v=>typeof v==='string'&&!v.includes('\0'))||
        !title.trim()||!lyrics.trim()||slidesOf(lyrics).some(s=>!s.text)) throw Error('Confira o título e as estrofes.')
      rows.push({source,song:{id:null,title:title.trim(),lyrics:lyrics.trim(),artist:artist.trim(),notes:notes.trim()}})
    }catch(e){rows.push({source,error:message(e)})}
  }
  async function read(file:File){
    try{
      if(/\.json$/i.test(file.name)){
        if(file.size>64*1024*1024) throw Error('O arquivo JSON excede 64 MB.')
        const input=JSON.parse(await file.text())
        if(input?.format!==format||input.version!==1||!Array.isArray(input.songs)||!input.songs.length)
          throw Error('Selecione uma exportação de letras do Jesus Lyrics.')
        input.songs.forEach((song:unknown,i:number)=>append(file.name+' · '+(i+1),song))
      }else if(/\.zip$/i.test(file.name)){
        const entries=await archive(file,/\.txt$/i,64)
        if(!Object.keys(entries).length) throw Error('Nenhuma letra TXT no ZIP.')
        for(const [path,data] of Object.entries(entries)){
          const name=path.split('/').pop()!
          await read(new File([new Uint8Array(data)],name,{type:'text/plain'}))
        }
      }else append(file.name,await importSong(file))
    }catch(e){rows.push({source:file.name,error:message(e)})}
  }
  for(const file of files) await read(file)
  return rows
}

export function exportBatch(rows:Song[],txt:boolean,includeNotes:boolean){
  if(!txt){
    const songs=rows.map(({title,lyrics,artist,notes})=>({title,artist,lyrics,notes:includeNotes?notes:undefined}))
    return download('letras',JSON.stringify({format,version:1,songs},null,2))
  }
  const files:Zippable={}
  rows.forEach((song,i)=>{
    const name=song.title.replace(/[\\/:*?"<>|\x00-\x1f]/g,'_').slice(0,160)
    files[String(i+1).padStart(4,'0')+'/'+name+'.txt']=strToU8(song.lyrics)
  })
  download('letras',files)
}

export async function saveBatch(songs:Draft[]){
  await saveCatalog('songs',{songs})
  return listSongs()
}
