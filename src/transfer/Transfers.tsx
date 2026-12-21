import {FullBackup} from './full/FullBackup'
import type {Plan} from '../playlist/items'
import {useEffect,useState} from 'react'
import {Download,FileUp,Check} from 'lucide-react'
import type {useProgram} from '../control/useProgram'
import type {useTools} from '../control/windows/tools'
import type {Settings} from '../projection/settings/preferences'
import {applyBackup,exportSettings,openSettings,type Preview} from './backup'
import {ExportLetters,ImportLetters} from './Letters'
import {message} from './files'
import './transfer.css'

type Context=Pick<ReturnType<typeof useProgram>,'catalog'|'update'|'songs'|'setSongs'>&{
  queue:Plan,presenting:boolean,
  tools:ReturnType<typeof useTools>,settings:Settings,applySettings:(s:Settings)=>void
}
function Preferences({importing,catalog,update,settings,applySettings}:Context&{importing:boolean}){
  const [preview,set]=useState<Preview>()
  const [busy,wait]=useState(false)
  const [status,report]=useState('')
  const [error,fail]=useState('')
  const {themes,active}=catalog
  const rows=preview?.data.themes??themes
  const count=preview?.data.themes.filter(t=>themes.some(old=>old.name===t.name)).length
  async function run(file?:File){
    wait(true);report('');fail('')
    try{
      if(file){
        set(undefined)
        set(await openSettings(file))
      }else if(importing&&preview){
        const restored=await applyBackup(preview)
        const names=new Set(restored.themes.map(t=>t.name))
        update(c=>({...c,active:restored.active,themes:[...c.themes.filter(t=>!names.has(t.name)),...restored.themes]}))
        applySettings(restored.settings)
        set(undefined)
        report('Configurações aplicadas e salvas. Reabra as saídas se mudou de monitor.')
      }else if(!importing){
        await exportSettings({settings,themes,active})
        report('Cópia de configurações gerada.')
      }
    }catch(e){fail(file?'Não foi possível abrir a cópia. Escolha um ZIP de configurações válido do Jesus Lyrics.':message(e))}
    finally{wait(false)}
  }
  return <section className="panel transfer">
    <p>A cópia inclui as preferências de projeção, Letras, Bíblia, relógio, layout, temas e arquivos de fundo.
      Letras da biblioteca, playlists, eventos, traduções e senhas ficam fora deste arquivo.</p>
    {importing&&<label className="transfer-pick"><FileUp/>Selecionar cópia ZIP
      <input type="file" accept=".zip" aria-label="Arquivo de configurações" disabled={busy} onChange={e=>{
        const file=e.target.files?.[0]
        e.target.value=''
        if(file) void run(file)
      }}/>
    </label>}
    {(!importing||preview)&&<>
      <div className="transfer-summary">
        <div>Temas salvos<small>{rows.length}</small></div>
        <div>Tema ativo<small>{(preview?preview.data.active:active)||'Padrão'}</small></div>
        {preview&&<div>Arquivos de fundo<small>{preview.assets.length}</small></div>}
      </div>
      {importing&&<p className="transfer-warning">As preferências atuais serão substituídas ao aplicar.
        {!!count&&' Temas com o mesmo nome serão atualizados ('+count+').'} Os demais temas serão mantidos.</p>}
      <button className="primary" disabled={busy} onClick={()=>run()}>
        {importing?<><Check/>Aplicar configurações</>:<><Download/>Exportar</>}
      </button>
    </>}
    {busy&&<p role="status">Processando arquivos…</p>}
    {status&&<p role="status">{status}</p>}
    {error&&<p role="alert">{error}</p>}
  </section>
}

export function Transfers(props:Context){
  const {tools,songs,setSongs}=props
  const [restored,show]=useState(()=>sessionStorage.getItem('jl-restored-queue')!==null)
  useEffect(()=>{
    if(!restored) return
    sessionStorage.removeItem('jl-restored-queue')
    const timer=setTimeout(()=>show(false),6500)
    return ()=>clearTimeout(timer)
  },[restored])
  return <>
    {restored&&<button className="backup-success" role="status" onClick={()=>show(false)}>
      <Check/>Backup restaurado com sucesso. ×
    </button>}
    {tools.has('backup')&&<FullBackup {...props} close={()=>tools.close('backup')}/>}
    {tools.has('restoreFull')&&<FullBackup {...props} close={()=>tools.close('restoreFull')} restoring/>}
    {tools.wrap('importLetters',<ImportLetters {...{songs,setSongs}}/>,640,590)}
    {tools.wrap('exportLetters',<ExportLetters songs={songs}/>,640,590)}
    {tools.wrap('importSettings',<Preferences {...props} importing/>,530,470)}
    {tools.wrap('exportSettings',<Preferences {...props} importing={false}/>,530,390)}
  </>
}
