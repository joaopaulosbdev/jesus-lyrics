import { defineConfig } from 'vite'
import tailwindcss from '@tailwindcss/vite'
import {start} from './network/service'
import {lan} from './network/web'
export default defineConfig({
  server:{watch:{ignored:['**/.build-tools/**','**/src-tauri/target/**']}},
  plugins:[tailwindcss(),{
  name:'local-operator',
  configureServer(server){
    server.middlewares.use('/__network',async(req,res)=>{
      const origin='http://'+req.headers.host
      if(req.method!=='POST'||req.headers.origin!==origin||
        !/^http:\/\/(localhost|127\.0\.0\.1):1420$/.test(origin)||
        !['::1','127.0.0.1','::ffff:127.0.0.1'].includes(req.socket.remoteAddress??'')||
        req.headers['x-operator']!=='local'){
        res.writeHead(403).end()
        return
      }
      res.setHeader('Cache-Control','no-store')
      try{
        const result=req.url?.includes('interfaces')?lan():await start('network/public')
        res.end(JSON.stringify(result))
      }catch{res.writeHead(409).end('Servidor ocupado. Confira a porta 17361.')}
    })
  }
}]})
