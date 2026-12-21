export type Source={file:File}|{youtube:string,filterAds?:boolean}
export const defaultVolume=100
export type Clip={source:Source,start:number,end:number,loop:boolean,volume:number,muted?:boolean}
export type Transport='toggle'|'forward'|'rewind'
export type Command={action:'play'|'pause'|'stop'|'fade'|Transport}|{action:'seek'|'volume',value:number}|{action:'mute',value:boolean}
export type Request=Command|{action:'load',clip:Clip}|{action:'ping'}
export type Report={playing:boolean,time:number,duration:number,volume:number,loading?:boolean}
export type Reply={status:'connected'|'closed'|'stopped'}|{status:'error',message:string}|{status:'update',report:Report}

export function channel(){
  return new BroadcastChannel('jesus-lyrics-media')
}

export function youtubeId(value:string){
  try{
    const url=new URL(value)
    if(!['https:','http:'].includes(url.protocol)||url.username||url.password) return ''
    const host=url.hostname.replace(/^(www|m|music)\./,'')
    const [,route,id]=url.pathname.split('/')
    const key=host==='youtu.be'?route:host==='youtube.com'?
      (route==='watch'?url.searchParams.get('v'):['shorts','live','embed'].includes(route)?id:''):''
    return key&&/^[\w-]{11}$/.test(key)?key:''
  }catch{return ''}
}

export function clock(seconds:number){
  const n=Math.floor(Math.max(0,seconds))
  return Math.floor(n/60)+':'+String(n%60).padStart(2,'0')
}
