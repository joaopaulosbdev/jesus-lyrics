import {createServer,type IncomingMessage,type ServerResponse} from 'node:http'
import {createServer as secure} from 'node:https'
import {readFileSync} from 'node:fs'
import {networkInterfaces} from 'node:os'
import {WebSocketServer,type WebSocket} from 'ws'

export const local='127.0.0.1'
const types:Record<string,string>={'html':'text/html','css':'text/css','js':'text/javascript',
  webmanifest:'application/manifest+json',png:'image/png'}
const files=['remote.html','app.js','app.css','sw.js','manifest.webmanifest','192x192.png','512x512.png']

export function lan(){
  return Object.values(networkInterfaces()).flat().flatMap(n=>
    n&&n.family==='IPv4'&&!n.internal&&/^(10\.|192\.168\.|172\.(1[6-9]|2\d|3[01])\.)/.test(n.address)?
      [n.address]:[])
}

export async function endpoint(root:string,role:'obs'|'remote',ip:string,port:number,
  connect:(ws:WebSocket,req:IncomingMessage)=>void){
  const {JL_TLS_CERT,JL_TLS_KEY}=process.env
  const tls=role==='remote'&&(JL_TLS_CERT||JL_TLS_KEY)
  const server=tls?secure({cert:readFileSync(JL_TLS_CERT!),key:readFileSync(JL_TLS_KEY!)}):createServer()
  const sockets=new WebSocketServer({noServer:true,maxPayload:role==='obs'?262144:2048})
  let address=''
  const host=(req:IncomingMessage)=>req.headers.host===address
  server.on('request',(req:IncomingMessage,res:ServerResponse)=>{
    const path=req.url?.slice(1)??''
    const file=role==='obs'?(path==='obs'?'obs.html':['obs.js','obs.css'].includes(path)?path:''):
      (!path?'remote.html':files.includes(path)?path:'')
    if(!host(req)||!file||req.method!=='GET'){res.writeHead(404).end();return}
    try{
      const data=readFileSync(root+'/'+file)
      res.writeHead(200,{
        'Content-Type':types[file.split('.').pop()!]+'; charset=utf-8',
        'Cache-Control':'no-store','X-Content-Type-Options':'nosniff','Referrer-Policy':'no-referrer',
        'Content-Security-Policy':"default-src 'self'; connect-src 'self' "+
          (tls?'wss://':'ws://')+address+"; frame-ancestors 'none'; object-src 'none'; base-uri 'none'"
      }).end(data)
    }catch{res.writeHead(404).end()}
  })
  server.on('upgrade',(req,socket,head)=>{
    const admin=role==='obs'&&req.url==='/operator'
    const origin=(tls?'https://':'http://')+address
    if(!host(req)||(!admin&&(req.url!=='/socket'||req.headers.origin!==origin))||
      sockets.clients.size>=64){socket.destroy();return}
    sockets.handleUpgrade(req,socket,head,ws=>{
      ws.on('error',()=>ws.terminate())
      connect(ws,req)
    })
  })
  await new Promise<void>((resolve,reject)=>{
    server.once('error',reject)
    server.listen(port,ip,()=>resolve())
  })
  const bound=server.address()
  if(!bound||typeof bound==='string') throw Error('Endereço indisponível.')
  address=ip+':'+bound.port
  return {
    url:(tls?'https://':'http://')+address,
    close(){
      for(const socket of sockets.clients) socket.terminate()
      sockets.close()
      server.close()
      server.closeAllConnections()
    }
  }
}
