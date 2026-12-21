import type {TextStyle} from '../projection/settings/format'
import {get,set} from 'idb-keyval'
import {invoke} from '@tauri-apps/api/core'

export const backgrounds={mountains:'Montanhas',solid:'Cor sólida',gradient:'Gradiente',
  animated:'Gradiente animado',image:'Imagem',video:'Vídeo em loop'}

export const clockPositions={
  'top-left':'Superior esquerda','top-center':'Superior central','top-right':'Superior direita',
  'middle-left':'Centro à esquerda','middle-center':'Centro','middle-right':'Centro à direita',
  'bottom-left':'Inferior esquerda','bottom-center':'Inferior central','bottom-right':'Inferior direita'
}
export const clockFonts={
  'Segoe UI':'"Segoe UI", sans-serif',Arial:'Arial, sans-serif',Verdana:'Verdana, sans-serif',
  'Trebuchet MS':'"Trebuchet MS", sans-serif',Georgia:'Georgia, serif',
  'Times New Roman':'"Times New Roman", serif','Courier New':'"Courier New", monospace',
  Consolas:'Consolas, monospace'
}
export type ClockSettings={
  enabled:boolean,position:keyof typeof clockPositions,size:number,color:string,seconds:boolean
  font?:keyof typeof clockFonts
}
export const defaultClock:ClockSettings={
  enabled:false,position:'top-right',size:3,color:'#ffffff',seconds:false
}

export type Theme={
  name:string,kind:keyof typeof backgrounds,asset?:string,first:string,second:string,
  color:string,font:string,size:number,align:'left'|'center'|'right'|'justify',stroke:number,style?:TextStyle,
  shadow:boolean,uppercase:boolean,transition:boolean,clock?:ClockSettings
}
export const standard:Theme={
  name:'',kind:'mountains',first:'#132655',second:'#9c467c',color:'#ffffff',
  font:'Segoe UI',size:5.5,align:'center',stroke:0,shadow:true,uppercase:false,transition:false
}

export async function storeFile(file:File){
  if(file.type.startsWith('image/')||file.type.startsWith('video/')){
    const url=URL.createObjectURL(file)
    try{
      if(file.type.startsWith('image/')){
        const image=new Image()
        image.src=url
        await image.decode()
      }else{
        const video=document.createElement('video')
        video.muted=true
        video.preload='auto'
        try{
          await new Promise<void>((resolve,reject)=>{
            const timer=setTimeout(reject,10000)
            video.onloadeddata=()=>{clearTimeout(timer);video.videoWidth?resolve():reject()}
            video.onerror=()=>{clearTimeout(timer);reject()}
            video.src=url
          })
        }finally{
          video.removeAttribute('src')
          video.load()
        }
      }
    }catch{throw Error('Arquivo incompatível ou incompleto. Selecione outro arquivo.')}
    finally{URL.revokeObjectURL(url)}
  }
  return saveMedia(file)
}

export async function saveMedia(file:File){
  const id='media-'+crypto.randomUUID()
  await set(id,file)
  return id
}
export async function loadFile(id:string){
  if(id.startsWith('event-')){
    const bytes=await invoke<ArrayBuffer>('load_event_image',{id})
    return new File([bytes],id,{type:'image/'+id.split('.').pop()})
  }
  const file=await get<File>(id)
  if(!file) throw Error('Arquivo local indisponível. Selecione-o novamente.')
  return file
}
