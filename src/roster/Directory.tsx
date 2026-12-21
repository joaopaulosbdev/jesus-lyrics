import {useState} from 'react'
import {BriefcaseBusiness,Check,Pencil,Plus,Trash2,Users,X} from 'lucide-react'
import {normalize} from '../library/songs'
import {byName,type EditProps,type PersonOrRole} from './model'

export function Directory({data,save,error}:EditProps){
  const [editing,edit]=useState({members:'',roles:''})
  const [confirm,ask]=useState('')
  const [inputs,set]=useState({members:'',roles:''})
  function column(key:'members'|'roles'){
    const people=key==='members'
    const label=people?'integrante':'função'
    const list=data[key]
    const current=list.find(item=>item.id===editing[key])
    const name=inputs[key].trim().replace(/\s+/g,' ')
    function reset(item?:PersonOrRole){
      set({...inputs,[key]:item?.name??''})
      edit({...editing,[key]:item?.id??''});ask('');error('')
    }
    async function submit(){
      if(!name) return
      if(list.some(item=>item.id!==editing[key]&&normalize(item.name)===normalize(name))){
        error('Esse nome já existe. Use outro nome para diferenciar os cadastros.');return
      }
      const updated=list.filter(item=>item.id!==editing[key])
      updated.push({id:current?.id??crypto.randomUUID(),name})
      if(await save({...data,[key]:updated.sort(byName)})) reset()
    }
    function remove(id:string){
      const inUse=data.services.find(s=>s.assignments.some(a=>a[people?'member':'role']===id))
      if(inUse){error('Cadastro em uso na escala de '+inUse.title+'. Remova os vínculos antes de excluir.');return}
      error('');ask(id)
    }
    return <div className="roster-column">
      <h2>{people?<Users/>:<BriefcaseBusiness/>}{people?'Integrantes':'Funções'}<small>{list.length}</small></h2>
      <form onSubmit={e=>{e.preventDefault();void submit()}}>
        <input aria-label={people?'Nome do integrante':'Nome da função'} value={inputs[key]}
          placeholder={people?'Nome do integrante':'Ex. Vocal, som, projeção'} maxLength={100}
          onChange={e=>set({...inputs,[key]:e.target.value})}/>
        <button className="primary" disabled={!name} aria-label={(current?'Salvar ':'Adicionar ')+label}>
          {current?<Check/>:<Plus/>}{current?'Salvar':'Adicionar'}</button>
        {current&&<button type="button" aria-label={'Cancelar edição de '+label} onClick={()=>reset()}><X/></button>}
      </form>
      <div className="roster-scroll">
        {!list.length&&<p>Adicione {people?'os integrantes da equipe':'as funções do culto'} acima.</p>}
        {list.map(item=><div key={item.id} className="directory-entry">
          <strong>{item.name}</strong>
          {confirm===item.id?<><button className="danger" onClick={async()=>{
            if(await save({...data,[key]:list.filter(v=>v.id!==item.id)})) reset()
          }}>Confirmar exclusão</button>
            <button aria-label="Cancelar" onClick={()=>ask('')}><X/></button></>:<>
            <button aria-label={'Editar '+item.name} title="Editar" onClick={()=>reset(item)}><Pencil/></button>
            <button aria-label={'Excluir '+item.name} title="Excluir" onClick={()=>remove(item.id)}><Trash2/></button>
          </>}
        </div>)}
      </div>
    </div>
  }
  return <div className="roster-directory">{column('members')}{column('roles')}</div>
}
