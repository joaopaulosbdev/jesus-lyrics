// Adaptado de SaileshPusarla/YouTube-ad-skipper 1.3.0 (MIT).
// A licença acompanha o script na inicialização do Tauri.
;(() => {
  'use strict'
  if(window===window.top){
    if(['tauri.localhost','localhost'].includes(location.hostname))
      window.__JL_YOUTUBE_FILTER__=true
    return
  }
  if(window.parent!==window.top||location.origin!=='https://www.youtube.com'||
    !/^\/embed\/[\w-]{11}$/.test(location.pathname)||location.hash!=='#jl-filter') return

  // Remover apenas a programação publicitária do player incorporado.
  function clean(value){
    if(!value||typeof value!=='object') return value
    for(const target of [value,value.playerResponse,value.args?.raw_player_response]){
      if(!target||typeof target!=='object') continue
      for(const field of ['adPlacements','adSlots','playerAds']){
        if(Object.hasOwn(target,field)) Reflect.deleteProperty(target,field)
      }
    }
    return value
  }
  const parse=JSON.parse
  JSON.parse=function(...args){
    const value=parse.apply(this,args)
    return typeof args[0]==='string'&&/"(adPlacements|adSlots|playerAds)"/.test(args[0])?clean(value):value
  }
  const json=Response.prototype.json
  Response.prototype.json=function(...args){
    const result=json.apply(this,args)
    return this.url.startsWith('https://www.youtube.com/youtubei/v1/player')?result.then(clean):result
  }
  let initial=clean(window.ytInitialPlayerResponse)
  Object.defineProperty(window,'ytInitialPlayerResponse',{
    configurable:true,enumerable:true,get:()=>initial,set:value=>{initial=clean(value)}
  })

  // Uma caixa de anúncio vazia também existe durante vídeos normais.
  // Somente o indicador ativo no próprio player permite silenciar ou pular.
  const selector='#movie_player,.html5-video-player'
  const skip='.ytp-skip-ad-button,.ytp-ad-skip-button,.ytp-ad-skip-button-modern,.ytp-ad-skip-button-slot button'
  let hidden,opacity,priority,lastButton
  const muted=new Set()
  function restore(){
    if(hidden) hidden.style.setProperty('opacity',opacity,priority)
    hidden=lastButton=undefined
    for(const video of muted) video.muted=false
    muted.clear()
  }
  function inspect(){
    const player=document.querySelector(selector)
    if(hidden&&hidden!==player) restore()
    if(!player) return
    for(const overlay of player.querySelectorAll('.ytp-ad-overlay-container,.ytp-ad-text-overlay,.ytp-ad-image-overlay'))
      overlay.style.setProperty('display','none','important')
    if(!player.classList.contains('ad-showing')){
      if(hidden) restore()
      return
    }
    if(!hidden){
      hidden=player
      opacity=player.style.getPropertyValue('opacity')
      priority=player.style.getPropertyPriority('opacity')
      player.style.setProperty('opacity','0','important')
    }
    for(const video of player.querySelectorAll('video')){
      if(!video.muted){muted.add(video);video.muted=true}
    }
    for(const button of player.querySelectorAll(skip)){
      if(button.disabled||button.getAttribute('aria-disabled')==='true'||!button.getClientRects().length) continue
      if(button!==lastButton){lastButton=button;button.click()}
      break
    }
  }
  const observer=new MutationObserver(inspect)
  observer.observe(document,{subtree:true,childList:true,attributes:true,attributeFilter:['class','disabled','aria-disabled']})
  document.addEventListener('play',inspect,true)
  document.addEventListener('volumechange',inspect,true)
  const poll=setInterval(inspect,250)
  window.addEventListener('pagehide',()=>{
    observer.disconnect()
    clearInterval(poll)
    document.removeEventListener('play',inspect,true)
    document.removeEventListener('volumechange',inspect,true)
    restore()
  },{once:true})
})()
