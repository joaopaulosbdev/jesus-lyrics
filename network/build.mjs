import {build} from 'esbuild'
import {copyFileSync,cpSync,mkdirSync} from 'node:fs'

const dir='src-tauri/network-runtime'
mkdirSync(dir,{recursive:true})
await build({entryPoints:['network/desktop.ts'],bundle:true,platform:'node',format:'cjs',
  outfile:dir+'/server.cjs',minify:true,external:['bufferutil','utf-8-validate']})
cpSync('network/public',dir+'/public',{recursive:true})
copyFileSync('release/AVISOS.txt',dir+'/AVISOS.txt')
copyFileSync('src/media/YouTube-Ad-Skipper.LICENSE',dir+'/YouTube-Ad-Skipper.LICENSE')
copyFileSync(process.execPath,dir+(process.platform==='win32'?'/node.exe':'/node'))
