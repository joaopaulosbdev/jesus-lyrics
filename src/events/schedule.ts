import {useEffect,useState} from 'react'

export type WeeklyEvent={id:string,name:string,day:number,time:string,asset:string,since:number}
export const days=['Domingo','Segunda-feira','Terça-feira','Quarta-feira','Quinta-feira','Sexta-feira','Sábado']

export function minute(){
  return Math.floor(Date.now()/60000)*60000
}

export function useSchedule(events:WeeklyEvent[]){
  const [now,setNow]=useState(minute)
  useEffect(()=>{
    if(!events.length) return
    const sync=()=>setNow(minute())
    sync()
    const timer=setInterval(sync,1000)
    document.addEventListener('visibilitychange',sync)
    return ()=>{
      clearInterval(timer)
      document.removeEventListener('visibilitychange',sync)
    }
  },[events])
  let current:WeeklyEvent|undefined
  let last=-Infinity
  for(const event of events){
    const start=new Date(now)
    const [hour,minutes]=event.time.split(':').map(Number)
    start.setDate(start.getDate()-(start.getDay()-event.day+7)%7)
    start.setHours(hour,minutes,0,0)
    if(start.getTime()>now) start.setDate(start.getDate()-7)
    const stamp=start.getTime()
    // Inclui horários já passados no dia do cadastro, inclusive em agendas antigas.
    // Eventos futuros não podem ativar a ocorrência da semana anterior.
    const firstDay=new Date(event.since).setHours(0,0,0,0)
    if(stamp>=firstDay&&stamp>last){
      last=stamp
      current=event
    }
  }
  return current
}
