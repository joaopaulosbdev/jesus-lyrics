import {useState} from 'react'

type Result={id:{videoId:string},snippet:{title:string,channelTitle:string}}

export function VideoSearch({choose}:{choose:(url:string)=>void}){
  const [results,setResults]=useState<Result[]>([])
  const [message,setMessage]=useState('')
  const [busy,setBusy]=useState(false)
  const key=import.meta.env.VITE_YOUTUBE_API_KEY
  if(!key) return null
  async function search(event:React.FormEvent<HTMLFormElement>){
    event.preventDefault()
    const q=String(new FormData(event.currentTarget).get('query')).trim()
    if(!q||busy) return
    setBusy(true)
    setMessage('')
    setResults([])
    const params=new URLSearchParams({part:'snippet',type:'video',videoEmbeddable:'true',q,key,maxResults:'5'})
    try{
      const response=await fetch('https://www.googleapis.com/youtube/v3/search?'+params,
        {signal:AbortSignal.timeout(10000)})
      if(!response.ok) throw Error()
      const {items}=await response.json()
      setResults(items)
      if(!items.length) setMessage('Nenhum vídeo encontrado.')
    }catch{
      setMessage('Busca indisponível. Verifique a internet, a chave e a cota da API.')
    }finally{setBusy(false)}
  }
  return <details>
    <summary>Buscar no YouTube</summary>
    <form onSubmit={search} className="flex gap-2 my-3">
      <input name="query" type="search" aria-label="Pesquisar vídeos" required/>
      <button disabled={busy}>Buscar</button>
    </form>
    {message&&<small>{message}</small>}
    {results.map(({id,snippet})=><button className="w-full my-1 text-left" key={id.videoId}
      onClick={()=>{choose('https://youtu.be/'+id.videoId);setResults([])}}>
      {snippet.title} · {snippet.channelTitle}
    </button>)}
  </details>
}
