import type {Theme} from '../../themes/theme'

export type TextStyle=Partial<Pick<Theme,'font'|'size'|'color'|'stroke'|'shadow'|'transition'>> & {
  theme?:string,align?:Theme['align']|'justify',vertical?:'top'|'center'|'bottom',
  bold?:boolean,italic?:boolean,leading?:number,spacing?:number,inset?:number,
  strokeColor?:string,glow?:number,glowColor?:string,shadowColor?:string,blur?:number,offset?:number,
  dim?:number,box?:boolean,boxColor?:string,opacity?:number,padding?:number,radius?:number,
  border?:number,borderColor?:string,section?:boolean,tagFont?:string,tagSize?:number,
  tagColor?:string,tagItalic?:boolean,tagBold?:boolean,tagUnderline?:boolean
}
export type BibleStyle=TextStyle & {
  upper?:boolean,numbered?:boolean,only?:boolean,group?:number,verseBreak?:string,versionBreak?:string,
  book?:'full'|'short',separator?:string,refUpper?:boolean,refAlign?:Theme['align'],refSize?:number,
  refColor?:string,bandColor?:string,bandOpacity?:number,version?:'short'|'full'|'off',versionUpper?:boolean,
  second?:string,third?:string,alternating?:boolean,roles?:string,lastRole?:string,
  showList?:boolean,preview?:boolean,books?:'grid'|'list',alphabetical?:boolean,chapterCols?:number,verseCols?:number,readerSize?:number
}
export const breaks={single:'Uma linha',double:'Linha em branco',dash:'Travessão',space:'Espaço'}
export const separator=(value?:string)=>value==='dash'?' — ':value==='space'?' ':value==='double'?'\n\n':'\n'
export const fonts=['Segoe UI','Arial','Georgia','Verdana','Trebuchet MS','Times New Roman','Courier New','Consolas','serif','monospace']
export const defaultRoles='Igreja\nDirigente'
export function styled(theme:Theme,style:TextStyle={}):Theme{
  const {font=theme.font,size=theme.size,color=theme.color,align=theme.align,stroke=theme.stroke,
    shadow=theme.shadow,transition=theme.transition}=style
  return {...theme,font,size,color,align,stroke,shadow,transition,style}
}
export function chosen(active:Theme,themes:Theme[],style?:TextStyle){
  return style?.theme?themes.find(t=>t.name===style.theme)??active:active
}
