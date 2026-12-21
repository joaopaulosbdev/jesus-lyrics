import {useEffect,useMemo,useState} from 'react'
import type {Verse} from './verses'

type Volume={name:string,rows:Verse[],description?:string}
const titles={AR:'Almeida Recebida',BPM:'Bíblia Portuguesa Mundial · em revisão'}
type Code=keyof typeof titles

async function load(code:Code){
  const file=await fetch('/bibles/'+code.toLowerCase()+'.json')
  if(!file.ok) throw Error(code)
  const books:(string|null)[][][]=await file.json()
  const rows:Verse[]=[]
  books.forEach((chapters,b)=>chapters.forEach((lines,c)=>lines.forEach((text,i)=>
    rows.push({translation:code,book:b+1,chapter:c+1,verse:i+1,text:text??''}))))
  return {name:code,rows,description:titles[code]}
}

export function useEditions(enabled:boolean,imports:Verse[]){
  const [bundled,setBundled]=useState<Volume[]>()
  const [error,setError]=useState('')
  useEffect(()=>{
    if(!enabled||bundled) return
    let active=true
    Promise.allSettled([load('AR'),load('BPM')]).then(results=>{
      if(!active) return
      setBundled(results.flatMap(r=>r.status==='fulfilled'?[r.value]:[]))
      if(results.some(r=>r.status==='rejected')) setError('Não foi possível carregar todas as traduções locais.')
    })
    return ()=>{active=false}
  },[enabled,bundled])
  const library=useMemo(()=>{
    const custom=new Map<string,Volume>()
    for(const v of imports){
      if(!custom.has(v.translation)) custom.set(v.translation,{name:v.translation,rows:[]})
      custom.get(v.translation)!.rows.push(v)
    }
    const editions=new Map<string,Volume>()
    for(const volume of bundled??[]){
      let name=volume.name
      while(custom.has(name)) name+=' (integrada)'
      editions.set(name,name===volume.name?volume:{...volume,name,
        rows:volume.rows.map(v=>({...v,translation:name}))})
    }
    for(const [name,volume] of custom) editions.set(name,volume)
    const remote=[...imports,...[...editions.values()].flatMap(v=>v.description?v.rows.filter(r=>r.text):[])]
    return {editions,remote}
  },[imports,bundled])
  return {...library,error,loading:!bundled}
}
export type Editions=ReturnType<typeof useEditions>
