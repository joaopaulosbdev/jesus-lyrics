import {useState} from 'react'
import {Screen} from '../projection/Screen'
import {saveCatalog} from '../database/catalog'
import {backgrounds,defaultClock,standard,storeFile,type ClockSettings,type Theme} from './theme'
import {ClockFields} from './ClockFields'

type Props={themes:Theme[],active:Theme,text:string,apply:(theme:Theme)=>void}
export function ThemeEditor({themes,active,text,apply}:Props){
  const [draft,setDraft]=useState(active)
  const [error,setError]=useState('')
  const [busy,setBusy]=useState(false)
  const [saved,setSaved]=useState(false)
  const edit=(changes:Partial<Theme>)=>{setSaved(false);setDraft({...draft,...changes})}
  const media=draft.kind==='image'||draft.kind==='video'
  const clock=draft.clock??defaultClock
  const editClock=(changes:Partial<ClockSettings>)=>edit({clock:{...clock,...changes}})
  async function attach(file:File){
    setBusy(true);setError('')
    try{
      if(!file.type.startsWith(draft.kind+'/')) throw Error('Selecione um arquivo compatível.')
      edit({asset:await storeFile(file)})
    }catch(e){edit({asset:undefined});setError(String(e))}
    finally{setBusy(false)}
  }
  async function save(){
    const theme={...draft,name:draft.name.trim()}
    setBusy(true);setError('')
    try{
      await saveCatalog('theme',theme)
      apply(theme);setDraft(theme);setSaved(true)
    }catch(e){setError(String(e))}
    finally{setBusy(false)}
  }
  function color(key:'first'|'second'|'color',label:string){
    return <label>{label}<input type="color" value={draft[key]} onChange={e=>edit({[key]:e.target.value})}/></label>
  }
  return <section className="panel">
    <h1>Editar tema</h1>
    <div className="pair">
      <label>Temas salvos<select disabled={busy} value={themes.some(t=>t.name===draft.name)?draft.name:''}
        onChange={e=>{setError('');setSaved(false);setDraft(themes.find(t=>t.name===e.target.value)??standard)}}>
        <option value="">Novo tema</option>{themes.map(t=><option key={t.name}>{t.name}</option>)}</select></label>
      <label>Nome do tema<input value={draft.name} onChange={e=>edit({name:e.target.value})}/></label>
    </div>
    <div className="aspect-video rounded-lg overflow-hidden"><Screen text={text||'Prévia do tema'} black={false} theme={draft}/></div>
    <button className="primary w-full" disabled={busy||!draft.name.trim()||(media&&!draft.asset)}
      onClick={save}>Salvar e aplicar</button>
    {saved&&<small>Tema aplicado.</small>}
    {error&&<p role="alert">{error}</p>}
    <div className="pair">
      <label>Tipo de fundo<select value={draft.kind} disabled={busy}
        onChange={e=>{setError('');edit({kind:e.target.value as Theme['kind'],asset:undefined})}}>
        {Object.entries(backgrounds).map(([k,v])=><option key={k} value={k}>{v}</option>)}</select></label>
      {color('color','Cor do texto')}
      {media&&<label>Arquivo de fundo<input type="file" accept={draft.kind+'/*'} disabled={busy}
        onChange={e=>{const f=e.target.files?.[0];if(f) attach(f)}}/></label>}
      {!media&&draft.kind!=='mountains'&&color('first','Cor de fundo')}
      {['gradient','animated'].includes(draft.kind)&&color('second','Segunda cor')}
    </div>
    <fieldset className="grid gap-3 rounded-xl border border-[#373946] p-4">
      <label><input type="checkbox" checked={clock.enabled} onChange={e=>editClock({enabled:e.target.checked})}/>
        Mostrar relógio na projeção</label>
      {clock.enabled&&<ClockFields {...{clock,editClock}}/>}
    </fieldset>
    <div className="pair">
      <label>Fonte<select value={draft.font} onChange={e=>edit({font:e.target.value})}>
        {['Segoe UI','Arial','Georgia','Verdana','Trebuchet MS','serif','monospace'].map(f=><option key={f}>{f}</option>)}
      </select></label>
      <label>Alinhamento<select value={draft.align} onChange={e=>edit({align:e.target.value as Theme['align']})}>
        <option value="left">Esquerda</option><option value="center">Centro</option><option value="right">Direita</option>
      </select></label>
      <label>Tamanho · {draft.size}%<input type="range" min="2" max="10" step=".25"
        value={draft.size} onChange={e=>edit({size:+e.target.value})}/></label>
      <label>Contorno · {draft.stroke}<input type="range" min="0" max="4" step=".5"
        value={draft.stroke} onChange={e=>edit({stroke:+e.target.value})}/></label>
      {(['shadow','uppercase','transition'] as const).map((k,i)=>
        <label key={k}><input type="checkbox" checked={draft[k]} onChange={e=>edit({[k]:e.target.checked})}/>
          {['Sombra','Maiúsculas','Transição suave'][i]}</label>)}
    </div>
  </section>
}
