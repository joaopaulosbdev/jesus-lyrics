import {atQuit} from '../../transfer/closing'
import {Floating} from '../../control/windows/Floating'
import {useEffect,useState} from 'react'
import {BookOpen,Check,ChevronLeft,ChevronRight,Monitor,Music2,Palette} from 'lucide-react'
import {monitors} from '../sync'
import {storeFile,type Theme} from '../../themes/theme'
import {defaults,saveSettings,type Settings} from './preferences'
import {Customize} from './Customize'
import type {Editions} from '../../bible/editions'
import {Appearance} from './Pages'
import {Screens} from './Screens'
import type {Monitor as Device} from './monitors'
import './settings.css'

type Props={biblePage:boolean,themes:Theme[],editions:Editions['editions'],initial:boolean,clockPage:boolean,value:Settings,theme:Theme,eventImage?:string,close:()=>void,apply:(s:Settings)=>void}
const pages=[['Músicas',Music2],['Bíblia',BookOpen],['Aparência',Palette],['Telas',Monitor]] as const

export function SettingsDialog({biblePage,themes,editions,initial,clockPage,value,theme,eventImage,close,apply}:Props){
  const [step,go]=useState(clockPage?2:biblePage?1:0)
  const [s,set]=useState(value)
  const [screens,list]=useState<Device[]>([])
  const [file,pick]=useState<File>()
  const [error,fail]=useState('')
  const [busy,wait]=useState(false)
  const change=(patch:Partial<Settings>)=>{fail('');set({...s,...patch})}
  const props={s,change,theme}
  const refresh=()=>{fail('');monitors().then(list).catch(()=>fail('Não foi possível detectar as telas.'))}
  useEffect(()=>{refresh()},[])
  const last=step===pages.length-1
  const conflict=s.projection.monitor===s.stage.monitor&&!['auto','window'].includes(s.stage.monitor)
  const invalid=[s.projection,s.stage].some(r=>!Number.isInteger(r.margin)||r.margin<0||r.margin>15)
  const missing=s.wallpaper==='image'&&!s.image&&!file
  const warning=conflict?'Escolha telas diferentes para público e palco.':invalid?
    'Use margens inteiras entre 0 e 15%.':missing?'Selecione uma imagem em Aparência.':''
  async function store(next:Settings){
    if(next.wallpaper==='image'&&file){
      if(!file.type.startsWith('image/')) throw Error('Escolha um arquivo de imagem.')
      next={...next,image:await storeFile(file)}
    }
    await saveSettings(next)
    return next
  }
  useEffect(()=>atQuit(async()=>{
    if(busy) throw Error('Salvamento em andamento.')
    if(s===value&&!file) return
    if(warning) throw Error(warning)
    await store(s)
  }))
  async function commit(next:Settings){
    wait(true);fail('')
    try{
      apply(await store(next))
    }catch(e){
      fail(e instanceof Error?e.message:'Não foi possível salvar as configurações.')
      wait(false)
    }
  }
  return <Floating title={initial?'Configuração inicial':'Configurações de projeção'} kind="projection-setup"
    width={980} height={740} initial={initial} busy={busy} close={close} accent={s.accent}>
    <div className="setup-head">
      <p>{initial?'Prepare o Jesus Lyrics para a primeira apresentação.':'Salve para aplicar agora. Ao sair do programa, os ajustes desta janela são salvos. Esc descarta o rascunho.'}</p>
    </div>
    <div className="setup-steps">
      {pages.map(([title,Icon],i)=><button key={title} disabled={busy} aria-pressed={i===step}
        onClick={()=>go(i)}><Icon/>{title}</button>)}
    </div>
    <fieldset className="setup-content" disabled={busy}>
      {step<2?<Customize key={step} {...props} bible={step===1} themes={themes} editions={editions}/>:
        step===2?<Appearance {...props} eventImage={eventImage} file={file} pick={f=>{fail('');pick(f)}}/>:
        <Screens {...props} screens={screens} refresh={refresh}/>}
    </fieldset>
    {(error||warning)&&<p className="setup-error" role="alert">{error||warning}</p>}
    <div className="setup-actions">
      <button disabled={busy} onClick={()=>initial?commit(defaults):close()}>{initial?'Usar padrões':'Cancelar'}</button>
      {initial&&<small>Etapa {step+1} de {pages.length}</small>}
      {initial&&step>0&&<button disabled={busy} onClick={()=>go(step-1)}><ChevronLeft/>Voltar</button>}
      {initial&&!last?<button className="primary" disabled={busy||step===2&&missing}
        onClick={()=>go(step+1)}>Avançar<ChevronRight/></button>:
        <button className="primary" disabled={busy||!!warning} onClick={()=>commit(s)}>
          <Check/>{busy?'Salvando…':initial?'Concluir':'Salvar configurações'}</button>}
    </div>
  </Floating>
}
