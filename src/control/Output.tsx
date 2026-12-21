import {Detach} from './panels/windows'
import {ChevronLeft,ChevronRight,Monitor,Palette,Square,Type} from 'lucide-react'
import {Screen} from '../projection/Screen'
import {backgrounds} from '../themes/theme'
import type {Display} from '../projection/settings/preferences'
import type {Slide} from '../bible/verses'

type Props={
  live:boolean,black:boolean,idle:boolean,clear:boolean,eventName?:string,
  text:string,theme:Display,slides:Slide[],index:number,songTitle:string,
  hasPrevious:boolean,following?:Slide,
  previous:()=>void,next:()=>void,blackout:()=>void,clean:()=>void,
  stop:()=>void,stopMedia:()=>void,editTheme:()=>void,isSong:boolean
}

export function Output({live,black,idle,clear,eventName,text,theme,slides,index,songTitle,
  previous,next,blackout,clean,stop,stopMedia,editTheme,isSong,hasPrevious,following}:Props){
  const status=black?'Tela preta':live?'Mídia ativa':clear?'Fundo':'Em apresentação'
  const control=live?'Parar mídia':isSong?'Interromper música':'Voltar ao fundo'
  return <section className="output" aria-label="Controle da projeção">
    <h2><Monitor/>{live?'Slide de retorno':'Prévia da projeção'}
      <span className="output-state" data-active={!black&&(live||!clear)}>{status}</span><Detach name="Prévia"/>
    </h2>
    <div className="output-screen"><Screen {...{text,black,theme}}/></div>
    <div className="output-caption">
      <strong className="truncate">{clear?eventName||'Papel de parede':songTitle}</strong>
      <button onClick={editTheme} title="Editar tema e fundo" aria-label="Editar fundo da projeção"><Palette/>
        <span className="truncate">{theme.name||backgrounds[theme.kind]}</span><ChevronRight/></button>
    </div>
    <div className="output-toggles">
      <button disabled={idle} aria-pressed={!idle&&clear} onClick={clean}><Type/>Limpar texto<kbd>L</kbd></button>
      <button aria-pressed={black} onClick={blackout}><Square fill="black"/>Tela preta<kbd>B</kbd></button>
    </div>
    <div className="transport">
      <button aria-label="Anterior" disabled={idle||!hasPrevious} onClick={previous}><ChevronLeft/>Anterior</button>
      <span>{idle?'—':index+1} <small>/ {idle?'—':slides.length}</small></span>
      <button aria-label="Próximo" disabled={idle||!following} onClick={next}>Próximo<ChevronRight/></button>
    </div>
    {(live||!idle)&&<div className="output-stop">
      <button onClick={live?stopMedia:stop} aria-label={control}><Square fill="currentColor"/>{control}
        {!live&&<kbd>Esc</kbd>}</button>
      {eventName&&control!=='Voltar ao fundo'&&<button onClick={stop}>Voltar ao fundo</button>}
    </div>}
    {!live&&!idle&&following&&<aside title={following.text}><h2>A seguir · {following.label}</h2><p>{following.text}</p></aside>}
    {idle&&!live&&<p className="output-tip">Use <kbd>Enter</kbd> para apresentar a seleção e <kbd>Esc</kbd> para voltar ao fundo.</p>}
  </section>
}
