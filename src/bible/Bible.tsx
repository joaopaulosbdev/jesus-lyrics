import {mirror} from '../transfer/persistence'
import {useEffect,useMemo,useState,type ReactNode} from 'react'
import type {Reading} from '../projection/settings/preferences'
import {passage,type Passage,type Verse} from './verses'
import {caption,indexBooks,keyOf,place,type Place} from './selection'
import type {Editions} from './editions'
import {Toolbar} from './Toolbar'
import {Navigator} from './Navigator'
import {Heart,ListPlus,Play,BookOpen,Settings2} from 'lucide-react'
import './bible.css'
import './navigation.css'

type Props={queue?:ReactNode,configure:()=>void,library:Editions,verses:Verse[],playing?:Verse,update:(rows:Verse[])=>void,
  show:(p:Passage)=>void,add:(p:Passage)=>void,reading:Reading}

function useSaved<T,>(key:string,initial:T){
  const name='jesus-lyrics.bible.'+key
  function read():T{
    try{return JSON.parse(localStorage.getItem(name)??'null')??initial}catch{return initial}
  }
  const [value,save]=useState<T>(read)
  useEffect(()=>{
    const reload=()=>save(read())
    window.addEventListener('jl-restored',reload)
    return ()=>window.removeEventListener('jl-restored',reload)
  },[name])
  useEffect(()=>{
    localStorage.setItem(name,JSON.stringify(value))
    if(key==='stage'||key==='selection') mirror()
  },[value,name,key])
  return [value,save] as const
}

export function Bible(props:Props){
  const {library:{loading,error,editions}}=props
  const [selection,saveSelection]=useSaved<Partial<Place>>('selection',{})
  const [unavailable,warn]=useState<Verse>()
  function go(next:Partial<Place>){warn(undefined);saveSelection(next)}
  const [favorites,saveFavorites]=useSaved<Place[]>('favorites',[])
  const [history,saveHistory]=useSaved<Place[]>('history',[])
  const [other,setOther]=useSaved('stage','')
  const [only,setOnly]=useState(props.reading.bible?.only??false)
  useEffect(()=>setOnly(props.reading.bible?.only??false),[props.reading.bible?.only])
  const version=editions.get(selection.translation??'')??editions.values().next().value
  const catalog=useMemo(()=>indexBooks(version?.rows??[]),[version])
  const stage=editions.get(other)
  const second=useMemo(()=>indexBooks(stage?.rows??[]),[stage])
  const book=catalog.has(selection.book!)?selection.book!:catalog.keys().next().value!
  const chapters=catalog.get(book)
  const chapter=chapters?.has(selection.chapter!)?selection.chapter!:chapters?.keys().next().value!
  const lines=chapters?.get(chapter)??[]
  const first=lines.find(v=>v.verse===selection.verse)??lines.find(v=>v.text)
  useEffect(()=>{
    const v=props.playing
    if(!v||!editions.has(v.translation)||first&&keyOf(first)===keyOf(v)) return
    const entry=place(v)
    go(entry)
    saveHistory(list=>[entry,...list.filter(i=>keyOf(i)!==keyOf(entry))].slice(0,50))
  },[props.playing,editions])
  useEffect(()=>{
    const active=document.querySelector('.chapter-text [aria-current=true]')
    if(!active) return
    const reveal=()=>{
      const box=active.parentElement!.getBoundingClientRect(),item=active.getBoundingClientRect()
      if(item.top<box.top||item.bottom>box.bottom) active.scrollIntoView({block:'center'})
    }
    const observer=new ResizeObserver(reveal)
    observer.observe(active.parentElement!)
    return ()=>observer.disconnect()
  },[first,loading])
  if(loading) return <section className="panel">Carregando Bíblia…</section>
  if(!version||!first||!chapters) return <section className="panel" role="alert">{error}</section>
  const {name,rows,description}=version
  const start=first.verse
  const end=lines.find(v=>v.verse===selection.last&&v.verse>=start)?.verse??start
  const range=lines.filter(v=>v.verse>=start&&v.verse<=end)
  const mark=place(first,end)
  const rest=(list:Place[])=>list.filter(item=>keyOf(item)!==keyOf(mark))
  const saved=rest(favorites).length!==favorites.length
  const alternate=second.get(book)?.get(chapter)?.filter(v=>v.text)??[]
  const absent=[props.reading.bible?.second,props.reading.bible?.third].filter(id=>id&&id!==name&&
    !range.every(v=>editions.get(id)?.rows.some(w=>w.book===book&&w.chapter===chapter&&w.verse===v.verse&&w.text)))
  const missing=range.some(v=>!v.text)
  const fallback=stage&&range.some(v=>!alternate.some(w=>w.verse===v.verse))
  const options=[...editions.values()].map(v=><option value={v.name} key={v.name}>
    {v.name}{v.description?' · '+v.description:''}</option>)

  function select(v:Verse,extend=false){
    if(extend&&first) go(place(v.verse<start?v:first,Math.max(start,v.verse)))
    else go(place(v))
  }
  function project(selected:Verse[]){
    if(selected.some(v=>!v.text)) return
    const entry=place(selected[0],selected.at(-1)!.verse)
    saveHistory([entry,...history.filter(i=>keyOf(i)!==keyOf(entry))].slice(0,50))
    props.show(passage(selected,alternate,only,props.reading,stage?.name,editions))
  }
  const change=(translation:string)=>{
    const target=editions.get(translation)!
    const available=new Set(target.rows.filter(v=>v.book===book&&v.chapter===chapter&&v.text).map(v=>v.verse))
    if(range.every(v=>available.has(v.verse))) go({...mark,translation})
    else warn(target.rows[0])
  }
  return <>
    <section className="reader" data-preview={props.reading.bible?.preview} aria-label="Leitura bíblica">
      <div className="chapter-head"><BookOpen/><h1>{caption(mark)}</h1>
        <button aria-pressed={saved} aria-label={saved?'Remover dos favoritos':'Favoritar passagem'}
          onClick={()=>saveFavorites(saved?rest(favorites):[mark,...favorites])}>
          <Heart fill={saved?'currentColor':'none'}/></button>
        <button aria-label="Configurar Bíblia" title="Configurar Bíblia" onClick={props.configure}><Settings2/></button>
      </div>
      <select aria-label="Tradução pública" value={name} onChange={e=>change(e.target.value)}>{options}</select>
      {unavailable&&<div role="alert">Passagem indisponível em {unavailable.translation}.
        <button onClick={()=>go(place(unavailable))}>Abrir {caption(place(unavailable))} nessa versão</button>
      </div>}
      <div className="chapter-text" style={{fontSize:(props.reading.bible?.readerSize??15)+'px'}}>
        {lines.map(v=><button key={v.verse} disabled={!v.text} aria-current={v.verse>=start&&v.verse<=end}
          onClick={e=>select(v,e.shiftKey)} onDoubleClick={()=>project([v])}>
          <b>{v.verse}</b><span>{v.text||'Sem texto nesta edição'}</span></button>)}
      </div>
      {props.queue}
      <div className="reader-controls">
        {description&&<small>Domínio público · {description}</small>}
        {!!absent.length&&!only&&<small>Sem texto paralelo em {absent.join(', ')} para parte da seleção.</small>}
        {error&&<small role="alert">{error}</small>}
        {missing?<small role="alert">Há versículo sem texto nesta edição. Escolha outra passagem ou tradução.</small>:
          fallback&&<small>Referências ausentes no palco usarão a tradução pública.</small>}
        <div className="reader-pair">
          <label>Palco<select aria-label="Tradução do palco" value={stage?.name??''} onChange={e=>setOther(e.target.value)}>
            <option value="">Mesma tradução</option>{options}</select></label>
          <label>Até o versículo<select value={end} onChange={e=>go({...mark,last:+e.target.value})}>
            {lines.filter(v=>v.verse>=start).map(v=><option key={v.verse} disabled={!v.text}>{v.verse}</option>)}
          </select></label>
        </div>
        <label><input type="checkbox" checked={only} onChange={e=>setOnly(e.target.checked)}/>Somente referência</label>
        <div className="actions">
          <button className="primary" data-present="true" title="Exibir passagem (Enter)" disabled={missing}
            onClick={()=>project(range)}><Play fill="currentColor"/>Exibir passagem</button>
          <button title="Adicionar à playlist" aria-label="Adicionar à playlist" disabled={missing}
            onClick={()=>props.add(passage(range,alternate,only,props.reading,stage?.name,editions))}><ListPlus/></button>
        </div>
      </div>
    </section>
    <section className="bible-nav" aria-label="Navegação bíblica">
      <Toolbar {...{editions,rows,favorites,history,go,verses:props.verses,update:props.update}}/>
      <Navigator options={props.reading.bible} {...{catalog,book,chapters,chapter,start,end,lines,select,project}}
        locate={(book,chapter)=>go({translation:name,book,chapter})}/>
    </section>
  </>
}
