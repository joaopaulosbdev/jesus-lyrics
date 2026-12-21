import {registerClose} from './transfer/closing'
import {hydrate} from './transfer/persistence'
import {Detached} from './control/panels/Detached'
import {nameFor} from './control/panels/windows'
import {createRoot} from 'react-dom/client'
import {isTauri} from '@tauri-apps/api/core'
import {getCurrentWindow} from '@tauri-apps/api/window'
import {Control} from './control/Control'
import {Screen} from './projection/Screen'
import {Projection} from './media/Projection'
import {receive,serve} from './projection/sync'
import {Stage} from './stage/Stage'
import './control/control.css'

const root=createRoot(document.getElementById('root')!)
const target=isTauri()?getCurrentWindow().label:location.hash.slice(1)
const panel=nameFor(target)
if(panel) root.render(<Detached name={panel}/>)
else if(target==='projection'||target==='stage'){
  document.title=target==='stage'?'Visão de palco':'Projeção'
  root.render(<Screen text="" black/>)
  receive(target,frame=>root.render(target==='stage'
    ?<Stage data={frame.stage} view={frame.view}/>
    :<Projection text={frame.text} black={frame.black} theme={frame.theme?JSON.parse(frame.theme):undefined}/>)).catch(console.error)
}else{
  serve()
  hydrate().then(()=>{
    root.render(<Control/>)
    registerClose().catch(console.error)
  }).catch(e=>{
    console.error(e)
    root.render(<p role="alert">Não foi possível abrir os dados locais. Feche e abra o Jesus Lyrics novamente.</p>)
  })
}
