import {useMemo,useState,type RefObject} from 'react'
import {Plus,Search,Music2,FileUp} from 'lucide-react'
import {normalize,type Draft,type Song} from './songs'
import {importSong} from './import'
import './library.css'

type Props={songs:Song[],active:number,choose:(song:Song)=>void,project:(song:Song)=>void,create:(draft:Draft)=>void,
  search:RefObject<HTMLInputElement|null>,picker:RefObject<HTMLInputElement|null>,newSong:()=>void}

export function Library({songs,active,choose,project,create,search,picker,newSong}:Props){
  const [query,setQuery]=useState('')
  const [busy,setBusy]=useState(false)
  const [error,setError]=useState('')
  async function load(input:HTMLInputElement){
    const file=input.files?.[0]
    if(!file) return
    input.value=''
    setBusy(true)
    setError('')
    try{
      const draft=await importSong(file)
      setQuery('')
      create(draft)
    }catch(e){
      setError(e instanceof Error?e.message:'Não foi possível ler o arquivo.')
    }finally{setBusy(false)}
  }
  const index=useMemo(()=>songs.map(song=>({
    song,title:normalize(song.title),lyrics:normalize(song.lyrics)
  })).sort((a,b)=>a.title.localeCompare(b.title,'pt-BR')),[songs])
  const term=normalize(query)
  const matches=index.filter(row=>row.title.includes(term)||row.lyrics.includes(term))
  return <section className="library" aria-label="Biblioteca de músicas">
    <div className="search"><Search/>
      <input ref={search} type="search" aria-label="Buscar por título ou trecho" placeholder="Título ou trecho"
        value={query} onChange={e=>setQuery(e.target.value)}/>
      {!query&&<kbd>Ctrl F</kbd>}
    </div>
    <div className="library-tools">
      <button disabled={busy} onClick={()=>{setError('');newSong()}}><Plus/>Nova música</button>
      <input ref={picker} type="file" hidden aria-label="Importar letra" accept=".txt,.pptx"
        disabled={busy} onChange={e=>load(e.currentTarget)}/>
      <button disabled={busy} aria-label="Importar TXT ou PPTX" title="Importar TXT ou PPTX"
        onClick={()=>picker.current?.click()}><FileUp/></button>
    </div>
    {busy&&<small>Lendo arquivo…</small>}
    {error&&<p role="alert">{error}</p>}
    <div className="song-list">
    {!matches.length&&<small>Nenhuma música encontrada.</small>}
    {matches.map(({song})=>
      <button className="entry" key={song.id} aria-current={song.id===active}
        onClick={()=>choose(song)} onDoubleClick={()=>project(song)} title="Dois cliques para projetar">
        <Music2/><div className="min-w-0">
          <p className="truncate">{song.title}</p>
          {song.artist&&<small className="block truncate">{song.artist}</small>}
        </div>
      </button>)}
    </div>
  </section>
}
