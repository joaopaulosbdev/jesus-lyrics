import {mirror} from '../transfer/persistence'
import {useEffect,useState} from 'react'

const key='jesus-lyrics.youtube.filter'
const available=()=>'__JL_YOUTUBE_FILTER__' in window

export function filterEnabled(){
  return available()&&localStorage.getItem(key)!=='off'
}

export function useYouTubeFilter(){
  const [enabled,setEnabled]=useState(filterEnabled)
  useEffect(()=>{
    const read=()=>setEnabled(filterEnabled())
    window.addEventListener('storage',read)
    window.addEventListener('jl-restored',read)
    return ()=>{
      window.removeEventListener('storage',read)
      window.removeEventListener('jl-restored',read)
    }
  },[])
  const option=available()&&<div className="youtube-option">
    <label className="flex items-center gap-2">
      <input type="checkbox" checked={enabled} onChange={e=>{
        const on=e.target.checked
        localStorage.setItem(key,on?'on':'off')
        if(document.querySelector('.topbar')) mirror()
        setEnabled(on)
      }}/>
      Bloquear anúncios do YouTube
    </label>
    <small>Experimental · O YouTube proíbe esse bloqueio no player incorporado.
      A reprodução pode falhar ou ainda exibir anúncios.</small>
  </div>
  return {enabled,option}
}
