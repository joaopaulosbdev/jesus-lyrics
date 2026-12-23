import {useState,useEffect,useRef} from 'react'
import {ArrowDownToLine,CheckCircle2,RefreshCw,RotateCw} from 'lucide-react'
import {version} from '../../package.json'
import {Floating} from '../control/windows/Floating'
import {check,desktop,download,install,type Package} from './service'
import './updates.css'

type Phase='checking'|'idle'|'downloading'|'ready'|'installing'|'error'
const message=(e:unknown)=>e instanceof Error?e.message:String(e)

export function useUpdates(presenting:boolean){
  const [visible,show]=useState(false)
  const [phase,setPhase]=useState<Phase>('idle')
  const [pkg,setPackage]=useState<Package|null>(null)
  const [percent,setPercent]=useState(0)
  const [error,fail]=useState('')
  const [editing,block]=useState(false)
  const pending=useRef(false)
  const busy=phase==='downloading'||phase==='installing'

  async function scan(){
    if(!desktop||pending.current) return
    pending.current=true
    setPhase('checking')
    fail('')
    try{
      setPackage(await check())
      setPhase('idle')
    }catch(e){
      fail(message(e))
      setPhase('error')
    }finally{pending.current=false}
  }
  useEffect(()=>{void scan()},[])
  function open(manual=false){
    block(!!document.querySelector('dialog[open]:not(.updates)'))
    show(true)
    if(manual&&phase!=='ready'&&!busy) void scan()
  }
  async function apply(){
    if(!pkg||presenting||editing||busy||pending.current) return
    pending.current=true
    fail('')
    try{
      if(phase==='ready'){
        setPhase('installing')
        await install(pkg)
      }else{
        setPercent(0)
        setPhase('downloading')
        await download(pkg,setPercent)
        setPhase('ready')
      }
    }catch(e){
      fail(message(e))
      setPhase('error')
    }finally{pending.current=false}
  }

  const badge=pkg&&<button className="update-link" aria-label={'Atualização disponível: '+pkg.version}
    title={'Atualização disponível: '+pkg.version} onClick={()=>open()}>
    <ArrowDownToLine/><span>Atualizar</span>
  </button>
  const dialog=visible&&<Floating kind="tool updates" title="Atualizações" initial busy={busy}
    close={()=>show(false)} width={510} height={410}>
    <section className="panel transfer">
      <div className="update-title"><RefreshCw/><div><strong>Jesus Lyrics</strong>
        <small>Versão instalada · {version}</small></div></div>
      {!desktop?<p>A verificação automática está disponível no aplicativo instalado para Windows e Linux.</p>
        :phase==='checking'?<p role="status">Consultando as versões do GitHub…</p>
        :phase==='error'?<p role="alert">{error}</p>
        :!pkg?<p role="status">Você está usando a versão mais recente.</p>:<>
          <div className="transfer-summary">
            <div><strong>Versão {pkg.version}</strong><small>{(pkg.size/1048576).toLocaleString('pt-BR',{maximumFractionDigits:1})} MB</small></div>
            <p>GitHub · joaopaulosbdev/jesus-lyrics</p>
          </div>
          {presenting?<p className="transfer-warning">Encerre a apresentação antes de atualizar.</p>
            :editing?<p className="transfer-warning">Salve suas edições e feche as outras janelas do painel antes de atualizar.</p>
            :phase==='downloading'?<div role="status">
              {percent===100?'Conferindo a integridade do arquivo…':'Baixando atualização · '+percent+'%'}
              <progress max="100" value={percent}/>
            </div>:phase==='installing'?<p role="status">Iniciando a instalação…</p>:<>
              {phase==='ready'&&<p role="status"><CheckCircle2/>Arquivo verificado.</p>}
              <p>Salve a playlist e as edições antes de instalar. O programa será fechado e reaberto.
                {pkg.name.endsWith('.deb')&&' O Linux solicitará autorização de administrador.'}</p>
            </>}
        </>}
      <div className="actions">
        <button disabled={busy} onClick={()=>show(false)}>{pkg?'Agora não':'Fechar'}</button>
        {phase==='error'?<button className="primary" onClick={()=>scan()}><RefreshCw/>Tentar novamente</button>
          :pkg&&phase!=='checking'&&<button className="primary" disabled={busy||editing||presenting} onClick={()=>apply()}>
            {phase==='ready'||phase==='installing'?<><RotateCw/>Instalar e reiniciar</>:<><ArrowDownToLine/>Baixar atualização</>}
          </button>}
      </div>
    </section>
  </Floating>
  return {badge,dialog,manual:()=>open(true)}
}
