const el=selector=>document.querySelector(selector)
const statusLine=el('#status')
const form=el('#login')
const main=el('main')
let ticket=location.hash.slice(1)
history.replaceState(null,'','/')
let socket,timer
function send(action,value){
  if(socket.readyState===WebSocket.OPEN) socket.send(JSON.stringify({action,value}))
}
function login(values){
  socket.send(JSON.stringify({action:'login',...values}))
}
function reset(){
  main.hidden=true
  el('#logout').hidden=true
  form.hidden=false
  el('#text').textContent=''
  el('#query').value=''
  el('#results').replaceChildren()
  clearTimeout(timer)
}
function show(state){
  main.hidden=false
  form.hidden=true
  el('#logout').hidden=false
  el('#error').textContent=''
  statusLine.textContent='Conectado'
  el('#counter').textContent='Slide '+(state.index+1)+' de '+state.total
  el('#text').textContent=state.black?'Tela preta ativa':state.live?'Mídia em reprodução':
    state.clear?'Texto oculto':state.text
  for(const name of ['black','clear'])
    el('[data-action='+name+']').setAttribute('aria-pressed',String(state[name]))
  for(const button of document.querySelectorAll('.trio button,#volume')) button.disabled=!state.live
}
function results(rows){
  const list=el('#results')
  list.replaceChildren()
  if(!el('#query').value.trim()) return
  if(!rows.length) list.textContent='Nenhum resultado.'
  for(const row of rows){
    const button=document.createElement('button')
    button.textContent=row.label
    button.onclick=()=>{
      send(row.action,row.value)
      list.replaceChildren()
      el('#query').value=''
    }
    list.append(button)
  }
}
function connect(){
  socket=new WebSocket((location.protocol==='https:'?'wss':'ws')+'://'+location.host+'/socket')
  socket.onopen=()=>{
    statusLine.textContent='Servidor disponível'
    statusLine.className='online'
    const session=sessionStorage.getItem('session')
    if(ticket) login({ticket})
    else if(session) login({session})
    ticket=''
  }
  socket.onmessage=e=>{
    const data=JSON.parse(e.data)
    if(data.error||data.revoked){
      reset()
      sessionStorage.removeItem('session')
      statusLine.textContent='Servidor disponível'
      el('#error').textContent=data.error||'Acesso encerrado.'
    }
    if(data.session) sessionStorage.setItem('session',data.session)
    if(data.state) show(data.state)
    if(data.results) results(data.results)
  }
  socket.onclose=()=>{
    reset()
    statusLine.className=''
    statusLine.textContent='Sem conexão. Reconectando…'
    setTimeout(connect,1500)
  }
}
form.onsubmit=e=>{
  e.preventDefault()
  if(socket.readyState!==WebSocket.OPEN) return
  login({password:el('#password').value})
  el('#password').value=''
}
el('#logout').onclick=()=>send('logout')
for(const button of document.querySelectorAll('[data-action]'))
  button.onclick=()=>send(button.dataset.action)
el('#volume').onchange=e=>send('volume',+e.target.value)
el('#query').oninput=e=>{
  clearTimeout(timer)
  const text=e.target.value.trim()
  el('#results').replaceChildren()
  if(text) timer=setTimeout(()=>send('search',text),200)
}
connect()
if('serviceWorker' in navigator) navigator.serviceWorker.register('/sw.js').catch(console.warn)
