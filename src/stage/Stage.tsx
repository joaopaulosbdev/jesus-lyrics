import {useEffect,useState} from 'react'
import type {StageData,StageView} from '../projection/sync'
import './stage.css'

export function Stage({data,view}:{data?:StageData,view?:StageView}){
  const [now,setNow]=useState(new Date())
  useEffect(()=>{
    const timer=setInterval(()=>setNow(new Date()),1000)
    return ()=>clearInterval(timer)
  },[])
  return <div className="stage" style={view?{padding:view.margin+'vh '+view.margin+'vw'}:undefined}>
    <div className="flex items-center justify-between gap-6">
      <strong className="truncate">{data?.title||'Aguardando operador'}</strong>
      {view?.clock!==false&&<time>{now.toLocaleTimeString('pt-BR')}</time>}
    </div>
    <main key={data?.current}>{data?.current}</main>
    {view?.next!==false&&<div className="upcoming" key={data?.next}>
      <small>A seguir</small>{data?.next||(data?.end||'Fim da música')}
    </div>}
    {data?.notes&&<footer><small>Notas de palco</small>{data.notes}</footer>}
  </div>
}
