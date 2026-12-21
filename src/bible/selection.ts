import {normalize} from '../library/songs'
import {books,reference,type Verse} from './verses'

import {abbreviations} from './verses'
export {abbreviations}

export type Place=Omit<Verse,'text'>&{last?:number}
export function place({translation,book,chapter,verse}:Verse,last?:number):Place{
  return {translation,book,chapter,verse,last}
}
export function caption(mark:Place){
  return reference({...mark,text:''})+(mark.last&&mark.last!==mark.verse?'–'+mark.last:'')
}
export const keyOf=(p:Place)=>caption(p)+' · '+p.translation

export function indexBooks(rows:Verse[]){
  const catalog=new Map<number,Map<number,Verse[]>>()
  for(const v of rows){
    if(!catalog.has(v.book)) catalog.set(v.book,new Map())
    const chapters=catalog.get(v.book)!
    if(!chapters.has(v.chapter)) chapters.set(v.chapter,[])
    chapters.get(v.chapter)!.push(v)
  }
  return catalog
}

function bookNumber(input:string){
  const name=input.replace(/\s+/g,'').toLowerCase()
  const exact=abbreviations.findIndex(b=>b.toLowerCase()===name)
  if(exact>=0) return exact+1
  const normalized=normalize(name)
  const full=books.findIndex(b=>normalize(b).replaceAll(' ','')===normalized)
  return full>=0?full+1:abbreviations.findIndex(b=>normalize(b)===normalized)+1
}

const cache=new WeakMap<Verse,string>()
export function findVerses(rows:Verse[],term:string,max=15){
  const query=normalize(term)
  const ref=term.trim().match(/^([1-3]?\s*\p{L}[\p{L}\s]*?)\s*(\d+)(?:\s*[:,. ]\s*(\d+))?$/u)
  const book=ref&&bookNumber(ref[1])
  const matches:Verse[]=[]
  if(!query) return matches
  for(const v of rows){
    if(!v.text) continue
    if(ref&&book){
      if(book!==v.book||Number(ref[2])!==v.chapter||ref[3]&&Number(ref[3])!==v.verse) continue
    }else{
      let text=cache.get(v)
      if(!text){text=normalize(reference(v)+' '+v.text);cache.set(v,text)}
      if(!text.includes(query)) continue
    }
    matches.push(v)
    if(matches.length===max) break
  }
  return matches
}
