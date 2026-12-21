import {normalize} from '../library/songs'
import {localStamp,sources,type Entry} from './history'
import {downloadCsv} from '../reports/csv'

export type View='history'|'ranking'
export const periods={all:'Todo o histórico',today:'Hoje',week:'Últimos 7 dias',month:'Este mês',custom:'Personalizado'}

export function range(period:string){
  const day=new Date()
  const end=localStamp(day).slice(0,10)
  if(period==='all'||period==='custom') return {start:'',end:''}
  if(period==='week') day.setDate(day.getDate()-6)
  if(period==='month') day.setDate(1)
  return {start:localStamp(day).slice(0,10),end}
}

export function dateTime(stamp:string,separator=' · '){
  return stamp.slice(0,10).split('-').reverse().join('/')+separator+stamp.slice(11,19)
}
export function origin(entry:Entry){
  return sources[entry.source]+(entry.playlist?' · '+entry.playlist:'')
}

export function summarize(entries:Entry[],query:string){
  const term=normalize(query)
  const matches=term?entries.filter(e=>normalize(e.title+' '+e.artist).includes(term)):entries
  const groups=new Map<number,{last:Entry,count:number}>()
  const days=new Set<string>()
  for(const e of matches){
    days.add(e.playedAt.slice(0,10))
    const row=groups.get(e.songId)
    if(row) row.count++
    else groups.set(e.songId,{last:e,count:1})
  }
  const ranking=[...groups.values()].sort((a,b)=>b.count-a.count)
  return {matches,ranking,days:days.size}
}

export function exportCsv(view:View,data:ReturnType<typeof summarize>){
  const history=view==='history'
  const lines=history?[
    ['Data e hora','Música','Artista','Origem','Playlist'],
    ...data.matches.map(e=>[dateTime(e.playedAt,' '),e.title,e.artist,sources[e.source],e.playlist??''])
  ]:[
    ['Posição','Música','Artista','Projeções','Última projeção'],
    ...data.ranking.map(({last,count},i)=>[i+1,last.title,last.artist,count,dateTime(last.playedAt,' ')])
  ]
  downloadCsv((history?'historico':'mais-tocadas')+'-'+localStamp(new Date()).slice(0,10),lines)
}
