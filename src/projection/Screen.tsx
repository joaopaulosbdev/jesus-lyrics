import {appearance,bandStyle,Lines} from './textStyle'
import {useLayoutEffect,useRef} from 'react'
import './screen.css'
import {standard} from '../themes/theme'
import type {Display} from './settings/preferences'
import {Backdrop} from '../themes/Backdrop'
import {ProjectionClock} from './ProjectionClock'

type Props={text:string,black:boolean,theme?:Display,previewImage?:string}
export function Screen({text,black,theme=standard,previewImage}:Props) {
  const lyric=useRef<HTMLSpanElement>(null)
  const margin=theme.margin??3
  const band=!black&&theme.band
  const [title,...artist]=text.split('\n')
  useLayoutEffect(()=>{
    const span=lyric.current
    const screen=span?.parentElement
    if(!span||!screen) return
    function fit(){
      if(!span||!screen||!screen.clientHeight) return
      span.style.fontSize=theme.size+'cqw'
      const inset=screen.clientHeight*margin/100
      const clock=screen.querySelector('time')
      const band=screen.querySelector<HTMLElement>('.verse-band')
      const clockHeight=clock?.getBoundingClientRect().height??0
      const position=clock?.dataset.position??''
      let top=position.startsWith('top')?Math.max(inset,.03*screen.clientHeight+clockHeight):inset
      let bottom=position.startsWith('bottom')?Math.max(inset,.03*screen.clientHeight+clockHeight):inset
      if(band&&theme.band){
        const above=theme.band.position==='top'
        band.style[theme.band.position]=(above?top:bottom)+'px'
        band.style.fontSize=bandStyle(theme.style).fontSize?.toString()??'3.5cqw'
        let size=parseFloat(getComputedStyle(band).fontSize)
        while(size>1&&(band.scrollHeight>band.clientHeight+1||band.scrollWidth>band.clientWidth+1)){
          size*=.9
          band.style.fontSize=size+'px'
        }
        if(above) top+=band.offsetHeight
        else bottom+=band.offsetHeight
      }
      const vertical=theme.style?.vertical
      if(position.startsWith('middle')){
        const edge=(screen.clientHeight+clockHeight)/2
        if(vertical==='top'||(vertical!=='bottom'&&top<bottom)) bottom=Math.max(bottom,edge)
        else top=Math.max(top,edge)
      }
      const height=screen.clientHeight-top-bottom
      span.style.alignSelf=vertical==='top'?'start':vertical==='bottom'?'end':'center'
      span.style.marginBlock=top+'px '+bottom+'px'
      const fits=()=>span.offsetHeight<=height&&span.scrollWidth<=span.clientWidth+1
      if(fits()) return
      let low=1
      let high=parseFloat(getComputedStyle(span).fontSize)
      while(high-low>0.5){
        const mid=(low+high)/2
        span.style.fontSize=mid+'px'
        if(!fits()) high=mid
        else low=mid
      }
      span.style.fontSize=low+'px'
    }
    fit()
    const observer=new ResizeObserver(fit)
    observer.observe(screen)
    return ()=>observer.disconnect()
  },[text,black,theme,margin])
  const {kind,first,second}=theme
  const background=black?'#000':kind==='mountains'?undefined:
    kind==='gradient'||kind==='animated'?'linear-gradient(120deg,'+first+','+second+','+first+')':first
  return <main className={'screen '+(black?'black':kind)}
    style={{background,backgroundSize:kind==='animated'?'300% 300%':undefined}}>
    {!black&&(previewImage?<img src={previewImage} style={{objectFit:theme.fit}} alt="Fundo escolhido"/>:
      theme.asset&&<Backdrop key={theme.asset} theme={theme} fit={theme.fit}/>)}
    {!black&&!!text&&!!theme.style?.dim&&<div className="screen-dim" style={{opacity:theme.style.dim/100}}/>}
    {!black&&theme.clock?.enabled&&<ProjectionClock settings={theme.clock}/>}
    {band&&<div className="verse-band" style={{...bandStyle(theme.style),paddingInline:margin+'%'}}>{band.text}</div>}
    {!black && <span key={theme.transition?text:''} ref={lyric} style={appearance(theme,margin,!!text)}>{theme.cover?<>{theme.cover==='underline'?<u>{title}</u>:title}
      {artist.length>0&&<em>{artist.join('\n')}</em>}</>:<Lines {...{text,theme}}/>}</span>}
  </main>
}
