import {useMemo,type ComponentProps} from 'react'
import {Library} from '../../library/Library'
import {Queue} from '../../playlist/Queue'
import {Output} from '../Output'
import {Slides} from '../Slides'
import type {useLayout} from '../layout'
import {useShare} from './bridge'

type Dock=ReturnType<typeof useLayout>['panel']
type LyricsProps={dock:Dock,library:ComponentProps<typeof Library>,slides:ComponentProps<typeof Slides>,center:boolean}

export function LinkedLyrics({dock,library,slides,center}:LyricsProps){
  const {songs,active,choose,project,create,newSong}=library
  const {title,subtitle,parts,at,playing,edit,enqueue,show}=slides
  function byId(id:number,callback:typeof choose){
    const song=songs.find(s=>s.id===id)
    if(song) callback(song)
  }
  useShare('Letras',{songs,active,title,subtitle,parts,at,playing,editable:!!edit},{
    choose:(id:number)=>byId(id,choose),project:(id:number)=>byId(id,project),create,newSong,edit,enqueue,
    show,configure:slides.configure,slide:slides.choose,present:slides.project
  })
  return <>
    {dock('Letras',<Library {...library}/>,songs.length)}
    {center&&<Slides {...slides}/>}
  </>
}

export function LinkedQueue({dock,...queue}:ComponentProps<typeof Queue>&{dock:Dock}){
  const {plan,position,titleFor,run,move,choose,open}=queue
  const titled=useMemo(()=>({...plan,items:plan.items.map(i=>({...i,title:titleFor(i)}))}),[plan,titleFor])
  useShare('Playlist',{plan:titled,position},{run,move,choose,open})
  return dock('Playlist',<Queue {...queue}/>,plan.items.length)
}

export function LinkedOutput(props:ComponentProps<typeof Output>){
  const {previous,next,blackout,clean,stop,stopMedia,editTheme,...state}=props
  const away=useShare('Prévia',state,{previous,next,blackout,clean,stop,stopMedia,editTheme})
  return away?null:<Output {...props}/>
}
