import {useEffect,useState} from 'react'
import {loadFile,type Theme} from './theme'

export function Backdrop({theme,fit}:{theme:Theme,fit?:'cover'|'contain'|'fill'}){
  const [url,setUrl]=useState('')
  useEffect(()=>{
    if(!theme.asset) return
    let active=true
    let src=''
    loadFile(theme.asset).then(file=>{
      if(active){src=URL.createObjectURL(file);setUrl(src)}
    }).catch(console.error)
    return ()=>{active=false;if(src) URL.revokeObjectURL(src)}
  },[theme.asset])
  if(!url) return null
  if(theme.kind==='image') return <img alt="" src={url} style={{objectFit:fit}}/>
  return <video src={url} muted loop playsInline onLoadedMetadata={e=>{
    e.currentTarget.play().catch(console.error)
  }}/>
}
