import {isTauri,invoke} from '@tauri-apps/api/core'
import {listen} from '@tauri-apps/api/event'
import {persist} from './persistence'

let restoring=false
let installing=false
export function updating(value:boolean){installing=value}
export function restoringBackup(value:boolean){restoring=value}

let draft:(()=>Promise<void>)|undefined
export function atQuit(save:()=>Promise<void>){
  draft=save
  return ()=>{if(draft===save) draft=undefined}
}
export async function beforeQuit(){
  await draft?.()
  await persist()
}

export async function registerClose(){
  if(!isTauri()) return
  await listen('before-quit',async()=>{
    if(restoring||installing){await invoke('operator_ready');return}
    try{
      await beforeQuit()
      await invoke('finish_quit')
    }catch{
      window.dispatchEvent(new Event('jl-storage-error'))
      await invoke('operator_ready')
    }
  })
  await invoke('operator_ready')
}
