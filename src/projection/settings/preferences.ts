import {persist} from '../../transfer/persistence'
import {styled,type TextStyle,type BibleStyle} from './format'
import {defaultClock,type ClockSettings,type Theme} from '../../themes/theme'
import type {Song} from '../../library/songs'
import {slidesOf} from '../../library/songs'
import type {Slide} from '../../bible/verses'

export const references={below:'Abaixo do versículo',above:'Acima do versículo',
  start:'No início do texto',end:'No fim do texto',top:'Faixa superior',bottom:'Faixa inferior'}
export type Reading={reference:keyof typeof references,limit:number,bible?:BibleStyle}
export type Route={monitor:string,margin:number,size:string}
export type Settings=Reading & {
  music?:TextStyle,wrap:boolean,letterCase:'theme'|'normal'|'upper',cover:'off'|'plain'|'underline',
  wallpaper:'theme'|'black'|'image',image?:string,fit:'cover'|'contain'|'fill',
  wallpaperClock?:ClockSettings,
  accent:'violet'|'blue'|'green',projection:Route,stage:Route,
  clock:boolean,next:boolean,notes:boolean
}
export const defaults:Settings={
  wrap:true,letterCase:'theme',cover:'off',reference:'below',limit:180,
  wallpaper:'theme',fit:'cover',accent:'violet',
  projection:{monitor:'auto',margin:3,size:'800x450'},stage:{monitor:'auto',margin:4,size:'850x520'},
  clock:true,next:true,notes:true
}
const key='jesus-lyrics.projection.v1'
export function readSettings():Settings|null{
  try{
    const raw=localStorage.getItem(key)
    if(!raw) return null
    const value=JSON.parse(raw)
    return {...defaults,...value,projection:{...defaults.projection,...value.projection},stage:{...defaults.stage,...value.stage}}
  }catch{return null}
}
export async function saveSettings(settings:Settings){
  const before=localStorage.getItem(key)
  localStorage.setItem(key,JSON.stringify(settings))
  try{await persist()}catch(e){
    if(before===null) localStorage.removeItem(key)
    else localStorage.setItem(key,before)
    throw e
  }
}

export type Display=Theme & {
  margin?:number,nowrap?:boolean,cover?:Settings['cover'],fit?:Settings['fit'],
  caption?:string,roles?:string[],band?:{position:'top'|'bottom',text:string}
}
export function songSlides(song:Song,s:Settings):Slide[]{
  const slides=slidesOf(song.lyrics)
  if(s.cover==='off') return slides
  return [{label:'Capa',text:[song.title,song.artist].filter(Boolean).join('\n'),cover:true},...slides]
}
export function display(theme:Theme,s:Settings,slide:Slide,song:boolean):Display{
  const style=song?s.music:slide.bible?s.bible:undefined
  const base=styled(theme,style)
  return {...base,margin:style?.inset??s.projection.margin,band:slide.band,roles:slide.roles,
    caption:song&&!slide.cover&&style?.section?slide.label:undefined,
    nowrap:song&&!s.wrap,cover:slide.cover?s.cover:undefined,
    uppercase:song&&s.letterCase!=='theme'?s.letterCase==='upper':slide.bible?s.bible?.upper??theme.uppercase:theme.uppercase}
}
export function idleTheme(theme:Theme,s:Settings,event?:string):Display{
  const image=event||(s.wallpaper==='image'?s.image:undefined)
  const useImage=image||s.wallpaper==='theme'&&theme.kind==='image'
  const clock=s.wallpaperClock??theme.clock??(useImage?{...defaultClock,enabled:true}:undefined)
  if(event) return {...theme,kind:'image',asset:event,clock}
  if(image) return {...theme,kind:'image',first:'#000',asset:image,fit:s.fit,name:'Imagem de espera',clock}
  if(s.wallpaper==='black') return {...theme,kind:'solid',first:'#000',asset:undefined,name:'Preto',clock}
  return {...theme,clock}
}
