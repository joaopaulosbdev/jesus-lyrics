import {useEffect,useState,type RefObject} from 'react'
import {FileVideo,Radio,Pause,Play,Square,Volume2,VolumeX} from 'lucide-react'
import {clock,youtubeId,type Report,type Command} from './channel'
import {VideoSearch} from './VideoSearch'
import {useYouTubeFilter} from './youtubeOption'
import {youtubeEmbed} from './youtube'
import './media.css'

function Preview({file,id,filter}:{file?:File,id:string,filter:boolean}){
  const [url,setUrl]=useState('')
  const [show,setShow]=useState(false)
  useEffect(()=>{
    if(!file) return
    const src=URL.createObjectURL(file)
    setUrl(src)
    return ()=>URL.revokeObjectURL(src)
  },[file])
  if(file) return <video muted controls preload="metadata" src={url||undefined}/>
  if(!id) return null
  if(!show) return <button onClick={()=>setShow(true)}>Pré-visualizar YouTube</button>
  return <iframe key={String(filter)} title="Prévia do YouTube" src={youtubeEmbed(id,'rel=0&mute=1',filter)}
    referrerPolicy="strict-origin-when-cross-origin" allow="encrypted-media"/>
}

export type MediaState={
  connected:boolean,file?:File,url:string,start:string,end:string,loop:boolean,
  volume:number,muted:boolean,report?:Report,error:string,title:string
}
type Input=RefObject<HTMLInputElement|null>
type Props=MediaState & {
  active:boolean,picker?:Input,address?:Input,link:(value:string)=>void,pick:(file:File)=>void,
  setStart:(value:string)=>void,setEnd:(value:string)=>void,setLoop:(value:boolean)=>void,
  setVolume:(value:number)=>void,toggleMute:()=>void,send:(msg:Command)=>void,project:()=>void,enqueue:()=>void
}
export function MediaView({connected,file,url,start,end,loop,volume,muted,report,error,title,
  active,picker,address,link,pick,setStart,setEnd,setLoop,setVolume,toggleMute,send,project,enqueue}:Props){
  const filter=useYouTubeFilter()
  const id=youtubeId(url.trim())
  const soundAction=muted?'Ativar som':'Silenciar'
  const valid=Number(start)>=0&&(!end||Number(end)>Number(start))
  const stopAt=Number(end)||Infinity
  const duration=Math.min(stopAt,report?.duration||Infinity)
  const known=Number.isFinite(duration)
  return <section className="media-panel" hidden={!active}>
    <h2><Radio/>Mídia<span className="ml-auto">{connected?'Projeção conectada':'Abra a projeção'}</span></h2>
    {active&&!report&&<>
      <label className="pick"><FileVideo/>{file?.name||'Escolher áudio ou vídeo'}
        <input ref={picker} type="file" accept="audio/*,video/*" onChange={e=>{
          const selected=e.target.files?.[0]
          if(selected){pick(selected)}
          e.target.value=''
        }}/>
      </label>
      <label>Link do YouTube<input ref={address} type="url" placeholder="https://youtu.be/…" value={url}
        onChange={e=>link(e.target.value)}/></label>
      {url&&!id&&<small>Informe um link válido para um vídeo do YouTube.</small>}
      {!file&&filter.option}
      <VideoSearch choose={link}/>
      <div className="grid grid-cols-2 gap-4">
        <label>Início (s)<input type="number" min="0" step="0.1" value={start} placeholder="0"
          onChange={e=>setStart(e.target.value)}/></label>
        <label>Fim (s)<input type="number" min="0" step="0.1" value={end} placeholder="Até o final"
          onChange={e=>setEnd(e.target.value)}/></label>
      </div>
      {!valid&&<small>O fim deve ser posterior ao início e ambos devem ser positivos ou zero.</small>}
      <label className="flex items-center gap-2"><input type="checkbox" checked={loop}
        onChange={e=>setLoop(e.target.checked)}/>Repetir trecho</label>
    </>}
    {report&&<>
      <strong title={title}>{title}</strong>
      <div className="flex justify-between"><span>{report.loading?'Carregando…':report.playing?'Em reprodução':'Pausado'}</span>
        <span>{clock(report.time)} {known&&' / '+clock(duration)+' · −'+clock(duration-report.time)}</span></div>
      <input aria-label="Posição" type="range" min={Number(start)} max={known?duration:report.time}
        step="0.1" disabled={!known||report.loading} value={report.time}
        onInput={e=>send({action:'seek',value:e.currentTarget.valueAsNumber})}/>
      <small>← −5 s · Espaço para {report.playing?'pausar':'retomar'} · +5 s →</small>
    </>}
    <div className="media-volume">
      <button aria-label={soundAction} title={soundAction+' (M)'} aria-pressed={muted}
        aria-keyshortcuts="M" onClick={()=>toggleMute()}>{muted?<VolumeX/>:<Volume2/>}<kbd>M</kbd></button>
      <span>{muted?'Mudo':'Volume'}</span>
      <input aria-label="Volume" type="range" min="0" max="100" value={report?.volume??volume}
        onChange={e=>{
          const value=Number(e.target.value)
          setVolume(value)
          if(report) send({action:'volume',value})
        }}/><span>{report?.volume??volume}%</span>
    </div>
    {report?<div className="flex flex-wrap gap-2">
      <button className="primary" disabled={report.loading} onClick={()=>send({action:report.playing?'pause':'play'})}>
        {report.playing?<><Pause/>Pausar</>:<><Play/>Reproduzir</>}</button>
      <button disabled={!report.playing} onClick={()=>send({action:'fade'})}>Fade · 2 s</button>
      <button onClick={()=>send({action:'stop'})}><Square/>Parar</button>
    </div>:<button className="primary w-full" data-present={active} title="Projetar (Enter)"
      disabled={!connected||!valid||(!file&&!id)} onClick={()=>project()}>
      <Play/>Projetar</button>}
    {!report&&<button disabled={!valid||(!file&&!id)} onClick={()=>enqueue()}>Adicionar à playlist</button>}
    {error&&<p role="alert">{error}</p>}
    {active&&!report&&<Preview key={id||file?.name} file={file} id={id} filter={filter.enabled}/>}
  </section>
}
