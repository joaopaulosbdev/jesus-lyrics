import {useEffect,useRef,type PointerEvent as ReactPointerEvent} from 'react'

export type Move=(from:number,to:number)=>void

export function useReorder(move:Move){
  const cancel=useRef<()=>void>(undefined)
  useEffect(()=>()=>cancel.current?.(),[])

  function begin(event:ReactPointerEvent<HTMLElement>,from:number){
    if(event.button!==0||!event.isPrimary||cancel.current) return
    const grip=event.currentTarget
    const row=grip.closest<HTMLElement>('[data-order]')!
    const list=row.parentElement!
    const {pointerId}=event
    const start=event.clientY+list.scrollTop
    let active=false,frame=0
    let target:HTMLElement|null=null
    grip.setPointerCapture(pointerId)

    function locate(x:number,y:number){
      const hit=document.elementFromPoint(x,y)?.closest<HTMLElement>('[data-order]')
      const next=hit?.parentElement===list&&hit!==row?hit:null
      if(target===next) return
      if(target) delete target.dataset.drop
      target=next
      if(target) target.dataset.drop=Number(target.dataset.order)>from?'after':'before'
    }
    function scroll(x:number,y:number){
      const rect=list.getBoundingClientRect()
      if(x<rect.left||x>rect.right||y<rect.top||y>rect.bottom) return
      const delta=y<rect.top+32?-8:y>rect.bottom-32?8:0
      const before=list.scrollTop
      list.scrollTop+=delta
      if(list.scrollTop!==before){
        locate(x,y)
        frame=requestAnimationFrame(()=>scroll(x,y))
      }
    }
    function drag(e:PointerEvent){
      if(e.pointerId!==pointerId||(!active&&Math.abs(e.clientY+list.scrollTop-start)<5)) return
      active=true
      row.dataset.dragging='true'
      locate(e.clientX,e.clientY)
      cancelAnimationFrame(frame)
      scroll(e.clientX,e.clientY)
    }
    function finish(){
      cancelAnimationFrame(frame)
      delete row.dataset.dragging
      if(target) delete target.dataset.drop
      grip.removeEventListener('pointermove',drag)
      grip.removeEventListener('pointerup',release)
      grip.removeEventListener('lostpointercapture',finish)
      window.removeEventListener('keydown',escape,true)
      if(grip.hasPointerCapture(pointerId)) grip.releasePointerCapture(pointerId)
      cancel.current=undefined
      if(active){
        // O clique gerado ao soltar não deve preparar nem apresentar outro item.
        const block=(e:MouseEvent)=>{e.preventDefault();e.stopPropagation()}
        window.addEventListener('click',block,true)
        window.addEventListener('dblclick',block,true)
        setTimeout(()=>{
          window.removeEventListener('click',block,true)
          window.removeEventListener('dblclick',block,true)
        },0)
      }
    }
    function release(e:PointerEvent){
      if(e.pointerId!==pointerId) return
      if(active) locate(e.clientX,e.clientY)
      finish()
      if(target) move(from,Number(target.dataset.order))
    }
    function escape(e:KeyboardEvent){
      if(e.key!=='Escape') return
      e.preventDefault()
      e.stopPropagation()
      finish()
    }
    cancel.current=finish
    window.addEventListener('keydown',escape,true)
    grip.addEventListener('pointermove',drag)
    grip.addEventListener('pointerup',release)
    grip.addEventListener('lostpointercapture',finish)
  }
  return (i:number)=>({
    'data-grab':true,
    onPointerDown:(event:ReactPointerEvent<HTMLElement>)=>begin(event,i)
  })
}
