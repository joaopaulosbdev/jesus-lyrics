import {fonts,type BibleStyle} from './format'
import type {Theme} from '../../themes/theme'
import './customize.css'

export type Edit=(patch:Partial<BibleStyle>)=>void
export const alignments={left:'Esquerda',center:'Centro',right:'Direita'}
const dictionary=(values:string[])=>Object.fromEntries(values.map(v=>[v,v]))
const families=dictionary(fonts)

export function fields(o:BibleStyle,edit:Edit){
  type Key=keyof BibleStyle
  function select(k:Key,label:string,values:Record<string,string>,fallback:string,numeric=false){
    return <label>{label}<select value={String(o[k]??fallback)}
      onChange={e=>edit({[k]:numeric?Number(e.target.value):e.target.value||undefined})}>
      {Object.entries(values).map(([id,name])=><option key={id} value={id}>{name}</option>)}
    </select></label>
  }
  function check(k:Key,label:string,fallback=false){
    return <label className="check"><input type="checkbox" checked={Boolean(o[k]??fallback)}
      onChange={e=>edit({[k]:e.target.checked})}/>{label}</label>
  }
  function color(k:Key,label:string,fallback:string){
    return <label>{label}<input type="color" value={String(o[k]??fallback)}
      onChange={e=>edit({[k]:e.target.value})}/></label>
  }
  function slider(k:Key,label:string,fallback:number,min:number,max:number,step=1,unit=''){
    const value=Number(o[k]??fallback)
    return <label className="style-slider">{label}<output>{value}{unit}</output>
      <input type="range" aria-label={label} min={min} max={max} step={step} value={value}
        onChange={e=>edit({[k]:+e.target.value})}/></label>
  }
  return {select,check,color,slider}
}
export function CaptionFields({o,edit}:{o:BibleStyle,edit:Edit}){
  const {check,select,color,slider}=fields(o,edit)
  return <>
    {select('tagFont','Fonte da indicação',{'':'Mesma fonte',...families},'')}
    {color('tagColor','Cor da indicação','#dcd6ff')}
    {slider('tagSize','Tamanho relativo',70,40,150,5,'%')}
    {check('tagUnderline','Sublinhar indicação')}
    {check('tagBold','Indicação em negrito')}
    {check('tagItalic','Indicação em itálico',true)}
  </>
}

type Props={o:BibleStyle,edit:Edit,theme:Theme,margin:number,page:string}
export function StyleFields({o,edit,theme:t,margin,page}:Props){
  const {check,select,color,slider}=fields(o,edit)
  return <div className="format-grid">
    {page==='Texto'&&<>
      {select('font','Fonte do texto',families,t.font)}
      {color('color','Cor do texto',t.color)}
      {slider('size','Tamanho da fonte',t.size,1.5,14,.25,'%')}
      {slider('inset','Margem interna',margin,0,15,1,'%')}
      {select('align','Alinhamento horizontal',{...alignments,justify:'Justificado'},t.align)}
      {select('vertical','Posição vertical',{top:'Topo',center:'Centro',bottom:'Rodapé'},'center')}
      {slider('leading','Entrelinhas',1.3,1,2,.05)}
      {slider('spacing','Entre letras',-2.5,-8,20,.5,'%')}
      {check('bold','Negrito',true)}
      {check('italic','Itálico')}
    </>}
    {page==='Efeitos'&&<>
      {slider('stroke','Contorno da fonte',t.stroke,0,8,.5)}
      {color('strokeColor','Cor do contorno','#000000')}
      {slider('glow','Brilho',0,0,12)}
      {color('glowColor','Cor do brilho',t.color)}
      {check('shadow','Sombra',t.shadow)}
      {(o.shadow??t.shadow)&&color('shadowColor','Cor da sombra','#12082f')}
      {(o.shadow??t.shadow)&&<>
        {slider('offset','Deslocamento',5,-30,30,1,'%')}
        {slider('blur','Desfoque',25,0,80,1,'%')}
      </>}
      {slider('dim','Escurecer fundo',0,0,100,1,'%')}
      {check('transition','Transição suave',t.transition)}
    </>}
    {page==='Caixa'&&<>
      {check('box','Fundo do texto')}
      {color('boxColor','Cor da caixa','#000000')}
      {slider('opacity','Opacidade',65,0,100,1,'%')}
      {slider('radius','Cantos',1,0,6,.25,'%')}
      {slider('border','Largura da borda',0,0,8,.5)}
      {color('borderColor','Cor da borda','#ffffff')}
      {slider('padding','Espaço interno',1,0,5,.25,'%')}
      <p>O fundo e a borda aparecem apenas com texto na tela.</p>
    </>}
    {page==='Seção'&&<>
      <div className="format-wide">{check('section','Mostrar nome da seção')}</div>
      <p className="format-wide">Usa o título do slide, como [Verso 1] ou [Refrão]. As notas ficam no palco.</p>
      <CaptionFields {...{o,edit}}/>
    </>}
  </div>
}
