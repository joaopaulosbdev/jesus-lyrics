import {randomBytes,scryptSync,timingSafeEqual} from 'node:crypto'

export const token=()=>randomBytes(32).toString('base64url')
const sessionLife=8*60*60*1000

export class Access {
  private salt=token()
  private hash:Buffer
  private sessions=new Map<string,number>()
  private attempts=new Map<string,number[]>()
  private ticket=''
  private expires=0
  constructor(password:string){
    if(typeof password!=='string'||password.trim().length<8||password.length>128)
      throw Error('Use uma senha entre 8 e 128 caracteres.')
    this.hash=scryptSync(password,this.salt,32)
  }
  pair(){
    this.ticket=token()
    this.expires=Date.now()+120000
    return {ticket:this.ticket,expires:this.expires}
  }
  valid(key:string){
    return (this.sessions.get(key)??0)>Date.now()
  }
  login(ip:string,input:{password?:string,ticket?:string,session?:string}){
    if(input.session&&this.valid(input.session)) return input.session
    const now=Date.now()
    const failures=(this.attempts.get(ip)??[]).filter(t=>now-t<60000)
    if(failures.length>=5) throw Error('Muitas tentativas. Aguarde um minuto.')
    if(input.ticket&&input.ticket===this.ticket&&now<this.expires){
      this.ticket=''
    }else if(typeof input.password!=='string'||input.password.length>128||
      !timingSafeEqual(this.hash,scryptSync(input.password,this.salt,32))){
      this.attempts.set(ip,[...failures,now])
      throw Error('Senha, sessão ou QR Code inválido ou expirado.')
    }
    this.attempts.delete(ip)
    const key=token()
    for(const [id,until] of this.sessions) if(until<=now) this.sessions.delete(id)
    this.sessions.set(key,now+sessionLife)
    return key
  }
  logout(key:string){this.sessions.delete(key)}
  revoke(){
    this.sessions.clear()
    this.ticket=''
  }
}
