import {useState,type ReactNode} from 'react'
import {Floating,raise} from './Floating'

export const titles={
  backup:'Backup completo',restoreFull:'Restaurar backup',
  importLetters:'Importar letras em lote',exportLetters:'Exportar letras em lote',
  importSettings:'Importar configurações',exportSettings:'Exportar configurações',
  Temas:'Temas e fundos',Eventos:'Eventos semanais',Playlist:'Playlist do culto',
  'Rede e OBS':'Controle remoto e OBS','Mídia':'Áudio, vídeo e YouTube',
  'Bíblia':'Ir para Bíblia',search:'Buscar música',import:'Importar TXT ou PPTX',
  projection:'Abrir projeção',stage:'Visão de palco',clean:'Limpar texto',black:'Tela preta'
}
export type Tool=keyof typeof titles

export function useTools(){
  const [opened,update]=useState<Tool[]>([])
  function launch(name:Tool){
    if(opened.includes(name)){
      const el=document.querySelector<HTMLElement>('dialog[aria-label="'+titles[name]+'"]')
      if(el){raise(el);el.focus()}
    }else update(old=>[...old,name])
  }
  const close=(name:Tool)=>update(old=>old.filter(n=>n!==name))
  const has=(name:Tool)=>opened.includes(name)
  function wrap(name:Tool,node:ReactNode,width?:number,height?:number){
    if(!has(name)) return null
    return <Floating key={name} title={titles[name]} close={()=>close(name)}
      width={width} height={height} kind="tool">{node}</Floating>
  }
  return {has,launch,close,wrap}
}
