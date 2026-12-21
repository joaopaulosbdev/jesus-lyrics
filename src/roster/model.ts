import {normalize} from '../library/songs'
import type {WeeklyEvent} from '../events/schedule'

export type Mode='member'|'role'|'directory'|'report'
export type PersonOrRole={id:string,name:string}
export type Assignment={member:string,role:string}
export type Service={id:string,title:string,date:string,time:string,assignments:Assignment[]}
export type Roster={members:PersonOrRole[],roles:PersonOrRole[],services:Service[]}
export type EditProps={data:Roster,save:(next:Roster)=>Promise<boolean>,error:(message:string)=>void}

export function localDate(date=new Date()){
  return [date.getFullYear(),String(date.getMonth()+1).padStart(2,'0'),String(date.getDate()).padStart(2,'0')].join('-')
}
export function nextDate(event:WeeklyEvent){
  const now=new Date()
  const occurrence=new Date(now)
  occurrence.setDate(now.getDate()+(event.day-now.getDay()+7)%7)
  const [hour,min]=event.time.split(':').map(Number)
  occurrence.setHours(hour,min,59,999)
  if(occurrence<now) occurrence.setDate(occurrence.getDate()+7)
  return localDate(occurrence)
}
export const dateLabel=(date:string)=>date.split('-').reverse().join('/')
export const byName=(a:PersonOrRole,b:PersonOrRole)=>a.name.localeCompare(b.name,'pt-BR')
export const byDate=(a:Service,b:Service)=>(a.date+a.time).localeCompare(b.date+b.time)||a.title.localeCompare(b.title,'pt-BR')

export function conflict(data:Roster,service:Service){
  const assigned=new Set(service.assignments.map(a=>a.member))
  for(const other of data.services){
    if(other.id===service.id||other.date!==service.date||other.time!==service.time) continue
    if(normalize(other.title)===normalize(service.title)) return 'Já existe uma escala para este culto nessa data e horário.'
    const duplicate=other.assignments.find(a=>assigned.has(a.member))
    if(duplicate){
      const person=data.members.find(m=>m.id===duplicate.member)!
      return person.name+' já está na escala de '+other.title+' nesse horário.'
    }
  }
  return ''
}
