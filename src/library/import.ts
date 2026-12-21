import {unzipSync} from 'fflate'
import type {Draft} from './songs'

function textFile(bytes:Uint8Array){
  const encoding=bytes[0]===0xff&&bytes[1]===0xfe?'utf-16le':
    bytes[0]===0xfe&&bytes[1]===0xff?'utf-16be':'utf-8'
  let text:string
  try{text=new TextDecoder(encoding,{fatal:true}).decode(bytes)}
  catch{text=new TextDecoder('windows-1252').decode(bytes)}
  if(text.includes('\0')) throw Error('Arquivo de texto inválido.')
  return text.trim().replace(/\r\n?/g,'\n').replace(/\n(?:[^\S\n]*\n)+/g,'\n\n')
}

function elements(root:Document|Element,tag:string){
  return Array.from(root.getElementsByTagNameNS('*',tag))
}

function slideText(slide:Document){
  const tree=elements(slide,'spTree')[0]
  if(!tree) return ''
  return elements(tree,'p').map(paragraph=>
    Array.from(paragraph.getElementsByTagNameNS('*','*')).map(node=>
      node.localName==='t'?node.textContent:node.localName==='br'?'\n':''
    ).join('')
  ).join('\n').split('\n').map(line=>line.trim()).filter(Boolean).join('\n')
}

function presentation(bytes:Uint8Array){
  let total=0
  const files=unzipSync(bytes,{filter:entry=>{
    if(!/^ppt\/(?:presentation\.xml|_rels\/presentation\.xml\.rels|slides\/[^/]+\.xml)$/.test(entry.name)) return false
    total+=entry.originalSize
    if(total>16*1024*1024) throw Error()
    return true
  }})
  function xml(name:string){
    if(!files[name]) throw Error()
    const text=new TextDecoder().decode(files[name])
    if(/<!DOCTYPE/i.test(text)) throw Error()
    const doc=new DOMParser().parseFromString(text,'application/xml')
    if(elements(doc,'parsererror').length) throw Error()
    return doc
  }
  const paths=new Map<string,string>()
  for(const rel of elements(xml('ppt/_rels/presentation.xml.rels'),'Relationship')){
    const target=rel.getAttribute('Target')
    const id=rel.getAttribute('Id')
    if(id&&target&&rel.getAttribute('Type')?.endsWith('/slide')&&rel.getAttribute('TargetMode')!=='External'){
      paths.set(id,target.startsWith('/')?target.slice(1):'ppt/'+target)
    }
  }
  const order=elements(xml('ppt/presentation.xml'),'sldIdLst')[0]
  if(!order) throw Error()
  return elements(order,'sldId').map(slide=>{
    const id=Array.from(slide.attributes).find(attr=>attr.localName==='id'&&attr.namespaceURI)?.value
    const path=id&&paths.get(id)
    if(!path) throw Error()
    return slideText(xml(path))
  }).filter(Boolean).join('\n\n')
}

export async function importSong(file:File):Promise<Draft>{
  const ext=file.name.split('.').pop()?.toLowerCase()
  if(ext!=='txt'&&ext!=='pptx') throw Error('Selecione um arquivo TXT ou PPTX.')
  const limit=ext==='txt'?2:64
  if(file.size>limit*1024*1024) throw Error('Escolha um arquivo de até '+limit+' MB.')
  const bytes=new Uint8Array(await file.arrayBuffer())
  let lyrics:string
  if(ext==='txt') lyrics=textFile(bytes)
  else{
    try{lyrics=presentation(bytes)}
    catch{throw Error('Não foi possível ler o PPTX. Confira se está íntegro e sem senha.')}
  }
  if(!lyrics) throw Error('Nenhum texto encontrado no arquivo.')
  return {id:null,title:file.name.replace(/\.[^.]+$/,'').trim(),artist:'',notes:'',lyrics}
}
