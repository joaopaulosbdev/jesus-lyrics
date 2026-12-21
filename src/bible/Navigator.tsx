import type {BibleStyle} from '../projection/settings/format'
import {useEffect,useRef} from 'react'
import {BookMarked,Hash,Layers} from 'lucide-react'
import {abbreviations} from './selection'
import {books,type Verse} from './verses'

type Chapters=Map<number,Verse[]>
type Props={options?:BibleStyle,catalog:Map<number,Chapters>,book:number,chapters:Chapters,chapter:number,
  start:number,end:number,lines:Verse[],select:(v:Verse,extend?:boolean)=>void,
  project:(rows:Verse[])=>void,locate:(book:number,chapter?:number)=>void}

function group(id:number){
  return [5,17,22,39,43,44,65,66].findIndex(end=>id<=end)
}

export function Navigator({options={},catalog,book,chapters,chapter,start,end,lines,select,project,locate}:Props){
  const ids=[...catalog.keys()]
  if(options.alphabetical) ids.sort((a,b)=>books[a-1].localeCompare(books[b-1],'pt-BR'))
  const grid=(cols?:number)=>cols?{gridTemplateColumns:'repeat('+cols+',minmax(24px,1fr))'}:undefined
  const numbers=useRef<HTMLDivElement>(null)
  useEffect(()=>{
    for(const grid of numbers.current!.querySelectorAll('.numbers')){
      grid.querySelector('[aria-current=true]')?.scrollIntoView({block:'nearest'})
    }
  },[lines,start])
  return <>
    <div className="books" data-view={options.books??'grid'} role="group" aria-label="Livros">
      {ids.map(b=><button key={b} data-group={group(b)} aria-label={books[b-1]}
        title={books[b-1]} aria-current={b===book} onClick={()=>locate(b)}>
        <b>{abbreviations[b-1]}</b><span>{books[b-1]}</span></button>)}
    </div>
    <div className="chapter-grids" ref={numbers}>
      <div>
        <h2><BookMarked/>Capítulos <span>{books[book-1]}</span></h2>
        <div className="numbers" style={grid(options.chapterCols)}>
          {[...chapters.keys()].map(c=><button key={c} aria-label={'Capítulo '+c}
            aria-current={chapter===c} onClick={()=>locate(book,c)}>{c}</button>)}
        </div>
      </div>
      <div>
        <h2><Layers/>Versículos <span><Hash/>{chapter}</span></h2>
        <div className="numbers" style={grid(options.verseCols)}>
          {lines.map(v=><button key={v.verse} aria-label={'Versículo '+v.verse} disabled={!v.text}
            title={v.text||'Sem texto nesta edição'} aria-current={v.verse>=start&&v.verse<=end}
            onClick={e=>select(v,e.shiftKey)} onDoubleClick={()=>project([v])}>{v.verse}</button>)}
        </div>
      </div>
    </div>
  </>
}
