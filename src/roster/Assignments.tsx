import {BriefcaseBusiness,Users,X} from 'lucide-react'
import type {Assignment,Service,Roster} from './model'

type Props={data:Roster,service:Service,people:boolean,submit:(s:Service)=>void,register:()=>void}
export function Assignments({data,service,people,submit,register}:Props){
  const {assignments}=service
  const groups=people?data.members:data.roles
  const choices=people?data.roles:data.members
  const target=people?'role':'member'
  const group=people?'member':'role'
  const title=people?'função':'integrante'
  function remove(pair:Assignment){
    submit({...service,assignments:assignments.filter(a=>a!==pair)})
  }
  function add(member:string,role:string){
    if(!member||!role||assignments.some(a=>a.member===member&&a.role===role)) return
    submit({...service,assignments:[...assignments,{member,role}]})
  }
  if(!groups.length||!choices.length) return <div className="roster-empty">
    <Users/><h2>Monte a equipe</h2>
    <p>Cadastre integrantes e funções para começar a escala deste culto.</p>
    <button className="primary" onClick={register}>Abrir cadastros</button>
  </div>
  return <div className="roster-scroll assignment-list">
    <div className="assignment-heading"><span>{people?'Integrante':'Função'}</span>
      <span>{people?'Funções':'Integrantes'}</span></div>
    {groups.map(item=>{
      const pairs=assignments.filter(a=>a[group]===item.id)
      const available=choices.filter(c=>!pairs.some(a=>a[target]===c.id))
      return <div className="assignment" key={item.id}>
        <strong><i>{people?item.name[0].toUpperCase():<BriefcaseBusiness/>}</i>{item.name}</strong>
        <div className="roster-tags">
          {pairs.map(pair=>{
            const other=choices.find(v=>v.id===pair[target])!
            const name=people?item.name:other.name
            const role=people?other.name:item.name
            return <button key={other.id} title="Remover da escala" aria-label={'Remover '+name+' de '+role}
              onClick={()=>remove(pair)}>{other.name}<X/></button>
          })}
          {!pairs.length&&<small>{people?'Sem função':'Sem integrante'}</small>}
        </div>
        <select aria-label={'Adicionar '+title+' para '+item.name} disabled={!available.length} value=""
          onChange={e=>people?add(item.id,e.target.value):add(e.target.value,item.id)}>
          <option value="" disabled>{available.length?'+ '+(people?'Função':'Integrante'):'Completo'}</option>
          {available.map(c=><option key={c.id} value={c.id}>{c.name}</option>)}
        </select>
      </div>
    })}
  </div>
}
