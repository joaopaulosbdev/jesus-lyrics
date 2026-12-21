import {useState} from 'react'
import {types,type Item,type Kind} from './items'
import type {Song} from '../library/songs'
import type {Theme} from '../themes/theme'
import {storeFile} from '../themes/theme'
import {youtubeId} from '../media/channel'

type Props={songs:Song[],themes:Theme[],add:(item:Item)=>void,bible:()=>void}
export function NewItem({songs,themes,add,bible}:Props){
  const [type,change]=useState<Kind>('song')
  const [songId,pick]=useState(songs[0].id)
  const [text,setText]=useState('')
  const [theme,setTheme]=useState('')
  const [file,choose]=useState<File>()
  const [seconds,duration]=useState(180)
  const [busy,setBusy]=useState(false)
  const [error,setError]=useState('')
  const song=songs.find(s=>s.id===songId)
  const local=['audio','video','image'].includes(type)
  const video=youtubeId(text.trim())
  const valid=local?file:type==='youtube'?video:type==='song'?song:type==='countdown'||text.trim()
  async function append(){
    const item:Item={type,title:text.trim(),seconds,theme}
    if(type==='song'&&song){item.songId=song.id;item.title=song.title}
    if(type==='countdown') item.title=text.trim()||'Contagem regressiva'
    if(type==='youtube'){item.source=video;item.title='YouTube · '+video}
    setBusy(true);setError('')
    try{
      if(local&&file){
        if(!file.type.startsWith(type+'/')) throw Error('Arquivo incompatível.')
        item.source=await storeFile(file)
        item.title=file.name
      }
      add(item);setText('')
    }catch(e){setError(String(e))}
    finally{setBusy(false)}
  }
  return <>
    <div className="pair">
      <label>Tipo de item<select value={type} onChange={e=>{
        change(e.target.value as Kind);setText('');choose(undefined);setError('')
      }}>{Object.entries(types).map(([k,t])=><option key={k} value={k}>{t}</option>)}</select></label>
      {type!=='bible'&&<label>Duração estimada (s)<input type="number" min={1} value={seconds||''}
        onChange={e=>duration(+e.target.value)}/></label>}
      {type==='song'&&<label>Música<select value={songId} onChange={e=>pick(+e.target.value)}>
        {songs.map(s=><option key={s.id} value={s.id}>{s.title}</option>)}</select></label>}
      {local&&<label>Arquivo<input key={type} type="file" accept={type+'/*'} onChange={e=>choose(e.target.files?.[0])}/></label>}
      {type==='youtube'&&<label>URL do vídeo<input value={text} onChange={e=>setText(e.target.value)}/></label>}
      {!local&&!['song','youtube','bible'].includes(type)&&<label>
        {type==='countdown'?'Título opcional':'Texto do aviso'}<textarea value={text} onChange={e=>setText(e.target.value)}/></label>}
      {['song','notice','announcement','countdown'].includes(type)&&<label>Tema do item
        <select value={theme} onChange={e=>setTheme(e.target.value)}><option value="">Tema ativo</option>
          {themes.map(t=><option key={t.name}>{t.name}</option>)}</select></label>}
    </div>
    {type==='bible'?<button onClick={bible}>Escolher passagem na Bíblia</button>:
      <button disabled={!valid||!Number.isSafeInteger(seconds)||seconds<1||busy} onClick={append}>Adicionar item</button>}
    {error&&<p role="alert">{error}</p>}
  </>
}
