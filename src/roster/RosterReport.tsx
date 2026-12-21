import {useState} from 'react'
import {Download} from 'lucide-react'
import {downloadCsv} from '../reports/csv'
import {dateLabel,type Roster} from './model'

export function RosterReport({data}:{data:Roster}){
  const [start,from]=useState('')
  const [end,to]=useState('')
  const [person,member]=useState('')
  const [job,role]=useState('')
  const invalid=!!end&&start>end
  const rows=data.services.filter(s=>s.date>=start&&(!end||s.date<=end)).flatMap(s=>
    s.assignments.filter(a=>(!person||a.member===person)&&(!job||a.role===job)).map(a=>[
      dateLabel(s.date),s.time,s.title,
      data.members.find(m=>m.id===a.member)!.name,data.roles.find(r=>r.id===a.role)!.name
    ]))
  const headers=['Data','Horário','Culto ou evento','Integrante','Função']
  return <div className="roster-report">
    <div className="roster-filters">
      <label>Data inicial<input type="date" value={start} onChange={e=>from(e.target.value)}/></label>
      <label>Data final<input type="date" value={end} onChange={e=>to(e.target.value)}/></label>
      <label>Integrante<select value={person} onChange={e=>member(e.target.value)}>
        <option value="">Todos</option>
        {data.members.map(m=><option key={m.id} value={m.id}>{m.name}</option>)}
      </select></label>
      <label>Função<select value={job} onChange={e=>role(e.target.value)}>
        <option value="">Todas</option>
        {data.roles.map(r=><option key={r.id} value={r.id}>{r.name}</option>)}
      </select></label>
    </div>
    {invalid?<p role="alert">A data inicial deve ser anterior ou igual à data final.</p>:
      !rows.length?<div className="roster-empty"><h2>Nenhum integrante escalado neste período</h2>
        <p>Confira os filtros ou monte a equipe nos modos por integrante e por função.</p></div>:
      <div className="roster-scroll">
        <table><thead><tr>{headers.map(h=><th key={h}>{h}</th>)}</tr></thead>
          <tbody>{rows.map((row,i)=><tr key={i}>{row.map((v,j)=><td key={j}>{v}</td>)}</tr>)}</tbody>
        </table>
      </div>}
    <div className="service-actions">
      <small>{rows.length} {rows.length===1?'atribuição':'atribuições'}</small>
      <button className="primary" disabled={!rows.length||invalid} onClick={()=>downloadCsv('escalas',[headers,...rows])}>
        <Download/>Exportar CSV</button>
    </div>
  </div>
}
