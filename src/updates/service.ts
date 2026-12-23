import {invoke,isTauri} from '@tauri-apps/api/core'
import {listen} from '@tauri-apps/api/event'
import {beforeQuit,updating} from '../transfer/closing'

export type Package={version:string,size:number,name:string,digest:string}
export const desktop=isTauri()
export const check=()=>invoke<Package|null>('check_update')

export async function download({version,digest}:Package,progress:(percent:number)=>void){
  const remove=await listen<number>('update-progress',event=>progress(event.payload))
  try{
    await invoke('download_update',{version,digest})
  }finally{remove()}
}

export async function install({version,digest}:Package){
  updating(true)
  try{
    await beforeQuit()
    await invoke('install_update',{version,digest})
  }catch(error){
    updating(false)
    throw error
  }
}
