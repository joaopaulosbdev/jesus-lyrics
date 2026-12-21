import {clockFonts,clockPositions,type ClockSettings} from './theme'

type Props={clock:ClockSettings,editClock:(changes:Partial<ClockSettings>)=>void,wallpaper?:boolean}
export function ClockFields({clock,editClock,wallpaper=false}:Props){
  const positions=Object.entries(clockPositions).filter(([key])=>wallpaper||!key.startsWith('middle-'))
  return <div className="pair clock-fields">
    <label>Posição do relógio<select value={clock.position}
      onChange={e=>editClock({position:e.target.value as ClockSettings['position']})}>
      {positions.map(([key,label])=><option key={key} value={key}>{label}</option>)}
    </select></label>
    <label>Fonte do relógio<select value={clock.font??'Segoe UI'}
      onChange={e=>editClock({font:e.target.value as ClockSettings['font']})}>
      {Object.entries(clockFonts).map(([name,fontFamily])=>
        <option key={name} style={{fontFamily}}>{name}</option>)}
    </select></label>
    <label>Tamanho do relógio · {clock.size}%<input type="range" min="1" max={wallpaper?10:6} step=".25"
      value={clock.size} onChange={e=>editClock({size:+e.target.value})}/></label>
    <div className="clock-options">
      <label>Cor<input type="color" aria-label="Cor do relógio" value={clock.color}
        onChange={e=>editClock({color:e.target.value})}/></label>
      <label className="check"><input type="checkbox" checked={clock.seconds}
        onChange={e=>editClock({seconds:e.target.checked})}/>Mostrar segundos</label>
    </div>
  </div>
}
