import {mirror} from '../../transfer/persistence'
import {createContext,useContext,useEffect,useRef,useState} from 'react'
import {ExternalLink,PanelLeftClose} from 'lucide-react'
import {isTauri,invoke} from '@tauri-apps/api/core'
import {listen} from '@tauri-apps/api/event'
import './windows.css'

export const panels={
  Letras:'panel-lyrics','Mídia':'panel-media',Playlist:'panel-playlist','Prévia':'panel-preview'
} as const
export type Name=keyof typeof panels
export type Label=typeof panels[Name]
export const names=Object.keys(panels) as Name[]
export const nameFor=(label:string)=>names.find(name=>panels[name]===label)
const native=isTauri()
const key='jesus-lyrics.panels.v1'
function savedPanels():Name[]{
  try{
    const items=JSON.parse(localStorage.getItem(key)??'[]')
    return names.filter(n=>items.includes(n))
  }catch{return []}
}

export function usePanels(error:(message:string)=>void){
  const [away,setAway]=useState<Name[]>([])
  const saved=useRef<Name[]>(savedPanels())
  function savePanels(next:Name[]){
    saved.current=next
    localStorage.setItem(key,JSON.stringify(next))
    mirror()
  }
  const popups=useRef(new Map<Name,Window>())
  function returned(name:Name){
    popups.current.delete(name)
    savePanels(saved.current.filter(n=>n!==name))
    setAway(old=>old.filter(item=>item!==name))
  }
  useEffect(()=>{
    if(native){
      const unlisten=listen<string>('panel-closed',({payload})=>{
        const name=nameFor(payload)
        if(name) returned(name)
      })
      return ()=>{void unlisten.then(remove=>remove())}
    }
    const windows=popups.current
    const check=setInterval(()=>windows.forEach((popup,name)=>{if(popup.closed) returned(name)}),250)
    const close=()=>windows.forEach(popup=>popup.close())
    window.addEventListener('pagehide',close)
    return ()=>{clearInterval(check);window.removeEventListener('pagehide',close);close()}
  },[])
  async function change(name:Name,close=false){
    const panel=panels[name]
    try{
      if(native) await invoke('panel_window',{panel,close})
      else if(close){
        popups.current.get(name)?.close()
        returned(name)
      }else{
        const width={Letras:820,'Mídia':500,Playlist:470,'Prévia':660}[name]
        const popup=popups.current.get(name)??window.open('#'+panel,panel,'popup,width='+width+',height=660')
        if(!popup) throw Error('Permita a abertura de janelas para destacar o painel.')
        popups.current.set(name,popup)
        popup.focus()
      }
      if(!close&&native&&!saved.current.includes(name)) savePanels([...saved.current,name])
      if(!close) setAway(old=>old.includes(name)?old:[...old,name])
    }catch(e){error(String(e))}
  }
  useEffect(()=>{
    function reload(){
      if(!native) return
      const desired=savedPanels()
      for(const name of names){
        if(desired.includes(name)!==saved.current.includes(name)) void change(name,!desired.includes(name))
      }
      saved.current=desired
    }
    const warning=()=>error('Não foi possível copiar as preferências para o banco de dados.')
    if(native){
      if(sessionStorage.getItem('jl-restored-queue')!==null)
        names.filter(n=>!saved.current.includes(n)).forEach(n=>void change(n,true))
      saved.current.forEach(n=>void change(n))
    }
    window.addEventListener('jl-restored',reload)
    window.addEventListener('jl-storage-error',warning)
    return ()=>{
      window.removeEventListener('jl-restored',reload)
      window.removeEventListener('jl-storage-error',warning)
    }
  },[])
  const dock=(name:Name)=>change(name,true)
  return {away,detach:(name:Name)=>change(name),dock,restore:()=>away.forEach(dock)}
}

export const PanelContext=createContext<ReturnType<typeof usePanels>|null>(null)

export function Detach({name}:{name:Name}){
  const windows=useContext(PanelContext)
  if(!windows) return null
  const label='Destacar '+(name==='Prévia'?'prévia da projeção':name)
  return <button className="detach" aria-label={label} title={label+' em outra janela'}
    onClick={()=>windows.detach(name)}><ExternalLink/></button>
}

export function ReturnPanels(){
  const windows=useContext(PanelContext)
  return windows?.away.map(name=><button className="return-panel" key={name}
    aria-label={'Reencaixar '+name} title={'Reencaixar '+name+' na Principal'} onClick={()=>windows.dock(name)}>
    <PanelLeftClose/>{name}
  </button>)
}
