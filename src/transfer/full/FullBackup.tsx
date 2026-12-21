import {useState} from 'react'
import {Archive,ArchiveRestore,FileUp} from 'lucide-react'
import {Floating} from '../../control/windows/Floating'
import {titles} from '../../control/windows/tools'
import type {Settings} from '../../projection/settings/preferences'
import type {Plan} from '../../playlist/items'
import {message} from '../files'
import {unpack,type Checked} from './container'
import {createBackup,restoreBackup} from './backup'
import type {Contents} from './model'

type Props={queue:Plan,settings:Settings,restoring?:boolean,presenting:boolean,close:()=>void}
function Summary({data}:{data:Contents}){
  const {catalog:c}=data
  return <>
    <p>Backup de {new Date(data.date).toLocaleString('pt-BR')}</p>
    <div className="transfer-summary backup-counts">
      <div>Letras<small>{data.songs.length}</small></div>
      <div>Playlists<small>{c.lists.length}</small></div>
      <div>Temas<small>{c.themes.length}</small></div>
      <div>Eventos<small>{c.events.length}</small></div>
      <div>Integrantes<small>{c.roster.members.length}</small></div>
      <div>Escalas<small>{c.roster.services.length}</small></div>
      <div>Arquivos de mídia<small>{data.media.length}</small></div>
      <div>Traduções importadas<small>{new Set(c.verses.map(v=>v.translation)).size}</small></div>
    </div>
  </>
}
export function FullBackup({queue,settings,restoring,presenting,close}:Props){
  const [preview,set]=useState<Checked>()
  const [busy,wait]=useState(false)
  const [status,report]=useState('')
  const [error,fail]=useState('')
  const [confirm,accept]=useState(false)
  async function run(file?:File){
    wait(true);fail('');report('')
    try{
      if(file){
        set(undefined);accept(false)
        set(await unpack(file,report))
        report('')
      }else if(restoring){
        if(!confirm||!preview||presenting) return
        await restoreBackup(preview,report)
        location.reload()
      }else{
        const name=await createBackup(settings,queue,report)
        report('Download iniciado. Aguarde o término antes de copiar '+name+'.')
      }
    }catch(e){
      report('')
      if(restoring&&!file) fail('Restauração cancelada. Os dados anteriores foram mantidos. '+message(e))
      else if(restoring) fail('Não foi possível validar o backup. Confira se o arquivo está completo e é compatível.')
      else fail('Não foi possível criar o backup. '+message(e))
    }finally{wait(false)}
  }
  return <Floating title={restoring?titles.restoreFull:titles.backup} initial busy={busy}
    close={close} kind="tool" width={565} height={restoring?565:400}>
    <section className="panel transfer">
      {restoring?<>
        <label className="transfer-pick"><FileUp/>{preview?'Escolher outro backup':'Selecionar arquivo .jlbackup'}
          <input type="file" disabled={busy} accept=".jlbackup" onChange={e=>{
            const file=e.target.files?.[0]
            e.target.value=''
            if(file) void run(file)
          }}/>
        </label>
        {preview?<Summary data={preview.data}/>:<p>Selecione o backup do Jesus Lyrics. Você poderá conferir o conteúdo antes de restaurar.</p>}
        {presenting&&<p className="transfer-warning">Encerre a apresentação antes de restaurar.</p>}
        {preview&&<>
          <p className="transfer-warning">A restauração substitui a biblioteca e as configurações deste computador e recarrega o programa. Salve uma cópia dos dados atuais se quiser mantê-los.</p>
          <label className="backup-confirm"><input type="checkbox" checked={confirm} disabled={busy}
            onChange={e=>accept(e.target.checked)}/>Entendo que os dados locais serão substituídos.</label>
        </>}
        <button className="primary" disabled={busy||!preview||!confirm||presenting} onClick={()=>run()}>
          <ArchiveRestore/>Restaurar dados
        </button>
      </>:<>
        <p>Leve sua biblioteca para outro computador em um único arquivo <strong>.jlbackup</strong>.</p>
        <div className="transfer-summary">
          <p>Letras, notas, playlists, fila atual e mídias locais vinculadas</p>
          <p>Configurações, temas, fundos, eventos, integrantes e escalas</p>
          <p>Traduções importadas, favoritos e históricos</p>
        </div>
        <p>Os vídeos do YouTube ficam como links. O arquivo contém dados pessoais sem criptografia. Guarde-o em local seguro.</p>
        <button className="primary" disabled={busy} onClick={()=>run()}><Archive/>Criar backup</button>
      </>}
      {status&&<p role="status">{status}</p>}
      {error&&<p role="alert">{error}</p>}
    </section>
  </Floating>
}
