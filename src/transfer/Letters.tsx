import {useMemo,useState} from 'react'
import {Download,FileUp} from 'lucide-react'
import {type Song,normalize,slidesOf} from '../library/songs'
import {message} from './files'
import {exportBatch,inspect,parseBatch,saveBatch,type Row} from './batch'

type Props={songs:Song[],setSongs:(value:Song[])=>void}
function toggle<T>(rows:Set<T>,key:T,on:boolean){
  const next=new Set(rows)
  if(on) next.add(key)
  else next.delete(key)
  return next
}

export function ImportLetters({songs,setSongs}:Props){
  const [rows,load]=useState<Row[]>([])
  const [busy,wait]=useState(false)
  const [selection,choose]=useState(new Set<number>())
  const [error,fail]=useState('')
  const [result,report]=useState('')
  const items=useMemo(()=>inspect(rows,songs),[rows,songs])
  const selected=items.flatMap(({song,state},i)=>song&&state!=='Repetida'&&selection.has(i)?[song]:[])
  const fresh=items.flatMap(({state},i)=>state==='Nova'?[i]:[])
  async function read(files:File[]){
    wait(true);fail('');report('');load([])
    try{
      const data=await parseBatch(files)
      load(data)
      choose(new Set(inspect(data,songs).flatMap(({state},i)=>state==='Nova'?[i]:[])))
    }catch(e){fail(message(e))}
    finally{wait(false)}
  }
  async function save(){
    wait(true);fail('')
    try{
      setSongs(await saveBatch(selected))
      report(selected.length===1?'1 letra importada.':selected.length+' letras importadas.')
      load([]);choose(new Set())
    }catch(e){fail(message(e))}
    finally{wait(false)}
  }
  return <section className="panel transfer">
    <p>Selecione vários arquivos TXT e PPTX, um ZIP de letras em TXT ou uma cópia JSON do Jesus Lyrics.</p>
    <label className="transfer-pick"><FileUp/>{busy?'Processando…':'Selecionar arquivos'}
      <input type="file" multiple disabled={busy} accept=".txt,.pptx,.json,.zip" aria-label="Arquivos de letras"
        onChange={e=>{
          const list=Array.from(e.target.files??[])
          e.target.value=''
          if(list.length) void read(list)
        }}/>
    </label>
    {!!items.length&&<>
      <div className="transfer-tools"><strong>{selected.length} de {items.length} selecionadas</strong>
        <button disabled={busy} onClick={()=>choose(new Set(fresh))}>Só novas</button>
        <button disabled={busy} onClick={()=>choose(new Set())}>Limpar seleção</button>
      </div>
      <div className="transfer-list">
        {items.map(({source,song,error,state},i)=><label key={i}>
          <input type="checkbox" checked={selection.has(i)&&state!=='Repetida'} aria-label={song?.title??source}
            disabled={busy||!song||state==='Repetida'} onChange={e=>choose(toggle(selection,i,e.target.checked))}/>
          <div><strong>{song?.title??source}</strong>
            <small>{error||[song?.artist,source,song&&slidesOf(song.lyrics).length+' slides'].filter(Boolean).join(' · ')}</small>
          </div>
          <small data-new={state==='Nova'}>{state}</small>
        </label>)}
      </div>
      <p>Repetidas são ignoradas. Se marcar “Mesmo título”, a outra versão será mantida como uma nova letra.</p>
      <button className="primary" disabled={busy||!selected.length} onClick={save}>Importar selecionadas</button>
    </>}
    {error&&<p role="alert">{error}</p>}
    {result&&<p role="status">{result}</p>}
  </section>
}

export function ExportLetters({songs}:Pick<Props,'songs'>){
  const [selection,choose]=useState(()=>new Set(songs.map(s=>s.id)))
  const [query,find]=useState('')
  const [txt,change]=useState(false)
  const [notes,toggleNotes]=useState(false)
  const [status,report]=useState('')
  const [error,fail]=useState('')
  const selected=songs.filter(s=>selection.has(s.id))
  const shown=songs.filter(s=>normalize(s.title+' '+s.artist).includes(normalize(query)))
  function send(){
    try{
      exportBatch(selected,txt,notes)
      fail('');report('Arquivo gerado com '+selected.length+' letra(s).')
    }catch(e){report('');fail(message(e))}
  }
  return <section className="panel transfer">
    <label>Formato<select value={txt?'txt':'json'} onChange={e=>change(e.target.value==='txt')}>
      <option value="json">Jesus Lyrics · JSON com títulos, artistas e letras</option>
      <option value="txt">Arquivos TXT · um por letra em ZIP</option>
    </select></label>
    {!txt?<label><input type="checkbox" checked={notes} onChange={e=>toggleNotes(e.target.checked)}/>
      Incluir notas privadas de palco</label>:<p>O TXT contém a letra e suas seções. O nome do arquivo vem do título.</p>}
    <input type="search" aria-label="Filtrar letras" placeholder="Filtrar por título ou artista"
      value={query} onChange={e=>find(e.target.value)}/>
    <div className="transfer-tools"><strong>{selected.length} de {songs.length} selecionadas</strong>
      <button onClick={()=>choose(new Set(shown.map(s=>s.id)))}>{query?'Só resultados':'Selecionar todas'}</button>
      <button onClick={()=>choose(new Set())}>Limpar seleção</button>
    </div>
    <div className="transfer-list">
      {shown.map(s=><label key={s.id}>
        <input type="checkbox" checked={selection.has(s.id)} aria-label={s.title}
          onChange={e=>choose(toggle(selection,s.id,e.target.checked))}/>
        <div><strong>{s.title}</strong>{s.artist&&<small>{s.artist}</small>}</div>
        <small>{slidesOf(s.lyrics).length} slides</small>
      </label>)}
      {!shown.length&&<p>Nenhuma letra encontrada.</p>}
    </div>
    {status&&<p role="status">{status}</p>}
    {error&&<p role="alert">{error}</p>}
    <button className="primary" disabled={!selected.length} onClick={send}><Download/>Exportar</button>
  </section>
}
