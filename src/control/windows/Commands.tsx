import {useState} from 'react'
import {importSong} from '../../library/import'
import {normalize,type Song,type Draft} from '../../library/songs'
import {type useTools} from './tools'

type Props={tools:ReturnType<typeof useTools>,songs:Song[],choose:(row:Song)=>void,edit:(row:Draft)=>void,
  open:(target:'stage'|'projection')=>void,black:boolean,clear:boolean,idle:boolean,blackout:()=>void,clean:()=>void}

function Import({accept}:{accept:(draft:Draft)=>void}){
  const [error,fail]=useState('')
  return <section className="panel">
    <label>Selecione uma letra para revisar antes de salvar
      <input type="file" accept=".txt,.pptx" onChange={async e=>{
        const f=e.currentTarget.files?.[0]
        e.currentTarget.value=''
        if(!f) return
        try{accept(await importSong(f))}catch(e){fail(e instanceof Error?e.message:'Falha ao importar letra.')}
      }}/>
    </label>
    {error&&<p role="alert">{error}</p>}
  </section>
}

function Search({songs,choose}:Pick<Props,'songs'|'choose'>){
  const [query,change]=useState('')
  const term=normalize(query)
  const rows=songs.filter(row=>normalize(row.title+' '+row.lyrics).includes(term))
  return <section className="panel">
    <input autoFocus type="search" aria-label="Título ou trecho" placeholder="Título ou trecho"
      value={query} onChange={e=>change(e.target.value)}/>
    {rows.map(song=><button key={song.id} onClick={()=>choose(song)}>{song.title} {song.artist}</button>)}
    {!rows.length&&<small>Nenhuma música encontrada.</small>}
  </section>
}

export function Commands({tools,songs,choose,edit,open,black,clear,idle,blackout,clean}:Props){
  const {wrap,close}=tools
  return <>
    {wrap('search',<Search songs={songs} choose={row=>{close('search');choose(row)}}/>,470,470)}
    {wrap('import',<Import accept={row=>{close('import');edit(row)}}/>,470,220)}
    {wrap('projection',<section className="panel"><button className="primary" onClick={()=>open('projection')}>
      Abrir saída do público</button></section>,370,152)}
    {wrap('stage',<section className="panel"><button className="primary" onClick={()=>open('stage')}>
      Abrir monitor do palco</button></section>,370,152)}
    {wrap('clean',<section className="panel"><button disabled={idle} aria-pressed={clear} onClick={clean}>
      {clear?'Restaurar texto':'Ocultar texto'}</button></section>,370,152)}
    {wrap('black',<section className="panel"><button aria-pressed={black} onClick={blackout}>
      {black?'Restaurar imagem':'Ativar tela preta'}</button></section>,370,152)}
  </>
}
