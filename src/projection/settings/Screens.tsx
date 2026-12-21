import {Monitor,Presentation,RefreshCw} from 'lucide-react'
import {destination,type Monitor as Device,type Target} from './monitors'
import type {Options} from './Pages'
import type {Route} from './preferences'

export function Screens({s,change,screens,refresh}:Options & {screens:Device[],refresh:()=>void}){
  const external=screens.filter(m=>!m.operator)
  const operator=screens.find(m=>m.operator)
  function panel(target:Target){
    const route=s[target]
    const update=(value:Partial<Route>)=>change({[target]:{...route,...value}})
    const id=destination(target,external.map(m=>m.id),s.projection.monitor,s.stage.monitor)
    const display=external.find(m=>m.id===id)
    const audience=target==='projection'
    const title=audience?'público':'palco'
    const missing=!['auto','window'].includes(route.monitor)&&!external.some(m=>m.id===route.monitor)
    return <div className="device" key={target}>
      <h2>{audience?<Monitor/>:<Presentation/>}{audience?'Projeção pública':'Visão de palco'}</h2>
      <label>Monitor do {title}<select value={route.monitor} onChange={e=>update({monitor:e.target.value})}>
        <option value="auto">Automático · {display?.name||'Janela'}</option>
        <option value="window">Janela do operador</option>
        {external.map(m=><option key={m.id} value={m.id}>{m.name} · {m.width} × {m.height}</option>)}
        {missing&&<option value={route.monitor}>Desconectado · usar janela</option>}
      </select></label>
      <div className="device-row">
        {display?<div>Resolução nativa<p>{display.width} × {display.height}</p></div>:
          <label>Tamanho da janela<select aria-label={'Tamanho da janela do '+title} value={route.size}
            onChange={e=>update({size:e.target.value})}>
            {['800x450','850x520','960x540','1280x720','1920x1080'].map(size=>
              <option key={size} value={size}>{size.replace('x',' × ')}</option>)}
          </select></label>}
        <label>Margem do {title} (%)<input type="number" min={0} max={15} step={1} required value={Number.isNaN(route.margin)?'':route.margin}
          onChange={e=>update({margin:e.target.valueAsNumber})}/></label>
      </div>
    </div>
  }
  return <div className="devices">
    <div className="setup-info">
      <p>{operator?operator.name+' · Operador · '+operator.width+' × '+operator.height:'Detectando telas…'}</p>
      <button onClick={refresh}><RefreshCw/>Atualizar telas</button>
    </div>
    <div className="device-pair">{panel('projection')}{panel('stage')}</div>
    <div className="stage-checks">
      {([['clock','Relógio do palco'],['next','Próximo slide'],['notes','Notas de palco']] as const).map(([k,t])=>
        <label key={k} className="check"><input type="checkbox" checked={s[k]}
          onChange={e=>change({[k]:e.target.checked})}/>{t}</label>)}
    </div>
    <p>{!external.length?'Sem tela externa, cada saída abre em uma janela. ':''}
      Reabra as saídas para aplicar a troca de monitor ou de tamanho.</p>
  </div>
}
