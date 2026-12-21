import {check,type Contents,type Progress} from './model'
import {verify} from './verify'

const magic='JesusLyrics.Backup.1\n'
const header=magic.length+4+32
const chunk=4*1024*1024
const limit=512*1024*1024
const encode=new TextEncoder()
const decode=new TextDecoder('utf-8',{fatal:true})

async function digest(bytes:ArrayBuffer){
  return new Uint8Array(await crypto.subtle.digest('SHA-256',bytes))
}
export async function hashes(file:Blob,progress:Progress,label:string){
  const parts:string[]=[]
  for(let i=0;i<file.size;i+=chunk){
    const end=Math.min(file.size,i+chunk)
    progress(label+' · '+Math.round(end/file.size*100)+'%')
    const result=await digest(await file.slice(i,end).arrayBuffer())
    parts.push(Array.from(result,b=>b.toString(16).padStart(2,'0')).join(''))
  }
  return parts
}

// Cabeçalho, índice em UTF-8 e arquivos locais na ordem do índice.
// O navegador concatena os Blobs sem converter vídeos inteiros para texto.
export async function pack(data:Contents,files:File[]){
  verify(data)
  const bytes=encode.encode(JSON.stringify(data))
  if(bytes.length>limit) throw Error('O índice de dados ultrapassa 512 MB.')
  const size=new ArrayBuffer(4)
  new DataView(size).setUint32(0,bytes.length)
  return new Blob([encode.encode(magic),size,await digest(bytes.buffer),bytes,...files],
    {type:'application/octet-stream'})
}
export async function unpack(file:File,progress:Progress){
  progress('Conferindo o índice do backup…')
  check(file.size>=header)
  const head=await file.slice(0,header).arrayBuffer()
  check(decode.decode(head.slice(0,magic.length))===magic)
  const length=new DataView(head).getUint32(magic.length)
  check(length>0&&length<=limit&&file.size>=header+length)
  const bytes=await file.slice(header,header+length).arrayBuffer()
  const sum=await digest(bytes)
  check(new Uint8Array(head,header-32).every((v,i)=>v===sum[i]))
  const data:Contents=JSON.parse(decode.decode(bytes))
  verify(data)
  let offset=header+length
  const files:File[]=[]
  for(const [i,entry] of data.media.entries()){
    const end=offset+entry.size
    check(end<=file.size)
    const slice=file.slice(offset,end)
    const sums=await hashes(slice,progress,'Verificando arquivo '+(i+1)+' de '+data.media.length)
    check(sums.length===entry.hashes.length&&sums.every((sum,index)=>sum===entry.hashes[index]))
    files.push(new File([slice],entry.name,{type:entry.type}))
    offset=end
  }
  check(offset===file.size)
  return {data,files}
}
export type Checked=Awaited<ReturnType<typeof unpack>>
