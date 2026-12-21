import {build} from 'esbuild'
import {copyFileSync,cpSync,mkdirSync} from 'node:fs'

const dir='src-tauri/network-runtime'
mkdirSync(dir,{recursive:true})
await build({entryPoints:['network/desktop.ts'],bundle:true,platform:'node',format:'cjs',
  outfile:dir+'/server.cjs',minify:true,external:['bufferutil','utf-8-validate']})
cpSync('network/public',dir+'/public',{recursive:true})
copyFileSync(process.execPath,dir+(process.platform==='win32'?'/node.exe':'/node'))
