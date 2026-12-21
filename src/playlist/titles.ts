import {useEffect,useRef,useState} from 'react'
import type {Item} from './items'

async function fetchTitle(id:string){
  const params=new URLSearchParams({url:'https://www.youtube.com/watch?v='+id,format:'json'})
  try{
    const response=await fetch('https://www.youtube.com/oembed?'+params,{
      credentials:'omit',referrerPolicy:'no-referrer',signal:AbortSignal.timeout(4500)
    })
    if(response.ok){
      const {title}=await response.json()
      if(typeof title==='string') return title.trim()
    }
  }catch{
    // Sem rede, o identificador continua disponível para apresentar ou salvar.
  }
  return ''
}

function missing({type,source,title}:Item){
  return type==='youtube'&&source&&/^[\w-]{11}$/.test(source)&&
    (!title||title==='YouTube · '+source)?source:''
}

export function useVideoTitles(items:Item[]){
  const [titles,setTitles]=useState(new Map<string,string>())
  const requests=useRef(new Map<string,Promise<string>>())
  useEffect(()=>{
    const ids=new Set(items.map(missing).filter(Boolean))
    for(const id of requests.current.keys()){
      if(!ids.has(id)) requests.current.delete(id)
    }
    for(const id of ids){
      if(requests.current.has(id)||titles.has(id)) continue
      const request=fetchTitle(id)
      requests.current.set(id,request)
      request.then(title=>{
        if(title) setTitles(prev=>new Map(prev).set(id,title))
      })
    }
  },[items,titles])

  function titleFor(item:Item){
    return titles.get(missing(item))||item.title
  }
  async function videoTitle(id:string){
    const saved=items.find(item=>item.type==='youtube'&&item.source===id&&!missing(item))
    return saved?.title||titles.get(id)||requests.current.get(id)||fetchTitle(id)
  }
  async function forSave(){
    return Promise.all(items.map(async item=>{
      const title=await requests.current.get(missing(item))||titleFor(item)
      return title===item.title?item:{...item,title}
    }))
  }
  return {titleFor,forSave,videoTitle}
}
