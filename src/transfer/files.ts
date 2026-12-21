import {strToU8,unzipSync,zipSync,type Zippable} from 'fflate'

export function download(name:string,files:Zippable|string){
  const zip=typeof files!=='string'
  const bytes=typeof files==='string'?strToU8(files):zipSync(files,{level:1})
  const blob=new Blob([new Uint8Array(bytes)],{type:zip?'application/zip':'application/json'})
  downloadFile(blob,'jesus-lyrics-'+name+'-'+new Date().toISOString().slice(0,10)+(zip?'.zip':'.json'))
}

export function downloadFile(blob:Blob,filename:string){
  const link=document.createElement('a')
  link.href=URL.createObjectURL(blob)
  link.download=filename
  link.click()
  setTimeout(()=>URL.revokeObjectURL(link.href),30000)
}

export async function archive(file:File,allowed:RegExp,mb:number){
  const max=mb*1024*1024
  if(file.size>max) throw Error('O ZIP excede '+mb+' MB.')
  let total=0,count=0
  const bytes=new Uint8Array(await file.arrayBuffer())
  return unzipSync(bytes,{filter:entry=>{
    if(!allowed.test(entry.name)||entry.name.includes('..')) return false
    total+=entry.originalSize
    if(total>max||++count>20000) throw Error('O conteúdo do ZIP excede o limite de leitura.')
    return true
  }})
}
export function message(e:unknown){
  return e instanceof Error?e.message:String(e)
}
