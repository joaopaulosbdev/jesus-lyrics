import {defaults,references,type Settings} from '../projection/settings/preferences'
import {backgrounds,clockFonts,clockPositions,standard,type Theme} from '../themes/theme'
import {fonts} from '../projection/settings/format'

type Rule=(v:unknown)=>boolean
type Rules=Record<string,Rule>
export const valid=(condition:unknown)=>{
  if(!condition) throw Error('Cópia de configurações inválida, incompleta ou incompatível.')
}
const text:Rule=v=>typeof v==='string'&&v.length<4096
const bool:Rule=v=>typeof v==='boolean'
const color:Rule=v=>typeof v==='string'&&/^#[\da-f]{6}$/i.test(v)
const num=(min:number,max:number):Rule=>v=>typeof v==='number'&&v>=min&&v<=max
const one=(...options:unknown[]):Rule=>v=>options.includes(v)
const object=(v:unknown):v is Record<string,unknown>=>!!v&&typeof v==='object'&&!Array.isArray(v)
function fields(rules:Rules,required:string[]=[]):Rule{
  return value=>object(value)&&required.every(k=>Object.hasOwn(value,k))&&
    Object.entries(value).every(([k,v])=>Object.hasOwn(rules,k)&&rules[k](v))
}
const clock=fields({enabled:bool,position:one(...Object.keys(clockPositions)),font:one(...Object.keys(clockFonts)),
  color,size:num(1,10),seconds:bool},['enabled','position','color','size','seconds'])
const route=fields({monitor:text,margin:v=>Number.isInteger(v)&&num(0,15)(v),
  size:one('800x450','850x520','960x540','1280x720','1920x1080')},['monitor','size','margin'])
const align=one('left','right','center','justify')
const font=one(...fonts)
const effect={align,font,color,size:num(1,14),stroke:num(0,8),shadow:bool,transition:bool}
const style={...effect,theme:text,vertical:one('top','bottom','center'),bold:bool,italic:bool,leading:num(1,2),
  spacing:num(-8,20),inset:num(0,15),strokeColor:color,glow:num(0,12),glowColor:color,shadowColor:color,
  blur:num(0,80),offset:num(-30,30),dim:num(0,100),box:bool,boxColor:color,opacity:num(0,100),
  padding:num(0,5),radius:num(0,6),border:num(0,8),borderColor:color,section:bool,tagFont:font,tagSize:num(40,150),
  tagColor:color,tagItalic:bool,tagBold:bool,tagUnderline:bool}
const gap=one('single','double','dash','space')
const columns=one(0,3,4,5,6,7,8,9,10,11,12)
const bible=fields({...style,upper:bool,numbered:bool,only:bool,group:one(0,1,2),verseBreak:gap,versionBreak:gap,
  book:one('full','short'),separator:one(':',',','.'),refUpper:bool,refAlign:align,refSize:num(1.5,7),
  refColor:color,bandColor:color,bandOpacity:num(0,100),version:one('short','full','off'),versionUpper:bool,
  second:text,third:text,alternating:bool,roles:text,lastRole:text,showList:bool,preview:bool,books:one('grid','list'),
  alphabetical:bool,chapterCols:columns,verseCols:columns,readerSize:num(12,26)})
const projection=fields({music:fields(style),bible,wrap:bool,letterCase:one('theme','normal','upper'),
  cover:one('off','plain','underline'),reference:one(...Object.keys(references)),limit:one(0,80,100,120,150,180,200,250,300),
  wallpaper:one('theme','image','black'),image:text,fit:one('cover','fill','contain'),wallpaperClock:clock,
  accent:one('violet','blue','green'),projection:route,stage:route,clock:bool,next:bool,notes:bool},Object.keys(defaults))
const theme=fields({...effect,name:text,first:color,second:color,uppercase:bool,clock,
  kind:one(...Object.keys(backgrounds)),asset:text},Object.keys(standard))
const slots=['Letras','Mídia','Playlist']
const layout=fields({slots:v=>Array.isArray(v)&&v.length===3&&slots.every(s=>v.includes(s)),
  sizes:v=>Array.isArray(v)&&v.length===4&&v.every(num(0,100))},['slots','sizes'])
const box=fields({left:num(-1e5,1e5),top:num(-1e5,1e5),width:num(1,1e5),height:num(1,1e5)},
  ['left','top','width','height'])
const position=fields({box,snap:one('top','bottom','left','right','lefttop','leftbottom','righttop','rightbottom',
  'full','slot0','slot1','slot2')})
const preferences=fields({projection,layout,filter:one('on','off'),stage:text,
  windows:v=>object(v)&&Object.values(v).every(position),
  panels:v=>Array.isArray(v)&&v.length<=4&&v.every(one(...slots,'Prévia')),
  selection:fields({translation:text,book:num(1,66),chapter:num(1,10000),verse:num(1,10000),last:num(1,10000)})
},['projection'])

export type Backup={
  format:'jesus-lyrics.preferences',version:1,preferences:{projection:Settings}&Record<string,unknown>,
  themes:Theme[],active:string|null,assets:{id:string,type:string}[]
}
export function validate(value:unknown):asserts value is Backup{
  valid(object(value)&&value.format==='jesus-lyrics.preferences'&&value.version===1&&preferences(value.preferences)
    &&Array.isArray(value.themes)&&value.themes.every(theme)&&Array.isArray(value.assets)
    &&value.assets.every(fields({id:text,type:text},['id','type'])))
  const {themes,active,preferences:{projection:s}}=value as Backup
  const names=new Set(themes.map(t=>t.name))
  valid(names.size===themes.length&&(active===null||names.has(active)))
  valid(themes.every(t=>t.name.trim()&&(!['image','video'].includes(t.kind)||t.asset)))
  valid(s.wallpaper!=='image'||s.image)
  valid(s.stage.monitor!==s.projection.monitor||['window','auto'].includes(s.stage.monitor))
}
