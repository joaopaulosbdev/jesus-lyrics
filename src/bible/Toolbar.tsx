import {useEffect,useRef,useState} from 'react'
import {ChevronDown,Heart,History,Search,Upload,X} from 'lucide-react'
import {saveCatalog} from '../database/catalog'
import {readBible} from './import'
import {findVerses,keyOf,place,type Place} from './selection'
import type {Editions} from './editions'
import type {Verse} from './verses'

type Props={rows:Verse[],editions:Editions['editions'],favorites:Place[],history:Place[],
  go:(p:Place)=>void,verses:Verse[],update:(rows:Verse[])=>void}

export function Toolbar({rows,editions,favorites,history,go,verses,update}:Props){
  const [panel,open]=useState('')
  const [query,search]=useState('')
  const [name,rename]=useState('')
  const [busy,setBusy]=useState(false)
  const [error,setError]=useState('')
  const toolbar=useRef<HTMLDivElement>(null)
  const input=useRef<HTMLInputElement>(null)
  const results=panel==='search'?findVerses(rows,query):[]
  const list=panel==='favorites'?favorites:history
  const toggle=(id:string)=>open(panel===id?'':id)
  const choose=(p:Place)=>{go(p);open('');search('');input.current?.blur()}

  useEffect(()=>{
    function outside(e:PointerEvent){
      if(!toolbar.current?.contains(e.target as Node)) open('')
    }
    function key(e:KeyboardEvent){
      if(e.key==='Escape'&&panel){e.stopPropagation();open('');search('');input.current?.blur();return}
      if(e.altKey||e.ctrlKey||e.metaKey||e.target instanceof HTMLElement&&
        e.target.matches('input,textarea,select')||document.querySelector('dialog[open],[role=menu]')) return
      if(e.key==='/'||/^[a-zA-ZÀ-ÿ0-9]$/.test(e.key)&&!['b','l'].includes(e.key.toLowerCase())){
        if(e.key==='/') e.preventDefault()
        input.current?.focus()
      }
    }
    document.addEventListener('pointerdown',outside)
    document.addEventListener('keydown',key)
    return ()=>{
      document.removeEventListener('pointerdown',outside)
      document.removeEventListener('keydown',key)
    }
  },[panel])

  async function upload(file:File){
    const title=name.trim()||file.name.replace(/\.[^.]+$/,'').trim()
    setBusy(true);setError('');open('')
    try{
      if(editions.get(title)?.description) throw Error('Nome reservado para a edição integrada. Escolha outro nome na seta de importação.')
      const imported=await readBible(file,title)
      if(editions.has(title)&&!confirm('Substituir a tradução '+title+'?')) return
      await saveCatalog('bible',{name:title,verses:imported})
      update([...verses.filter(v=>v.translation!==title),...imported])
      choose(place(imported[0]));rename('')
    }catch(e){setError(String(e))}
    finally{setBusy(false)}
  }
  return <div className="bible-toolbar" ref={toolbar}>
    <div className="bible-search"><Search/>
      <input ref={input} type="search" placeholder="Buscar referência ou texto" aria-label="Buscar referência ou texto"
        value={query} onFocus={()=>open('search')} onChange={e=>{open('search');search(e.target.value)}}
        onKeyDown={e=>{if(e.key==='Enter'&&results.length) choose(place(results[0]))}}/>
      {!query&&<kbd>/</kbd>}
    </div>
    <button aria-label="Favoritos" title="Favoritos" aria-pressed={panel==='favorites'}
      onClick={()=>toggle('favorites')}><Heart/><span>Favoritos</span></button>
    <button aria-label="Histórico" title="Histórico" aria-pressed={panel==='history'}
      onClick={()=>toggle('history')}><History/><span>Histórico</span></button>
    <div className="bible-upload">
      <label title="Importar tradução em JSON, XML ou SQLite"><Upload/><span>{busy?'Importando…':'Importar'}</span>
        <input aria-label="Importar tradução" type="file" accept=".json,.xml,.sqlite,.sqlite3,.db" disabled={busy}
          onChange={e=>{const file=e.target.files?.[0];if(file) upload(file);e.target.value=''}}/></label>
      <button aria-label="Opções de importação" title="Definir nome da tradução" onClick={()=>toggle('import')}><ChevronDown/></button>
    </div>
    {panel==='import'&&<div className="bible-popup">
      <label>Nome da tradução<input value={name} placeholder="Usar nome do arquivo" onChange={e=>rename(e.target.value)}/></label>
      <small>Depois, clique em Importar e selecione o arquivo JSON, XML ou SQLite.</small>
    </div>}
    {panel==='search'&&query.trim()&&<div className="bible-popup">
      {results.map(v=><button key={keyOf(v)} onClick={()=>choose(place(v))}>
        <b>{keyOf(v)}</b><span className="truncate">{v.text}</span></button>)}
      {!results.length&&<p>Nenhum versículo encontrado nesta tradução.</p>}
    </div>}
    {(panel==='favorites'||panel==='history')&&<div className="bible-popup">
      {list.map(p=>{
        const v=editions.get(p.translation)?.rows.find(v=>v.book===p.book&&v.chapter===p.chapter&&v.verse===p.verse)
        return <button key={keyOf(p)} disabled={!v?.text} onClick={()=>choose(p)}>
          <b>{keyOf(p)}</b><span className="truncate">{v?.text||'Passagem indisponível'}</span></button>
      })}
      {!list.length&&<p>{panel==='favorites'?'Clique no coração para favoritar uma passagem.':'Nenhuma passagem exibida pela Bíblia.'}</p>}
    </div>}
    {error&&<button role="alert" onClick={()=>setError('')}>{error}<X/></button>}
  </div>
}
