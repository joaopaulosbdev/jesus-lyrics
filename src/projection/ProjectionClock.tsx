import {useEffect,useState} from 'react'
import {clockFonts,type ClockSettings} from '../themes/theme'

const two=(value:number)=>String(value).padStart(2,'0')

export function ProjectionClock({settings}:{settings:ClockSettings}){
  const [now,setNow]=useState(()=>new Date())
  useEffect(()=>{
    let timer:number
    function sync(){
      const local=new Date()
      setNow(local)
      timer=window.setTimeout(sync,1000-local.getMilliseconds())
    }
    sync()
    return ()=>clearTimeout(timer)
  },[])
  const time=two(now.getHours())+':'+two(now.getMinutes())+(settings.seconds?':'+two(now.getSeconds()):'')
  return <time dateTime={time} data-position={settings.position}
    style={{color:settings.color,fontFamily:clockFonts[settings.font??'Segoe UI'],
      fontSize:'min('+settings.size+'cqw, 20cqh)'}}>{time}</time>
}
