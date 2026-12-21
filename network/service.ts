import type {WebSocket} from 'ws'
import {Access,token} from './auth'
import {endpoint,lan,local} from './web'

type PublicState={text:string,black:boolean,clear:boolean,live:boolean,index:number,total:number}
const controls=['next','previous','black','clear','play','pause','stop','nextItem','previousItem']
const send=(ws:WebSocket|undefined,data:unknown)=>{
  if(ws?.readyState===1) ws.send(JSON.stringify(data))
}
function decode(raw:unknown){
  try{return JSON.parse(String(raw))??{}}catch{return {}}
}

export async function start(root:string){
  const secret=token()
  const observers=new Set<WebSocket>()
  const phones=new Map<WebSocket,{id:string,key:string}>()
  let operator:WebSocket|undefined
  let remote:Awaited<ReturnType<typeof endpoint>>|undefined
  let access:Access|undefined
  let state:PublicState={text:'',black:true,clear:false,live:false,index:0,total:0}
  let closed=false
  const overlay=()=>({text:state.black||state.clear||state.live?'':state.text})
  function count(){send(operator,{count:[...phones.values()].filter(p=>p.key).length})}
  function revoke(){
    access?.revoke()
    for(const [ws,client] of phones){
      if(!client.key) continue
      client.key=''
      send(ws,{revoked:true})
    }
    count()
  }
  function phone(ws:WebSocket,ip:string){
    const client={id:token(),key:''}
    phones.set(ws,client)
    ws.on('close',()=>{phones.delete(ws);count()})
    let since=0,actions=0
    ws.on('message',raw=>{
      if(!access) return
      const msg=decode(raw)
      if(msg.action==='login'){
        try{
          client.key=access.login(ip,msg)
          send(ws,{session:client.key,state})
          count()
          send(operator,{paired:!!msg.ticket})
        }catch(e){send(ws,{error:(e as Error).message})}
        return
      }
      if(!access.valid(client.key)){send(ws,{revoked:true});return}
      if(msg.action==='logout'){
        access.logout(client.key)
        client.key=''
        send(ws,{revoked:true});count();return
      }
      if(Date.now()-since>=1000){since=Date.now();actions=0}
      if(++actions>20) return
      const {action,value}=msg
      if(controls.includes(action)) send(operator,{action})
      if(action==='search'&&typeof value==='string'&&value.trim()&&value.length<=100)
        send(operator,{action,value,id:client.id})
      if(['song','verse','volume'].includes(action)&&Number.isSafeInteger(value)&&value>=0)
        send(operator,{action,value})
    })
  }
  const obs=await endpoint(root,'obs',local,17361,(ws,req)=>{
    if(req.url!=='/operator'){
      observers.add(ws)
      send(ws,overlay())
      ws.on('close',()=>observers.delete(ws))
      return
    }
    const deadline=setTimeout(()=>ws.terminate(),5000)
    ws.once('message',async raw=>{
      clearTimeout(deadline)
      const data=decode(raw)
      if(operator||data.secret!==secret){ws.terminate();return}
      operator=ws
      ws.on('close',shutdown)
      try{
        if(data.ip!=='off'){
          const ip=data.ip==='auto'?lan()[0]:data.ip
          if(ip!==local&&!lan().includes(ip)) throw Error('Escolha uma interface de rede privada disponível.')
          access=new Access(data.password)
          remote=await endpoint(root,'remote',ip,17362,(socket,request)=>phone(socket,request.socket.remoteAddress!))
          if(closed){remote.close();return}
        }
        ws.on('message',message=>{
          const msg=decode(message)
          if(msg.action==='stopServer') return shutdown()
          if(msg.action==='revoke') revoke()
          if(access&&['revoke','pair'].includes(msg.action)) send(ws,access.pair())
          if(msg.results){
            for(const [peer,c] of phones) if(c.id===msg.id&&access?.valid(c.key)) send(peer,{results:msg.results})
          }
          if(msg.state){
            const {text,black,clear,live,index,total}=msg.state
            state={text,black,clear,live,index,total}
            for(const peer of observers) send(peer,overlay())
            for(const [peer,c] of phones) if(access?.valid(c.key)) send(peer,{state})
          }
        })
        send(ws,{obs:obs.url+'/obs',url:remote?remote.url+'/':'',...access?.pair()})
      }catch(e){
        send(ws,{error:(e as Error).message})
        ws.close()
      }
    })
  })
  const timer=setInterval(()=>{
    if(!operator) return shutdown()
    for(const [peer,c] of phones) if(c.key&&!access?.valid(c.key)){
      c.key='';send(peer,{revoked:true});count()
    }
  },15000)
  function shutdown(){
    if(closed) return
    closed=true
    clearInterval(timer)
    remote?.close()
    obs.close()
  }
  return {url:obs.url.replace('http:','ws:')+'/operator',secret,interfaces:lan()}
}
