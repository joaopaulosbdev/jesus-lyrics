import {FileVideo,Pause,Play,Youtube,Volume2,VolumeX} from 'lucide-react'
import {clock,type Report} from './channel'

type Props={title:string,report?:Report,muted:boolean,local:()=>void,youtube:()=>void,
  toggle:()=>void,mute:()=>void,open:()=>void}

export function MediaDock({title,report,muted,local,youtube,toggle,mute,open}:Props){
  return <div className="media-dock">
    {report?<>
      <button className="now" onClick={open} title={title}>
        <strong className="truncate">{title}</strong>
      </button>
      <div className="mini-controls">
        <button aria-label={report.playing?'Pausar mídia':'Retomar mídia'} disabled={report.loading} onClick={toggle}>
          {report.playing?<Pause/>:<Play/>}
        </button>
        <small>{clock(report.time)} / {clock(report.duration)}</small>
        <button aria-label={muted?'Ativar áudio da mídia':'Silenciar mídia'} onClick={mute}>
          {muted?<VolumeX/>:<Volume2/>}
        </button>
      </div>
    </>:<>
      <button onClick={local}><FileVideo/>Arquivo local</button>
      <button onClick={youtube}><Youtube/>YouTube</button>
    </>}
  </div>
}
