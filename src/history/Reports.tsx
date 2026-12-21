import {Floating} from '../control/windows/Floating'
import {useEffect,useMemo,useState} from 'react'
import {AudioLines,CalendarDays,ChartNoAxesColumn,ChevronLeft,ChevronRight,Download,
  History,Music2,Search} from 'lucide-react'
import {readHistory,type Entry} from './history'
import {dateTime,exportCsv,origin,periods,range,summarize,type View} from './report'
import './reports.css'

type Props={initial:View,revision:number,close:()=>void}
const limit=25

function SongName({song}:{song:Entry}){
  return <td><strong>{song.title}</strong>{song.artist&&<small>{song.artist}</small>}</td>
}

export function Reports({initial,revision,close}:Props){
  const [view,show]=useState(initial)
  const [period,choose]=useState('all')
  const [{start,end},dates]=useState(range('all'))
  const [query,search]=useState('')
  const [entries,load]=useState<Entry[]>([])
  const [busy,wait]=useState(true)
  const [error,fail]=useState('')
  const [page,go]=useState(0)
  const invalid=!!end&&start>end
  useEffect(()=>{
    let current=true
    load([]);fail('');wait(!invalid)
    if(!invalid) readHistory(start,end).then(result=>{
      if(current) load(result)
    }).catch(()=>{if(current) fail('Não foi possível consultar o histórico.')})
      .finally(()=>{if(current) wait(false)})
    return ()=>{current=false}
  },[start,end,revision,invalid])
  const data=useMemo(()=>summarize(entries,query),[entries,query])
  const {ranking,matches,days}=data
  const history=view==='history'
  const total=history?matches.length:ranking.length
  const offset=page*limit
  function setRange(period:string,value=range(period)){
    choose(period);dates(value);go(0)
  }
  return <Floating title="Músicas tocadas" kind="reports" width={960} height={740} close={close}>
    <div className="report-head">
      <div className="report-icon"><ChartNoAxesColumn/></div>
      <div><h1 id="report-title">Músicas tocadas</h1><small>Relatório de uso da biblioteca</small></div>
      <button className="primary" disabled={busy||invalid||!total} onClick={()=>exportCsv(view,data)}>
        <Download/>Exportar CSV</button>
    </div>
    <div className="report-filter">
      <label>Período<select value={period} onChange={e=>setRange(e.target.value)}>
        {Object.entries(periods).map(([k,title])=><option value={k} key={k}>{title}</option>)}
      </select></label>
      <label>Data inicial<input type="date" value={start}
        onChange={e=>setRange('custom',{start:e.target.value,end})}/></label>
      <label>Data final<input type="date" value={end}
        onChange={e=>setRange('custom',{end:e.target.value,start})}/></label>
      <label>Buscar<div className="report-search"><Search/>
        <input type="search" placeholder="Música ou artista" value={query}
          onChange={e=>{search(e.target.value);go(0)}}/></div></label>
    </div>
    {invalid||error?<p className="report-message" role="alert">
      {invalid?'A data inicial deve ser anterior ou igual à data final.':error}</p>:<>
      <div className="report-stats">
        <div><AudioLines/><strong>{matches.length}</strong> {matches.length===1?'projeção':'projeções'}</div>
        <div><Music2/><strong>{ranking.length}</strong> {ranking.length===1?'música diferente':'músicas diferentes'}</div>
        <div><CalendarDays/><strong>{days}</strong> {days===1?'dia':'dias'} com projeção</div>
      </div>
      <div className="report-tabs">
        <button aria-pressed={history} onClick={()=>{show('history');go(0)}}><History/>Histórico</button>
        <button aria-pressed={!history} onClick={()=>{show('ranking');go(0)}}><ChartNoAxesColumn/>Mais tocadas</button>
      </div>
      {busy?<p className="report-message" role="status">Consultando histórico…</p>:
        !total?<div className="report-message"><History/><strong>Nenhuma projeção encontrada</strong>
          <small>{query||start||end?'Confira o período e a busca.':'As músicas aparecem aqui quando entram em apresentação.'}</small>
        </div>:<>
          <div className="report-list" key={[view,page,start,end,query].join('|')}>
            <table aria-label={history?'Histórico de projeções':'Músicas mais tocadas'}>
              <thead><tr>{(history?['Data e hora','Música e artista','Origem']:
                ['Posição','Música e artista','Projeções','Última projeção']).map(h=><th key={h}>{h}</th>)}</tr></thead>
              <tbody>{history?matches.slice(offset,offset+limit).map(entry=>
                <tr key={entry.id}><td>{dateTime(entry.playedAt)}</td>
                  <SongName song={entry}/><td>{origin(entry)}</td></tr>):
                ranking.slice(offset,offset+limit).map(({last,count},i)=>
                  <tr key={last.songId}><td>#{offset+i+1}</td><SongName song={last}/>
                    <td><div className="report-count"><b>{count}</b>
                      <div><i style={{width:100*count/ranking[0].count+'%'}}/></div></div></td>
                    <td>{dateTime(last.playedAt)}</td></tr>)}</tbody>
            </table>
          </div>
          <div className="report-pages">
            <small>{history?'Mais recentes primeiro':'Ordem por frequência de uso'}</small>
            <small>{offset+1}–{Math.min(total,offset+limit)} de {total}</small>
            <button aria-label="Página anterior" disabled={!page} onClick={()=>go(page-1)}><ChevronLeft/></button>
            <button aria-label="Próxima página" disabled={offset+limit>=total} onClick={()=>go(page+1)}><ChevronRight/></button>
          </div>
        </>}
    </>}
  </Floating>
}
