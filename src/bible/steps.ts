import type {Reading} from '../projection/settings/preferences'
import type {Editions} from './editions'
import {passage,type Passage,type Slide,type Verse} from './verses'

const same=(a:Verse,b:Verse)=>a.book===b.book&&a.chapter===b.chapter&&a.verse===b.verse

export function neighbors(reading:Passage['reading'],editions:Editions['editions'],settings:Reading){
  if(!reading) return {}
  const {rows,alternate,only,stageVersion=alternate[0]?.translation}=reading
  const source=editions.get(rows[0].translation)?.rows
  if(!source) return {}
  const stage=stageVersion?editions.get(stageVersion)?.rows:undefined
  const adjacent=(edge:Verse,direction:number)=>{
    const at=source.findIndex(v=>same(v,edge))
    if(at<0) return
    let i=at+direction
    while(source[i]&&!source[i].text) i+=direction
    const verse=source[i]
    if(!verse) return
    const other=stage?.find(v=>same(v,verse)&&v.text)
    return passage([verse],other?[other]:[],only,settings,stageVersion,editions,(reading.offset??0)+(direction>0?rows.length:-1))
  }
  return {before:adjacent(rows[0],-1),after:adjacent(rows.at(-1)!,1)}
}

export function stepIndex(slides:Slide[],index:number,direction:number,whole:boolean){
  let next=index+direction
  if(whole){
    while(slides[next]?.label===slides[index].label) next+=direction
    while(next>0&&next<slides.length&&slides[next-1].label===slides[next].label) next--
  }
  return next
}
