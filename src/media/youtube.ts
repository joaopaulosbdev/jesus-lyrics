import type {Driver} from './player'

const origin='https://www.youtube.com'

export function youtubeEmbed(id:string,params:string,filter:boolean){
  return origin+'/embed/'+id+'?'+params+(filter?'#jl-filter':'')
}

export function attachYouTube(host:HTMLElement,id:string,ready:()=>void,
  tick:(time:number,duration:number,playing:boolean,ended:boolean)=>void,
  fail:(error:string)=>void,filterAds=false):Driver{
  const frame=document.createElement('iframe')
  frame.title='YouTube'
  frame.allow='autoplay; encrypted-media; fullscreen'
  frame.referrerPolicy='strict-origin-when-cross-origin'
  const params=new URLSearchParams({enablejsapi:'1',playsinline:'1',controls:'0',rel:'0',disablekb:'1'})
  if(/^https?:$/.test(location.protocol)) params.set('origin',location.origin)
  frame.src=youtubeEmbed(id,params.toString(),filterAds)
  let state=-1,time=0,duration=0,started=false

  // Keep the remote player in its own origin, outside the desktop IPC context.
  function send(event:string,func?:string,args:unknown[]=[]){
    frame.contentWindow?.postMessage(JSON.stringify({event,func,args,id:1,channel:'widget'}),origin)
  }
  const command=(func:string,...args:unknown[])=>send('command',func,args)
  const handshake=setInterval(()=>send('listening'),250)
  function receive(event:MessageEvent){
    if(event.origin!==origin||event.source!==frame.contentWindow||typeof event.data!=='string') return
    let data
    try{data=JSON.parse(event.data)}catch{return}
    if(!data) return
    const info=data.info
    switch(data.event){
      case 'onReady':
        if(started) return
        started=true
        clearInterval(handshake)
        for(const name of ['onError','onStateChange','onAutoplayBlocked']) command('addEventListener',name)
        ready()
        return
      case 'onError':
        fail('YouTube ('+info+'). Verifique a disponibilidade do vídeo e a permissão de incorporação.')
        return
      case 'onAutoplayBlocked':
        fail('Reprodução bloqueada pelo YouTube. Interaja com a projeção e tente novamente.')
        return
      case 'onStateChange':state=info;break
      case 'initialDelivery':
      case 'infoDelivery':
        if(Number.isFinite(info?.playerState)) state=info.playerState
        if(Number.isFinite(info?.currentTime)) time=info.currentTime
        if(Number.isFinite(info?.duration)) duration=info.duration
        break
      default:return
    }
    if(started) tick(time,duration,state===1,state===0)
  }
  window.addEventListener('message',receive)
  host.append(frame)
  return {
    play:()=>command('playVideo'),pause:()=>command('pauseVideo'),
    mute:value=>command(value?'mute':'unMute'),
    volume:n=>command('setVolume',n),time:()=>time,
    seek:n=>{time=n;command('seekTo',n,true)},
    dispose:()=>{
      clearInterval(handshake)
      window.removeEventListener('message',receive)
      frame.remove()
    }
  }
}
