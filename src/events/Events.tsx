import {useEffect,useRef,useState} from 'react'
import {invoke,isTauri} from '@tauri-apps/api/core'
import {Pencil,Trash2} from 'lucide-react'
import {saveCatalog} from '../database/catalog'
import {storeFile} from '../themes/theme'
import {days,minute,type WeeklyEvent} from './schedule'

type Props={events:WeeklyEvent[],current?:WeeklyEvent,update:(events:WeeklyEvent[])=>void}
function blank(){
  return {name:'',time:'',day:new Date().getDay(),id:'',asset:'',since:0}
}

export async function storeImage(file:File){
  if(!['image/png','image/jpeg','image/webp'].includes(file.type)||file.size>16*1024*1024)
    throw Error('Use uma imagem PNG, JPEG ou WebP de até 16 MB.')
  try{
    if(!isTauri()) return await storeFile(file)
    const image=new Image()
    image.src=URL.createObjectURL(file)
    try{await image.decode()}finally{URL.revokeObjectURL(image.src)}
  }catch{throw Error('Não foi possível abrir a imagem. Escolha outro arquivo.')}
  return invoke<string>('store_event_image',new Uint8Array(await file.arrayBuffer()))
}

export function Events({events,current,update}:Props){
  const [draft,setDraft]=useState(blank)
  const [folder,setFolder]=useState('')
  const [error,setError]=useState('')
  const [busy,setBusy]=useState(false)
  const [confirm,setConfirm]=useState('')
  const picker=useRef<HTMLInputElement>(null)
  useEffect(()=>{
    if(isTauri()) invoke<string>('event_folder').then(setFolder).catch(e=>setError(String(e)))
  },[])
  function reset(next=blank()){
    if(picker.current) picker.current.value=''
    setDraft(next);setError('');setConfirm('')
  }
  async function save(remove?:string){
    setBusy(true);setError('')
    try{
      let rows=events.filter(row=>row.id!==(remove||draft.id))
      if(!remove){
        const {day,time,id}=draft
        if(rows.some(row=>row.day===day&&row.time===time))
          throw Error('Já existe um evento nesse dia e horário.')
        const file=picker.current?.files?.[0]
        const asset=file?await storeImage(file):draft.asset
        if(!asset) throw Error('Escolha uma imagem para o evento.')
        const same=events.find(row=>row.id===id&&row.time===time&&row.day===day)
        rows.push({...draft,id:id||crypto.randomUUID(),name:draft.name.trim(),asset,since:same?.since??minute()})
        rows.sort((a,b)=>a.day-b.day||a.time.localeCompare(b.time))
      }
      await saveCatalog('events',rows)
      update(rows);reset()
    }catch(e){setError(e instanceof Error?e.message:String(e))}
    finally{setBusy(false)}
  }
  return <section className="panel">
    <h1>Eventos semanais</h1>
    <p>Vale o evento mais recente até o início do próximo. Se o horário de hoje já passou, o fundo entra ao salvar. Letras e mídias têm prioridade.</p>
    <strong>{current?'Fundo atual · '+current.name:'Nenhum evento iniciado'}</strong>
    <form onSubmit={e=>{e.preventDefault();void save()}}>
      <fieldset disabled={busy} className="grid gap-3 min-w-0">
        <label>Nome do evento<input required value={draft.name}
          onChange={e=>setDraft({...draft,name:e.target.value})}/></label>
        <div className="pair">
          <label>Dia da semana<select value={draft.day} onChange={e=>setDraft({...draft,day:+e.target.value})}>
            {days.map((day,i)=><option value={i} key={i}>{day}</option>)}</select></label>
          <label>Horário do evento<input required type="time" value={draft.time}
            onChange={e=>setDraft({...draft,time:e.target.value})}/></label>
        </div>
        <label>Papel de parede do evento<input type="file" ref={picker} required={!draft.asset}
          accept="image/png,image/jpeg,image/webp"/></label>
        <small>{draft.asset?'Deixe o arquivo em branco para manter a imagem. ':'PNG, JPEG ou WebP de até 16 MB. '}
          {folder&&'Pasta das cópias locais: '+folder}</small>
        <div className="actions">
          <button disabled={!draft.name.trim()||!draft.time} className="primary">Salvar evento</button>
          {draft.id&&<button type="button" onClick={()=>reset()}>Cancelar edição</button>}
        </div>
      </fieldset>
    </form>
    {error&&<p role="alert">{error}</p>}
    <h2>Agenda semanal</h2>
    {!events.length&&<small>Nenhum evento cadastrado.</small>}
    {events.map(row=><div className="cue flex-wrap" key={row.id} aria-current={current?.id===row.id}>
      <div className="flex-1 min-w-0"><strong>{row.name}</strong>
        <small className="block">{days[row.day]} · {row.time}</small></div>
      {confirm===row.id?<div className="actions">
        <button disabled={busy} onClick={()=>save(row.id)}>Confirmar exclusão</button>
        <button disabled={busy} onClick={()=>setConfirm('')}>Cancelar</button>
      </div>:<>
        <button disabled={busy} aria-label={'Editar '+row.name} onClick={()=>reset(row)}><Pencil/></button>
        <button disabled={busy} aria-label={'Excluir '+row.name} onClick={()=>setConfirm(row.id)}><Trash2/></button>
      </>}
    </div>)}
  </section>
}
