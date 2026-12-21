import {useEffect,useRef,useState} from 'react'
import {invoke,isTauri} from '@tauri-apps/api/core'
import QRCode from 'qrcode'
import type {RemoteState,Request} from './commands'
import './network.css'

type Props={visible:boolean,state:RemoteState,command:(msg:Request)=>unknown,wrap:(node:React.ReactElement)=>React.ReactElement}
type Details={obs:string,url:string,ticket:string,expires:number,count:number}

async function boot(interfaces:boolean){
  if(isTauri()) return JSON.parse(await invoke<string>('network_boot',{interfaces}))
  const response=await fetch('/__network'+(interfaces?'?interfaces':''),{
    method:'POST',headers:{'X-Operator':'local'}
  })
  if(!response.ok) throw Error(await response.text())
  return response.json()
}

export function Network({visible,state,command,wrap}:Props){
  const [ip,setIp]=useState('127.0.0.1')
  const [addresses,setAddresses]=useState<string[]>([])
  const [password,setPassword]=useState('')
  const [busy,setBusy]=useState(false)
  const [error,setError]=useState('')
  const [details,update]=useState<Details>()
  const [qr,setQr]=useState('')
  const [copied,copy]=useState(false)
  const socket=useRef<WebSocket|null>(null)
  const current=useRef({command,state})
  current.current={command,state}
  const link=details?.ticket?details.url+'#'+details.ticket:''
  const frame=JSON.stringify({state})

  useEffect(()=>{
    if(visible&&!details) boot(true).then(setAddresses).catch(e=>setError(String(e)))
  },[visible,!!details])
  useEffect(()=>{
    const close=()=>socket.current?.close()
    window.addEventListener('pagehide',close)
    return ()=>{close();window.removeEventListener('pagehide',close)}
  },[])
  useEffect(()=>{
    if(details&&socket.current?.readyState===1) socket.current.send(frame)
  },[frame,details?.obs])
  useEffect(()=>{
    setQr('')
    if(!link) return
    let active=true
    QRCode.toDataURL(link,{width:228,margin:3}).then(url=>{if(active) setQr(url)})
    const timer=setTimeout(()=>update(v=>v&&{...v,ticket:''}),Math.max(0,details!.expires-Date.now()))
    return ()=>{active=false;clearTimeout(timer)}
  },[link])

  async function start(){
    setError('');setBusy(true);copy(false)
    try{
      const info=await boot(false)
      if(info.error) throw Error(info.error)
      const ws=new WebSocket(info.url)
      socket.current=ws
      ws.onopen=()=>{
        ws.send(JSON.stringify({secret:info.secret,ip,password:ip==='off'?'':password}))
        setPassword('')
      }
      ws.onmessage=e=>{
        const msg=JSON.parse(e.data)
        if(msg.error) setError(msg.error)
        else if(msg.obs){
          update({...msg,count:0});setBusy(false)
        }else if(msg.action){
          const reply=current.current.command(msg)
          if(reply) ws.send(JSON.stringify(reply))
        }else update(v=>v&&{...v,...msg,...(msg.paired?{ticket:''}:{})})
      }
      ws.onerror=()=>setError('Falha na conexão com o servidor local.')
      ws.onclose=()=>{
        socket.current=null
        setBusy(false)
        update(undefined)
      }
    }catch(e){setBusy(false);setError(String(e))}
  }
  function send(action:string){
    if(socket.current?.readyState===1) socket.current.send(JSON.stringify({action}))
  }
  if(!visible) return null
  return wrap(<section className="panel network">
    <h1>Rede e OBS</h1>
    {!details?<>
      <label>Interface de rede<select value={ip} onChange={e=>setIp(e.target.value)} disabled={busy}>
        <option value="127.0.0.1">Teste local · 127.0.0.1</option>
        {addresses.map(address=><option value={address} key={address}>Rede local · {address}</option>)}
        <option value="off">Somente OBS</option>
      </select></label>
      {ip!=='off'&&<>
        <label>Senha do controle<input type="password" placeholder="Pelo menos 8 caracteres"
          autoComplete="new-password" value={password} onChange={e=>setPassword(e.target.value)} maxLength={128}/></label>
        <small>Para conectar o celular, escolha o IP da rede Wi-Fi compartilhada. Use uma senha exclusiva.
          Em HTTP o tráfego não é criptografado. Use apenas uma rede confiável.</small>
      </>}
      <button className="primary" disabled={busy||(ip!=='off'&&password.trim().length<8)}
        onClick={start}>{busy?'Iniciando…':'Ativar servidor'}</button>
    </>:<>
      <h2>OBS Studio · Fonte de navegador</h2>
      <label>URL do OBS<input readOnly value={details.obs} onFocus={e=>e.target.select()}/></label>
      <div className="actions"><button onClick={async()=>{
        try{await navigator.clipboard.writeText(details.obs);copy(true)}
        catch{setError('Selecione o endereço e copie manualmente.')}
      }}>{copied?'Copiado':'Copiar URL'}</button><small>Fundo transparente · 1920 × 1080</small></div>
      {details.url&&<>
        <h2>Controle remoto · {details.count} conectado(s)</h2>
        <label>Endereço do controle<input value={details.url} readOnly onFocus={e=>e.target.select()}/></label>
        <small>Abra o endereço e digite a senha ou leia o QR Code. O código dá acesso direto por uma única vez e expira em 2 minutos.</small>
        {details.url.startsWith('http://')&&ip!=='127.0.0.1'&&<small>HTTP local · Para instalar a PWA no celular, configure HTTPS.</small>}
        {qr&&link&&<a href={link} target="_blank" rel="noreferrer" aria-label="Parear por QR Code">
          <img src={qr} alt="QR Code de acesso"/></a>}
        <div className="actions">
          <button onClick={()=>send('pair')}>Novo QR Code</button>
          <button onClick={()=>send('revoke')}>Revogar acessos</button>
        </div>
      </>}
      <button onClick={()=>send('stopServer')}>Desativar servidor</button>
    </>}
    {error&&<p role="alert">{error}</p>}
  </section>)
}
