import {useState} from 'react'
import {Check} from 'lucide-react'
import {days,type WeeklyEvent} from '../events/schedule'
import {nextDate,type Service} from './model'

type Props={service:Service,events:WeeklyEvent[],submit:(s:Service)=>void,cancel:()=>void}

export function ServiceForm({service,events,submit,cancel}:Props){
  const [draft,set]=useState(service)
  const [source,choose]=useState('')
  function fill(id:string){
    choose(id)
    const event=events.find(e=>e.id===id)
    set(event?{...draft,title:event.name,time:event.time,date:nextDate(event)}:service)
  }
  return <form className="service-form roster-scroll" onSubmit={e=>{
    e.preventDefault()
    submit({...draft,title:draft.title.trim().replace(/\s+/g,' '),id:draft.id||crypto.randomUUID()})
  }}>
    <h2>{draft.id?'Editar escala':'Nova escala'}</h2>
    {!draft.id&&events.length>0&&<label>Evento semanal<select value={source} onChange={e=>fill(e.target.value)}>
      <option value="">Preencher manualmente</option>
      {events.map(event=><option key={event.id} value={event.id}>
        {event.name} · {days[event.day]} · {event.time}
      </option>)}
    </select></label>}
    <label>Nome do culto ou evento<input required autoFocus maxLength={120} placeholder="Ex. Culto de domingo"
      value={draft.title} onChange={e=>set({...draft,title:e.target.value})}/></label>
    <div className="service-pair">
      <label>Data da escala<input type="date" required value={draft.date}
        onChange={e=>set({...draft,date:e.target.value})}/></label>
      <label>Horário da escala<input type="time" required value={draft.time}
        onChange={e=>set({...draft,time:e.target.value})}/></label>
    </div>
    <p>A escala vale apenas para esta data. A agenda semanal e o papel de parede não mudam.</p>
    <div className="service-actions"><button type="button" onClick={cancel}>Cancelar</button>
      <button className="primary" disabled={!draft.title.trim()||!draft.date||!draft.time}><Check/>Salvar escala</button>
    </div>
  </form>
}
