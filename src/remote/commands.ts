import {normalize,type Song} from '../library/songs'
import {reference,passage,type Verse} from '../bible/verses'
import {findVerses} from '../bible/selection'
import type {useProgram} from '../control/useProgram'

export type RemoteState={text:string,black:boolean,clear:boolean,live:boolean,index:number,total:number}
export type Request={action:string,id:string,value:number|string}
type Program=ReturnType<typeof useProgram>
type Controls=Pick<Program,'songs'|'song'|'catalog'|'present'|'playlist'|'media'> &
  {next:()=>void,previous:()=>void,black:()=>void,clear:()=>void}

function search(term:string,songs:Song[],verses:Verse[]){
  const query=normalize(term)
  const rows=[]
  for(const s of songs){
    if(normalize(s.title+' '+s.lyrics).includes(query)){
      rows.push({label:s.title+(s.artist?' · '+s.artist:''),action:'song',value:s.id})
      if(rows.length===6) break
    }
  }
  for(const v of findVerses(verses,term,6))
    rows.push({label:reference(v)+' · '+v.translation+' — '+v.text.slice(0,70),action:'verse',value:verses.indexOf(v)})
  return rows
}

export function execute({action,value,id}:Request,c:Controls){
  const {songs,song,catalog,media,playlist}=c
  if(!song) return
  switch(action){
    case 'next':case 'previous':case 'black':case 'clear':c[action]();break
    case 'nextItem':playlist.run(playlist.position+1);break
    case 'previousItem':playlist.run(playlist.position-1);break
    case 'play':case 'pause':case 'stop':media.current?.command({action});break
    case 'volume':media.current?.command({action,value:Math.min(100,Number(value))});break
    case 'search':return {id,results:search(String(value),songs,catalog.verses)}
    case 'song':{
      const row=songs.find(s=>s.id===value)
      if(row) c.present(row,{origin:{source:'remote'}})
      break
    }
    case 'verse':{
      const verse=catalog.verses[Number(value)]
      if(verse) c.present(song,{page:passage([verse],[],false)})
    }
  }
}
