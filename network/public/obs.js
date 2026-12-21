const caption=document.querySelector('main')
function fit(){
  caption.style.fontSize=''
  let size=parseFloat(getComputedStyle(caption).fontSize)
  while(size>8&&caption.offsetHeight>innerHeight*.85){
    size*=.9
    caption.style.fontSize=size+'px'
  }
}
function connect(){
  const socket=new WebSocket('ws://'+location.host+'/socket')
  socket.onmessage=e=>{
    caption.textContent=JSON.parse(e.data).text
    fit()
  }
  socket.onclose=()=>{
    caption.textContent=''
    setTimeout(connect,1500)
  }
}
window.addEventListener('resize',fit)
connect()
