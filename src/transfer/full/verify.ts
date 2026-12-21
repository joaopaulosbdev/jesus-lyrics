import {validate} from '../validate'
import {check,references,type Contents} from './model'
import {types,type Item} from '../../playlist/items'
import type {Place} from '../../bible/selection'
import type {Verse} from '../../bible/verses'

const text=(x:unknown):x is string=>typeof x==='string'
const name=(x:unknown)=>text(x)&&!!x.trim()
const optional=(x:unknown)=>x==null||text(x)
const positive=(x:number)=>Number.isSafeInteger(x)&&x>0
const time=(x:string)=>text(x)&&/^([01]\d|2[0-3]):[0-5]\d$/.test(x)
function unique<T,K>(rows:T[],get:(r:T)=>K){
  check(Array.isArray(rows))
  const keys=new Set(rows.map(get))
  check(keys.size===rows.length)
  return keys
}
function place(p:Place){
  return name(p.translation)&&positive(p.book)&&p.book<=66&&positive(p.chapter)&&positive(p.verse)
    &&(p.last===undefined||positive(p.last))
}
const verse=(v:Verse)=>place(v)&&name(v.text)
function itemValid(i:Item,songs:Set<number>){
  check(Object.hasOwn(types,i.type)&&text(i.title)&&Number.isFinite(i.seconds)&&i.seconds>=0)
  check(optional(i.theme)&&optional(i.source))
  if(i.type==='song'||i.songId!=null) check(songs.has(i.songId!))
  if(i.type==='youtube') check(text(i.source)&&/^[\w-]{11}$/.test(i.source))
  if(i.clip){
    const {start,end,loop,volume,muted}=i.clip
    check([start,end,volume].every(n=>Number.isFinite(n)&&n>=0)&&volume<=100&&typeof loop==='boolean')
    check(muted===undefined||typeof muted==='boolean')
  }
  if(i.type==='bible'||i.passage){
    const p=i.passage
    check(p&&name(p.title)&&Array.isArray(p.slides)&&p.slides.length)
    for(const s of p.slides){
      check(text(s.text)&&text(s.label)&&optional(s.stage)&&(!s.roles||s.roles.every(text)))
      if(s.band) check(text(s.band.text)&&['top','bottom'].includes(s.band.position))
    }
    const r=p.reading
    if(r) check(r.rows.length&&r.rows.every(verse)&&r.alternate.every(verse)&&typeof r.only==='boolean'
      &&optional(r.stageVersion)&&(r.offset===undefined||Number.isInteger(r.offset)))
  }
}
export function verify(data:Contents){
  const {catalog:c,songs,history,media,preferences,date}=data
  check(text(date)&&Number.isFinite(Date.parse(date)))
  const assets=media.map(({id,type})=>({id,type}))
  validate({format:'jesus-lyrics.preferences',version:1,preferences,themes:c.themes,active:c.active,assets})
  const ids=unique(songs,s=>s.id)
  check(ids.size&&songs.every(s=>positive(s.id)&&name(s.title)&&text(s.lyrics)&&text(s.artist)&&text(s.notes)
    &&optional(s.category)&&text(s.updated)&&(s.theme===null||c.themes.some(t=>t.name===s.theme))))
  unique(history,e=>e.id)
  for(const e of history) check(positive(e.id)&&ids.has(e.songId)&&text(e.title)&&text(e.artist)
    &&optional(e.playlist)&&text(e.playedAt)&&Number.isFinite(Date.parse(e.playedAt))
    &&['library','playlist','remote'].includes(e.source))
  check(Array.isArray(c.verses)&&c.verses.every(verse))
  check(data.favorites.every(place)&&data.readings.every(place))
  const {roles,members,services}=c.roster
  const people=unique(members,m=>m.id),jobs=unique(roles,r=>r.id)
  for(const row of [...members,...roles]) check(name(row.id)&&name(row.name))
  unique(services,s=>s.id)
  for(const s of services){
    check(name(s.id)&&text(s.title)&&text(s.date)&&/^\d{4}-\d\d-\d\d$/.test(s.date)&&time(s.time))
    check(s.assignments.every(a=>people.has(a.member)&&jobs.has(a.role)))
  }
  unique(c.events,e=>e.id)
  for(const e of c.events) check(name(e.id)&&name(e.name)&&time(e.time)&&Number.isFinite(e.since)
    &&Number.isInteger(e.day)&&e.day>=0&&e.day<7)
  const lists=unique(c.lists,l=>l.name)
  check(data.queue===undefined||lists.has(data.queue))
  for(const l of c.lists){
    check(name(l.name)&&[0,1,true,false].includes(l.template)&&Array.isArray(l.items))
    for(const item of l.items) itemValid(item,ids)
  }
  const refs=references(data)
  check(unique(media,m=>m.id).size===refs.size)
  for(const m of media){
    const ref=refs.get(m.id)
    check(ref&&text(m.name)&&positive(m.size)&&Array.isArray(m.hashes)&&m.hashes.length)
    check(text(m.type)&&m.type.startsWith(ref.kind+'/')&&/^[\w.+-]+\/[\w.+-]+$/.test(m.type))
    if(ref.event) check(/^image\/(png|jpeg|webp)$/.test(m.type)&&m.size<=16*1024*1024)
  }
}
