import {defaultRoles,separator} from '../projection/settings/format'
import type {Editions} from './editions'
import {normalize} from '../library/songs'
import type {Reading} from '../projection/settings/preferences'
export const books=('Gênesis|Êxodo|Levítico|Números|Deuteronômio|Josué|Juízes|Rute|1 Samuel|2 Samuel|'+
  '1 Reis|2 Reis|1 Crônicas|2 Crônicas|Esdras|Neemias|Ester|Jó|Salmos|Provérbios|Eclesiastes|Cânticos|'+
  'Isaías|Jeremias|Lamentações|Ezequiel|Daniel|Oseias|Joel|Amós|Obadias|Jonas|Miqueias|Naum|Habacuque|'+
  'Sofonias|Ageu|Zacarias|Malaquias|Mateus|Marcos|Lucas|João|Atos|Romanos|1 Coríntios|2 Coríntios|'+
  'Gálatas|Efésios|Filipenses|Colossenses|1 Tessalonicenses|2 Tessalonicenses|1 Timóteo|2 Timóteo|'+
  'Tito|Filemom|Hebreus|Tiago|1 Pedro|2 Pedro|1 João|2 João|3 João|Judas|Apocalipse').split('|')
export const abbreviations=('Gn Êx Lv Nm Dt Js Jz Rt 1Sm 2Sm 1Rs 2Rs 1Cr 2Cr Ed Ne Et Jó Sl Pv Ec Ct '+
  'Is Jr Lm Ez Dn Os Jl Am Ob Jn Mq Na Hc Sf Ag Zc Ml Mt Mc Lc Jo At Rm 1Co 2Co Gl Ef Fp Cl '+
  '1Ts 2Ts 1Tm 2Tm Tt Fm Hb Tg 1Pe 2Pe 1Jo 2Jo 3Jo Jd Ap').split(' ')
export type Verse={translation:string,book:number,chapter:number,verse:number,text:string}
export type Slide={label:string,text:string,stage?:string,bible?:boolean,roles?:string[],cover?:boolean,band?:{position:'top'|'bottom',text:string}}
export type Passage={title:string,slides:Slide[],reading?:{rows:Verse[],alternate:Verse[],only:boolean,offset?:number,stageVersion?:string}}
export const reference=(v:Verse)=>books[v.book-1]+' '+v.chapter+':'+v.verse

function parts(text:string,limit:number){
  const chunks:string[]=[]
  let rest=text.trim()
  while(limit>0&&rest.length>limit){
    const at=rest.lastIndexOf(' ',limit)
    const split=at>0?at:limit
    chunks.push(rest.slice(0,split))
    rest=rest.slice(split).trimStart()
  }
  return [...chunks,rest]
}

type Library=Editions['editions']
export function passage(rows:Verse[],alternate:Verse[],only:boolean,
  {reference:position,limit,bible:o={}}:Reading={reference:'below',limit:180},
  stageVersion=alternate[0]?.translation,editions?:Library,offset=0):Passage{
  const title=reference(rows[0])+(rows.length>1?'–'+rows.at(-1)!.verse:'')
  const version=(id:string)=>{
    const name=o.version==='full'?editions?.get(id)?.description??id:id
    return o.version==='off'?'':o.versionUpper?name.toLocaleUpperCase('pt-BR'):name
  }
  const ids=[...new Set([o.second,o.third])].filter((id):id is string=>!!id&&id!==rows[0].translation)
  const translations=ids.map(id=>editions?.get(id)?.rows.filter(v=>
    v.book===rows[0].book&&v.chapter===rows[0].chapter&&v.text)??[])
  const names=(o.roles??defaultRoles).split('\n').map(s=>s.trim()).filter(Boolean)
  const count=o.group===0?rows.length:o.group===2?2:1
  const slides:Slide[]=[]
  function divided(v:Verse){
    if(!limit) return false
    const stage=alternate.find(w=>w.verse===v.verse)??v
    return stage.text.length>limit||!only&&(v.text.length>limit||
      translations.some(tr=>tr.some(w=>w.verse===v.verse&&w.text.length>limit)))
  }
  // Cada versículo longo ocupa slides consecutivos, sem repetir os vizinhos.
  for(let n=0;n<rows.length;){
    let end=n+1
    if(count>1&&!divided(rows[n])){
      while(end<rows.length&&end-n<count&&!divided(rows[end])) end++
    }
    const group=rows.slice(n,end)
    const first=group[0]
    const label=reference(first)
    const book=(o.book==='short'?abbreviations:books)[first.book-1]
    const range=group.length>1?'–'+group.at(-1)!.verse:''
    const ref=book+' '+first.chapter+(o.separator??':')+first.verse+range
    const parallel=translations.filter(tr=>group.some(v=>tr.some(w=>w.verse===v.verse)))
    const heading=o.refUpper?ref.toLocaleUpperCase('pt-BR'):ref
    const description=parallel.length&&!only?heading:[heading,version(first.translation)].filter(Boolean).join(' · ')
    const roles:string[]=[]
    const segment=group.map((v,k)=>{
      const other=alternate.find(w=>w.verse===v.verse)??v
      const stage=parts(other.text,limit)
      const role=o.alternating&&names.length?(
        rows.length>1&&n+k===rows.length-1&&o.lastRole?.trim()||names[((offset+n+k)%names.length+names.length)%names.length]
      ):''
      if(role) roles.push(role)
      const versions=[v,...parallel.flatMap(tr=>tr.filter(w=>w.verse===v.verse))]
        .map(w=>({name:version(w.translation),chunks:parts(w.text,limit)}))
      return {stage,role,versions,other,v}
    })
    const length=Math.max(...segment.flatMap(s=>[s.stage.length,...s.versions.map(v=>only?1:v.chunks.length)]))
    for(let i=0;i<length;i++){
      const body=segment.map(({versions,role,v})=>{
        const text=versions.map(({name,chunks})=>{
          const part=chunks[Math.min(i,chunks.length-1)]
          return parallel.length&&name?name+' · '+part:part
        }).join(separator(o.versionBreak??'double'))
        return (role?role+'\n':'')+(o.numbered?v.verse+'. ':'')+text
      }).join(separator(o.verseBreak??'double'))
      const stage=segment.map(({stage,other,role})=>(role?role+'\n':'')+
        stage[Math.min(i,stage.length-1)]+'\n'+reference(other)+' · '+other.translation).join('\n\n')
      const base={label,stage,bible:true,roles}
      if(only) slides.push({...base,text:description})
      else if(position==='top'||position==='bottom')
        slides.push({...base,text:body,band:{position,text:description}})
      else slides.push({...base,text:{below:body+'\n'+description,above:description+'\n'+body,
        start:description+' — '+body,end:body+' — '+description}[position]})
    }
    n=end
  }
  return {title,slides,reading:{rows,alternate:alternate.filter(v=>rows.some(r=>r.verse===v.verse)),only,stageVersion,offset}}
}

const ids=new Map(books.map((book,i)=>[normalize(book),i+1]))
export function validate(rows:unknown[],translation:string){
  const used=new Set<string>()
  if(!translation||!rows.length) throw Error('Tradução vazia.')
  return rows.map((value,i)=>{
    const row=value as Record<string,unknown>
    const book=Number(row?.book)||ids.get(normalize(String(row?.book)))||0
    const chapter=Number(row?.chapter),verse=Number(row?.verse)
    const text=typeof row?.text==='string'?row.text.trim():''
    if(!text||book>books.length||![book,chapter,verse].every(n=>Number.isSafeInteger(n)&&n>0))
      throw Error('Versículo inválido na linha '+(i+1))
    const key=[book,chapter,verse].join(':')
    if(used.has(key)) throw Error('Referência duplicada na linha '+(i+1))
    used.add(key)
    return {translation,book,chapter,verse,text}
  }).sort((a,b)=>a.book-b.book||a.chapter-b.chapter||a.verse-b.verse)
}
