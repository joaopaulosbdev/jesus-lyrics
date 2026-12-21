import {Floating} from '../control/windows/Floating'
import {useState} from 'react'
import {BriefcaseBusiness,CalendarDays,ChartNoAxesColumn,Check,Contact,Pencil,Plus,Trash2,Users,X} from 'lucide-react'
import type {WeeklyEvent} from '../events/schedule'
import {saveCatalog} from '../database/catalog'
import {byDate,conflict,dateLabel,localDate,type Mode,type Roster,type Service} from './model'
import {Assignments} from './Assignments'
import {Directory} from './Directory'
import {ServiceForm} from './ServiceForm'
import {RosterReport} from './RosterReport'
import './roster.css'

type Props={initial:Mode,data:Roster,events:WeeklyEvent[],update:(data:Roster)=>void,close:()=>void}
const modes=[['member','Por integrante',Users],['role','Por função',BriefcaseBusiness],
  ['directory','Cadastros',Contact],['report','Relatório',ChartNoAxesColumn]] as const

export function RosterDialog({initial,data,events,update,close}:Props){
  const [mode,setMode]=useState(initial)
  const {services}=data
  const [selected,select]=useState(()=>services.find(s=>s.date>=localDate())?.id??services.at(-1)?.id)
  const current=services.find(s=>s.id===selected)??services[0]
  const [draft,edit]=useState<Service>()
  const [confirm,ask]=useState(false)
  const [busy,wait]=useState(false)
  const [message,error]=useState('')
  function reset(){
    edit(undefined);ask(false);error('')
  }
  function navigate(next:Mode){
    reset();setMode(next)
  }
  function create(){
    reset()
    edit({id:'',date:localDate(),time:'',title:'',assignments:[]})
  }
  async function save(next:Roster){
    wait(true);error('')
    try{
      await saveCatalog('roster',next)
      update(next)
      return true
    }catch{
      error('Não foi possível salvar a escala no computador. Tente novamente.')
      return false
    }finally{wait(false)}
  }
  async function submit(service:Service){
    const warning=conflict(data,service)
    if(warning){error(warning);return}
    const rows=[...services.filter(s=>s.id!==service.id),service].sort(byDate)
    if(await save({...data,services:rows})){
      select(service.id);reset()
    }
  }
  async function remove(){
    const rows=services.filter(s=>s.id!==current.id)
    if(await save({...data,services:rows})){select(rows[0]?.id);reset()}
  }
  const count=new Set(current?.assignments.map(a=>a.member)).size
  return <Floating title="Escalas" kind="roster" width={1030} height={740} busy={busy} close={close}
    cancel={()=>{if(draft||confirm) reset();else close()}}>
    <div className="roster-top">
      <div className="roster-modes">
        {modes.map(([key,title,Icon])=><button key={key} disabled={busy} aria-pressed={mode===key}
          onClick={()=>navigate(key)}><Icon/>{title}</button>)}
      </div>
    </div>
    {message&&<div className="roster-warning" role="alert">{message}
      <button aria-label="Fechar aviso" onClick={()=>error('')}><X/></button></div>}
    <fieldset disabled={busy}>
      {mode==='directory'?<Directory data={data} save={save} error={error}/>:
      mode==='report'?<RosterReport data={data}/>:<div className="roster-work">
        <div className="roster-side">
          <button className="primary" disabled={draft?.id===''} onClick={create}><Plus/>Nova escala</button>
          <h2>Cultos e eventos <small>{services.length}</small></h2>
          <div className="roster-scroll">
            {!services.length&&<p>Nenhuma escala cadastrada.</p>}
            {services.map(s=><button key={s.id} aria-current={!draft&&current?.id===s.id}
              onClick={()=>{reset();select(s.id)}}>
              <time dateTime={s.date}>{s.date.slice(8)}<small>
                {new Date(s.date+'T12:00').toLocaleString('pt-BR',{month:'short'}).replace('.','')}
              </small></time>
              <span><strong>{s.title}</strong><small>{dateLabel(s.date)} · {s.time}</small></span>
            </button>)}
          </div>
        </div>
        <div className="roster-body">
          {draft?<ServiceForm key={draft.id} service={draft} events={events} submit={submit} cancel={reset}/>:
            !current?<div className="roster-empty"><CalendarDays/><h2>Crie a primeira escala</h2>
              <p>Escolha a data e o horário do culto. Depois, distribua as funções entre os integrantes.</p>
              <button onClick={create}><Plus/>Criar escala</button>
            </div>:<>
            <div className="service-title">
              <div><h2>{current.title}</h2>
                <small>{dateLabel(current.date)} · {current.time} · {count} {count===1?'integrante':'integrantes'}</small></div>
              <button aria-label="Editar escala" title="Editar escala" onClick={()=>{reset();edit(current)}}><Pencil/></button>
              <button aria-label="Excluir escala" title="Excluir escala" onClick={()=>{error('');ask(true)}}><Trash2/></button>
            </div>
            {confirm?<div className="roster-empty"><h2>Excluir esta escala?</h2>
              <p>As atribuições deste culto serão removidas. Os cadastros da equipe serão mantidos.</p>
              <div className="service-actions"><button onClick={reset}>Cancelar</button>
                <button className="danger" onClick={remove}>Confirmar exclusão</button></div>
            </div>:<Assignments data={data} service={current} people={mode==='member'}
              submit={submit} register={()=>navigate('directory')}/>}
          </>}
        </div>
      </div>}
    </fieldset>
    <div className="roster-foot"><Check/>{busy?'Salvando…':'Dados armazenados neste computador'}
      <span>Visível apenas para o operador</span></div>
  </Floating>
}
