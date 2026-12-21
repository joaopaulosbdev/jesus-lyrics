import {Floating} from '../control/windows/Floating'
import {useState} from 'react'
import {saveSong,slidesOf,type Draft,type Song} from './songs'

type Props={song:Draft,onSave:(song:Song)=>void,close:()=>void}

export function Editor({song,onSave,close}:Props){
  const [draft,setDraft]=useState(song)
  const [busy,setBusy]=useState(false)
  const [error,setError]=useState('')
  const valid=draft.title.trim()&&slidesOf(draft.lyrics).every(slide=>slide.text)
  function field(key:'title'|'artist'|'lyrics'|'notes'){
    return {value:draft[key],onChange:(e:React.ChangeEvent<HTMLInputElement|HTMLTextAreaElement>)=>
      setDraft({...draft,[key]:e.target.value})}
  }
  async function submit(event:React.FormEvent){
    event.preventDefault()
    if(!valid||busy) return
    setBusy(true)
    try{
      onSave(await saveSong({...draft,title:draft.title.trim(),lyrics:draft.lyrics.trim(),
        artist:draft.artist.trim(),notes:draft.notes.trim()}))
    }catch(e){
      setError('Não foi possível salvar. '+String(e))
      setBusy(false)
    }
  }
  return <Floating title={draft.id?'Editar música':'Nova música'} close={close} busy={busy} kind="song-editor" height={660}>
    <form onSubmit={submit}>
      <div className="grid grid-cols-2 gap-4">
        <label>Título<input required autoFocus {...field('title')}/></label>
        <label>Artista<input {...field('artist')}/></label>
      </div>
      <div><label htmlFor="lyrics">Letra</label>
        <textarea id="lyrics" required rows={8} placeholder={'[Verso 1]\nPrimeira parte\n\n[Refrão]\nSegunda parte'}
          {...field('lyrics')}/></div>
      <small>Separe os slides com uma linha em branco. Use [Refrão] ou [Verso] em uma linha própria para nomeá-los.</small>
      <label>Notas de palco<textarea rows={2} placeholder="Cifras e orientações privadas" {...field('notes')}/></label>
      {error&&<p role="alert">{error}</p>}
      <div className="flex gap-3 justify-end">
        <button type="button" disabled={busy} onClick={close}>Cancelar</button>
        <button className="primary" disabled={busy||!valid}>{busy?'Salvando…':'Salvar'}</button>
      </div>
    </form>
  </Floating>
}
