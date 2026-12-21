import {useEffect,useState} from 'react'
import {Check} from 'lucide-react'
import {Screen} from '../Screen'
import {idleTheme,type Settings} from './preferences'
import {defaultClock,type Theme} from '../../themes/theme'
import {ClockFields} from '../../themes/ClockFields'

export type Options={s:Settings,change:(patch:Partial<Settings>)=>void,theme:Theme}

type ImageOptions=Options & {eventImage?:string,file?:File,pick:(file:File)=>void}
export function Appearance({s,change,theme,eventImage,file,pick}:ImageOptions){
  const [url,setUrl]=useState('')
  const [showEvent,toggleEvent]=useState(!!eventImage&&!file)
  useEffect(()=>{
    if(!file) return
    const src=URL.createObjectURL(file)
    setUrl(src)
    return ()=>URL.revokeObjectURL(src)
  },[file])
  const custom=s.wallpaper==='image'
  const event=showEvent?eventImage:undefined
  const clock=s.wallpaperClock??theme.clock??defaultClock
  const mode=!s.wallpaperClock?'auto':clock.enabled?'on':'off'
  const preview=idleTheme(theme,url?{...s,image:url}:s,event)
  return <>
    <div className="setup-fields">
      <h2>Painel e papel de parede</h2>
      <div className="preview-switch">
        {([['violet','Roxo'],['blue','Azul'],['green','Verde']] as const).map(([key,label])=>
          <button key={key} aria-pressed={s.accent===key} onClick={()=>change({accent:key})}>
            <i data-accent={key}>{s.accent===key&&<Check/>}</i>{label}
          </button>)}
      </div>
      <label>Fundo em espera<select value={s.wallpaper}
        onChange={e=>{toggleEvent(false);change({wallpaper:e.target.value as Settings['wallpaper']})}}>
        <option value="theme">Fundo do tema</option><option value="black">Preto</option>
        <option value="image">Imagem personalizada</option>
      </select></label>
      {custom&&<>
        <label>Imagem de fundo<input type="file" accept="image/*"
          onChange={e=>{const f=e.target.files?.[0];if(f){toggleEvent(false);pick(f)}}}/></label>
        <label>Ajuste da imagem<select value={s.fit} onChange={e=>{toggleEvent(false);change({fit:e.target.value as Settings['fit']})}}>
          <option value="cover">Preencher</option><option value="contain">Ajustar</option>
          <option value="fill">Esticar</option>
        </select></label>
      </>}
      <label>Relógio no papel de parede<select value={mode} onChange={e=>change({
        wallpaperClock:e.target.value==='auto'?undefined:{...clock,enabled:e.target.value==='on'}
      })}>
        <option value="auto">Automático</option><option value="on">Mostrar</option><option value="off">Ocultar</option>
      </select></label>
    </div>
    <div className="setup-preview wallpaper-preview">
      {eventImage&&<div className="preview-switch">
        <button aria-pressed={!!event} onClick={()=>toggleEvent(true)}>Evento atual</button>
        <button aria-pressed={!event} onClick={()=>toggleEvent(false)}>Fundo de espera</button>
      </div>}
      <div className="setup-frame">{!event&&custom&&!s.image&&!url?<p>Escolha uma imagem para visualizar</p>:
        <Screen text="" black={false} theme={preview} previewImage={!event&&custom?url:undefined}/>}</div>
      {mode!=='off'?<ClockFields wallpaper clock={clock}
        editClock={patch=>change({wallpaperClock:{...clock,...patch,enabled:true}})}/>:
        <p>Escolha Mostrar para ajustar posição, fonte e tamanho do relógio.</p>}
      {mode==='auto'&&<p>Ao ajustar o relógio, você ativa a opção Mostrar.</p>}
    </div>
  </>
}
