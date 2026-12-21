import {mirror} from '../../transfer/persistence'
export type Box={left:number,top:number,width:number,height:number}
export type Position={box?:Box,snap?:string}
const key='jesus-lyrics.windows.v1'
const clamp=(n:number,min:number,max:number)=>Math.min(max,Math.max(n,min))
const padding=6
export function fit(box:Box){
  const width=clamp(box.width,260,innerWidth-12)
  const height=clamp(box.height,124,innerHeight-12)
  return {width,height,left:clamp(box.left,padding,innerWidth-width-padding),
    top:clamp(box.top,padding,innerHeight-height-padding)}
}
export function defaultBox(width:number,height:number){
  const h=Math.min(height,innerHeight-76)
  return fit({width,height:h,left:(innerWidth-width)/2,top:Math.max(68,(innerHeight-h)/2)})
}
export function slots(){
  return Array.from(document.querySelectorAll<HTMLElement>('.home>.dock'))
}
export function target(x:number,y:number){
  const side=x<25?'left':x>innerWidth-25?'right':''
  const edge=y<25?'top':y>innerHeight-25?'bottom':''
  if(side||edge) return side+edge
  for(const el of slots()){
    const r=el.getBoundingClientRect()
    if(x>=r.left&&x<=r.right&&y>=r.top&&y<=r.top+46) return 'slot'+el.dataset.slot
  }
}
export function snapped(snap?:string):Box|undefined{
  if(!snap) return
  if(snap.startsWith('slot')){
    const el=slots().find(node=>'slot'+node.dataset.slot===snap)
    if(!el) return
    const r=el.getBoundingClientRect()
    return {left:r.left+4,top:r.top+4,width:r.width-8,height:r.height-8}
  }
  const full=snap==='full'
  const top=full?6:108
  const w=innerWidth-12,h=innerHeight-top-6
  const width=/left|right/.test(snap)?w/2:w
  const height=/top|bottom/.test(snap)?h/2:h
  return {width,height,left:snap.includes('right')?6+w-width:6,top:snap.includes('bottom')?top+h-height:top}
}
export function read(title:string):Position{
  try{
    const {box,snap}=JSON.parse(localStorage.getItem(key)||'{}')[title]
    if([box.width,box.height,box.left,box.top].every(Number.isFinite))
      return {box,snap:typeof snap==='string'?snap:undefined}
  }catch{}
  return {}
}
export function save(title:string,value:Position){
  try{
    const values=JSON.parse(localStorage.getItem(key)||'{}')
    localStorage.setItem(key,JSON.stringify({...values,[title]:value}))
    mirror()
  }catch{}
}
export function resetWindows(){
  try{localStorage.removeItem(key);mirror()}catch{}
  window.dispatchEvent(new Event('jl-reset-layout'))
}
