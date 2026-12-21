import {useState} from 'react'
import {RotateCcw,Scan} from 'lucide-react'
import {Screen} from '../Screen'
import {passage} from '../../bible/verses'
import type {Editions} from '../../bible/editions'
import {defaults,display,songSlides,type Settings} from './preferences'
import {chosen,type BibleStyle} from './format'
import {StyleFields} from './StyleFields'
import {BibleFields} from './BibleFields'
import type {Options} from './Pages'
import type {Theme} from '../../themes/theme'

type Props=Options&{bible:boolean,themes:Theme[],editions:Editions['editions']}
const sample={id:0,title:'Tua luz',artist:'Letra de demonstração',notes:'',
  lyrics:'Neste lugar nos reunimos para cantar com uma só voz\nTua luz nos guia'}
const example={chapter:1,book:1,verse:1,translation:'AR',
  text:'No princípio criou Deus os céus e a terra. A terra era sem forma e vazia, e havia trevas sobre a face do abismo.'}
const common=['Texto','Efeitos','Caixa']
const music=['Geral',...common,'Seção']
const reading=['Geral','Referência','Versões','Leitura','Painel',...common]

export function Customize({s,change,theme,bible,themes,editions}:Props){
  const [tab,go]=useState('Geral')
  const [index,select]=useState(0)
  const [guides,toggle]=useState(false)
  const [exampleText,write]=useState(sample.lyrics)
  const [custom,customize]=useState(false)
  const key=bible?'bible':'music'
  const o:BibleStyle=s[key]??{}
  const base=chosen(theme,themes,o)
  function edit(patch:BibleStyle){
    change({[key]:{...o,...patch}})
  }
  const rows=editions.values().next().value?.rows.slice(0,2)??[example]
  const slides=bible?passage(rows,[],!!o.only,s,undefined,editions).slides:
    songSlides({...sample,lyrics:'[Verso 1]\n'+(exampleText.trim()||sample.lyrics)},s)
  const current=Math.min(index,slides.length-1)
  const slide=slides[current]
  const preview=display(base,s,slide,!bible)
  function switchTo(label:string){
    go(label)
    if(!bible&&label==='Seção') select(Number(s.cover!=='off'))
  }
  function musicChange(patch:Partial<Settings>){
    select(patch.cover?0:Number(s.cover!=='off'))
    change(patch)
  }
  return <div className="customize">
    <div className="format-tabs">
      {(bible?reading:music).map(label=><button key={label} aria-pressed={tab===label}
        onClick={()=>switchTo(label)}>{label}</button>)}
    </div>
    <div className="format-settings" key={tab}>
      {tab==='Geral'&&<label>Tema para {bible?'a Bíblia':'as letras'}
        <select value={o.theme??''} onChange={e=>edit({theme:e.target.value||undefined})}>
          <option value="">Seguir o tema ativo</option>
          {themes.map(t=><option key={t.name}>{t.name}</option>)}
        </select>
      </label>}
      {!bible&&tab==='Geral'?<div className="setup-fields">
        <label>Caixa das letras<select value={s.letterCase}
          onChange={e=>musicChange({letterCase:e.target.value as Settings['letterCase']})}>
          <option value="theme">Seguir o tema</option>
          <option value="normal">Como na biblioteca</option>
          <option value="upper">MAIÚSCULAS</option>
        </select></label>
        <label className="check"><input type="checkbox" checked={s.wrap}
          onChange={e=>musicChange({wrap:e.target.checked})}/>Quebra automática</label>
        <label>Capa da música<select value={s.cover}
          onChange={e=>musicChange({cover:e.target.value as Settings['cover']})}>
          <option value="off">Começar pela letra</option>
          <option value="plain">Título e artista</option>
          <option value="underline">Título sublinhado e artista</option>
        </select></label>
        <p>A capa acrescenta um slide no início. A letra salva permanece igual.</p>
      </div>:common.includes(tab)||tab==='Seção'?
        <StyleFields {...{o,edit}} theme={base} margin={s.projection.margin} page={tab}/>:
        <BibleFields {...{o,edit,s,editions}} change={patch=>{select(0);change(patch)}} page={tab} uppercase={base.uppercase}/>}
    </div>
    <div className="setup-preview">
      <div className="format-preview-title"><strong>Prévia · {bible?'Bíblia':'Letras'}</strong>
        <button title="Mostrar margens apenas na prévia" aria-pressed={guides} onClick={()=>toggle(!guides)}><Scan/>Margens</button>
      </div>
      <div className="setup-frame">
        <Screen text={slide.text} black={false} theme={preview}/>
        {guides&&<div className="safe-area" style={{inset:preview.margin+'%'}}/>}
      </div>
      {slides.length>1&&<div className="preview-switch">{slides.map((part,i)=>
        <button key={i} aria-pressed={i===current} onClick={()=>select(i)}>
          {bible?'Parte '+(i+1):part.cover?'Capa':slides.length===2?'Letra':part.label}</button>)}</div>}
      {!bible&&custom&&<textarea aria-label="Texto de exemplo" value={exampleText}
        onChange={e=>{select(Number(s.cover!=='off'));write(e.target.value)}} rows={3} maxLength={800}/>}
      <div className="format-foot">
        {!bible&&<button onClick={()=>customize(!custom)}>{custom?'Ocultar exemplo':'Editar exemplo'}</button>}
        <button title="Restaurar as opções desta página"
          onClick={()=>{
            change(bible?{bible:undefined,reference:defaults.reference,limit:defaults.limit}:
              {music:undefined,cover:defaults.cover,wrap:defaults.wrap,letterCase:defaults.letterCase})
            write(sample.lyrics);select(0)
          }}><RotateCcw/>Restaurar {bible?'Bíblia':'letras'}</button>
      </div>
    </div>
  </div>
}
