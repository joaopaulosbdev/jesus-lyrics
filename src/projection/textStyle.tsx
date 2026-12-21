import {Fragment,type CSSProperties} from 'react'
import type {Display} from './settings/preferences'
import type {BibleStyle,TextStyle} from './settings/format'

const mix=(color:string,amount:number)=>'color-mix(in srgb, '+color+' '+amount+'%, transparent)'
export function appearance(theme:Display,margin:number,visible:boolean):CSSProperties{
  const s=theme.style??{}
  const shadows=[]
  if(theme.shadow) shadows.push(s.offset==null&&s.blur==null&&!s.shadowColor?'0 2px 12px #12082f80':'0 '+(s.offset??5)/100+'em '+(s.blur??25)/100+'em '+(s.shadowColor??'#12082f80'))
  if(s.glow) shadows.push('0 0 '+s.glow/10+'em '+(s.glowColor??theme.color))
  const framed=visible&&(s.box||s.border)
  return {
    width:(100-margin*2)+'%',whiteSpace:theme.nowrap?'pre':'pre-line',
    fontFamily:theme.font+', sans-serif',fontSize:theme.size+'cqw',
    fontWeight:s.bold===undefined?650:s.bold?700:400,fontStyle:s.italic?'italic':'normal',
    lineHeight:s.leading??1.3,letterSpacing:(s.spacing??-2.5)/100+'em',
    color:theme.color,textAlign:theme.align,textTransform:theme.uppercase?'uppercase':'none',
    textShadow:shadows.join(',')||'none',WebkitTextStroke:theme.stroke*.06+'cqw '+(s.strokeColor??'black'),
    animation:theme.transition?'appear .24s ease-out':undefined,
    background:s.box&&visible?mix(s.boxColor??'#000000',s.opacity??65):undefined,
    border:visible&&s.border?s.border*.1+'cqw solid '+(s.borderColor??'#ffffff'):undefined,
    padding:framed?(s.padding??1)+'cqw':undefined,borderRadius:framed?(s.radius??1)+'cqw':undefined
  }
}
export function bandStyle(s:BibleStyle={}):CSSProperties{
  return {color:s.refColor,textAlign:s.refAlign,fontSize:s.refSize?s.refSize+'cqw':undefined,
    background:mix(s.bandColor??'#050610',s.bandOpacity??67)}
}
function Tag({text,s}:{text:string,s:TextStyle}){
  return <b className="section-tag" style={{fontSize:(s.tagSize??70)+'%',color:s.tagColor??'#dcd6ff',
    fontFamily:s.tagFont,fontWeight:s.tagBold?700:400,fontStyle:s.tagItalic===false?'normal':'italic',
    textDecoration:s.tagUnderline?'underline':undefined}}>{text}</b>
}
export function Lines({text,theme}:{text:string,theme:Display}){
  const style=theme.style??{}
  if(theme.caption&&text) return <><Tag text={theme.caption} s={style}/>{'\n'}{text}</>
  if(!theme.roles?.length) return text
  return text.split('\n').map((part,i)=><Fragment key={i}>{i>0&&'\n'}
    {theme.roles!.includes(part)?<Tag text={part} s={style}/>:part}</Fragment>)
}
