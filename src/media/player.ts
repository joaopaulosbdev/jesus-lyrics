import type {Clip,Command,Reply,Report} from './channel'
import {attachYouTube} from './youtube'

export type Driver={
  play:()=>void,pause:()=>void,seek:(n:number)=>void,time:()=>number,
  volume:(n:number)=>void,mute:(muted:boolean)=>void,dispose:()=>void
}

export function startPlayer(clip:Clip,host:HTMLElement,reply:(r:Reply)=>void){
  let closed=false
  let fade=0
  let lastSeek=0
  let ready=false
  let muted=clip.muted??false
  let state:Report={playing:false,time:clip.start,duration:0,volume:clip.volume,loading:true}
  const timeout=window.setTimeout(()=>fail('Tempo de carregamento excedido. Verifique a conexão e o arquivo.'),20000)
  function finish(message:Reply){
    if(closed) return
    closed=true
    reply(message)
  }
  function fail(message:string){finish({status:'error',message})}
  function report(){
    if(!closed) reply({status:'update',report:state})
  }
  function tick(time:number,duration:number,playing:boolean,ended=false){
    if(closed) return
    if(!Number.isFinite(duration)) duration=0
    if(duration>0&&duration<=clip.start) return fail('O início está fora da duração da mídia.')
    state={...state,time,duration,playing,loading:!ready}
    if(ended||(clip.end>0&&time>=clip.end)){
      if(!clip.loop) return finish({status:'stopped'})
      if(Date.now()-lastSeek>400){
        lastSeek=Date.now()
        driver.seek(clip.start)
        driver.play()
      }
    }
    report()
  }
  function begin(){
    if(closed) return
    ready=true
    clearTimeout(timeout)
    driver.volume(clip.volume)
    driver.mute(muted)
    if(clip.start) driver.seek(clip.start)
    driver.play()
  }
  function local(file:File):Driver{
    const video=document.createElement('video')
    const url=URL.createObjectURL(file)
    video.playsInline=true
    video.preload='auto'
    video.onloadedmetadata=begin
    video.onerror=()=>fail('Formato incompatível ou arquivo indisponível.')
    const update=()=>tick(video.currentTime,video.duration,!video.paused,video.ended)
    const timer=setInterval(update,150)
    video.onplay=video.onpause=video.onended=video.onseeked=update
    host.append(video)
    video.src=url
    return {
      play:()=>void video.play().catch(e=>{
        if(e.name!=='AbortError') fail('Reprodução bloqueada. Interaja com a janela de projeção e tente novamente.')
      }),
      pause:()=>video.pause(),
      time:()=>video.currentTime,
      seek:n=>{video.currentTime=n},
      volume:n=>{video.volume=n/100},
      mute:value=>{video.muted=value},
      dispose:()=>{
        clearInterval(timer)
        video.pause()
        video.removeAttribute('src')
        video.load()
        video.remove()
        URL.revokeObjectURL(url)
      }
    }
  }
  const driver='file' in clip.source?local(clip.source.file):
    attachYouTube(host,clip.source.youtube,begin,tick,fail,clip.source.filterAds)
  report()
  function volume(n:number){
    state.volume=n
    driver.volume(n)
    report()
  }
  function command(msg:Command){
    if(closed) return
    if(msg.action==='mute'){
      muted=msg.value
      if(ready) driver.mute(muted)
      return
    }
    if(!ready) return
    clearInterval(fade)
    switch(msg.action){
      case 'toggle':state.playing?driver.pause():driver.play();break
      case 'rewind':
      case 'forward':{
        const target=driver.time()+(msg.action==='forward'?5:-5)
        // Ao avançar em pausa, mantenha o último quadro antes do fim do trecho.
        const end=Math.min(clip.end||Infinity,state.duration||Infinity)
        driver.seek(Math.max(clip.start,Math.min(target,state.playing?end:end-0.05)))
        break
      }
      case 'play':driver.play();break
      case 'pause':driver.pause();break
      case 'seek':driver.seek(Math.max(clip.start,msg.value));break
      case 'volume':volume(msg.value);break
      case 'fade':{
        const initial=state.volume
        let step=0
        fade=window.setInterval(()=>{
          volume(Math.round(initial*(1-++step/20)))
          if(step===20){
            clearInterval(fade)
            finish({status:'stopped'})
          }
        },100)
      }
    }
  }
  return {command,dispose(){
    closed=true
    clearInterval(fade)
    clearTimeout(timeout)
    driver.dispose()
  }}
}
