import type {Passage} from '../bible/verses'
import {defaultVolume,type Clip} from '../media/channel'
import {loadFile} from '../themes/theme'

export const types={song:'Música',bible:'Passagem bíblica',notice:'Aviso',announcement:'Anúncio',
  countdown:'Contagem regressiva',image:'Imagem',audio:'Áudio',video:'Vídeo',youtube:'YouTube'}
export type Kind=keyof typeof types
export type Item={
  type:Kind,title:string,seconds:number,songId?:number,passage?:Passage,source?:string,
  theme?:string,clip?:Omit<Clip,'source'>
}
export type Plan={name:string,template:boolean,items:Item[]}
export const blank:Plan={name:'',template:false,items:[]}

export async function asClip(item:Item):Promise<Clip>{
  const source=item.type==='youtube'?{youtube:item.source!}:{file:await loadFile(item.source!)}
  return {start:0,end:0,volume:defaultVolume,loop:false,...item.clip,source}
}
