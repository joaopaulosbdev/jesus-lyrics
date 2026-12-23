import {ReturnPanels} from '../panels/windows'
import {useUpdates} from '../../updates/Updates'
import {RefreshCw} from 'lucide-react'
import {useLayoutEffect,useRef,useState,type KeyboardEvent} from 'react'
import {AudioLines,BookOpen,CalendarDays,ChevronDown,FileUp,FileDown,GalleryHorizontalEnd,Keyboard,
  ListMusic,MonitorPlay,LayoutDashboard,RotateCcw,Palette,Pencil,Plus,Presentation,Radio,Search,Square,Type,
  Archive,ArchiveRestore,Settings,History,ChartNoAxesColumn,Users,BriefcaseBusiness,Contact,Clock,type LucideIcon} from 'lucide-react'
import type {Mode} from '../../roster/model'
import type {View} from '../../history/report'
import type {Tab} from '../useProgram'
import type {Tool} from '../windows/tools'
import {Floating} from '../windows/Floating'
import './navigation.css'

type Props={
  roster:(mode:Mode)=>void,
  report:(view:View)=>void,
  tab:Tab,go:(tab:Tab)=>void,live:boolean,presenting:boolean,reset:()=>void,
  open:(target:'stage'|'projection')=>void,create:()=>void,edit?:()=>void,
  find:()=>void,launch:(name:Tool)=>void,configure:(page:'settings'|'clock')=>void
}
type Action=[string,LucideIcon,(()=>void)|undefined,string?]

export function Navigation({tab,go,live,presenting,reset,open,create,edit,find,launch,configure,report,roster}:Props){
  const updates=useUpdates(presenting)
  const [active,setActive]=useState(-1)
  const bar=useRef<HTMLDivElement>(null)
  const [help,showHelp]=useState(false)
  const bible=()=>go('Bíblia')
  const menus:[string,Action[]][]=[
    ['Arquivo',[
      ['Nova música',Plus,create,'Ctrl+1'],
      ['Importar TXT ou PPTX',FileUp,()=>launch('import')],
      ['Buscar música',Search,()=>launch('search'),'Ctrl+F'],
      ['Importar letras em lote',FileUp,()=>launch('importLetters')],
      ['Exportar letras em lote',FileDown,()=>launch('exportLetters')],
      ['Importar configurações',FileUp,()=>launch('importSettings')],
      ['Exportar configurações',FileDown,()=>launch('exportSettings')],
      ['Backup completo',Archive,()=>launch('backup')],
      ['Restaurar backup',ArchiveRestore,()=>launch('restoreFull')]
    ]],
    ['Editar',[
      ['Editar música selecionada',Pencil,edit],
      ['Temas e fundos',Palette,()=>launch('Temas')],
      ['Playlist do culto',ListMusic,()=>launch('Playlist')],
      ['Eventos semanais',CalendarDays,()=>launch('Eventos')]
    ]],
    ['Exibir',[
      ['Abrir projeção',MonitorPlay,()=>launch('projection')],
      ['Visão de palco',Presentation,()=>launch('stage')],
      ['Limpar texto',Type,()=>launch('clean'),'L'],
      ['Tela preta',Square,()=>launch('black'),'B']
    ]],
    ['Escala',[
      ['Ver/Editar (Modo: Integrante)',Users,()=>roster('member')],
      ['Ver/Editar (Modo: Função)',BriefcaseBusiness,()=>roster('role')],
      ['Integrantes e funções',Contact,()=>roster('directory')]
    ]],
    ['Relatório',[
      ['Músicas tocadas',History,()=>report('history')],
      ['Mais tocadas',ChartNoAxesColumn,()=>report('ranking')],
      ['Escala',CalendarDays,()=>roster('report')]
    ]],
    ['Ferramentas',[
      ['Configurações de projeção',Settings,()=>configure('settings')],
      ['Relógio do papel de parede',Clock,()=>configure('clock')],
      ['Ir para Bíblia',BookOpen,()=>launch('Bíblia'),'F7'],
      ['Áudio, vídeo e YouTube',GalleryHorizontalEnd,()=>launch('Mídia')],
      ['Controle remoto e OBS',Radio,()=>launch('Rede e OBS')],
      ['Verificar atualizações',RefreshCw,updates.manual],
      ['Teclas de atalho',Keyboard,()=>showHelp(true)]
    ]]
  ]
  useLayoutEffect(()=>{
    const outside=(e:Event)=>{
      if(!bar.current?.contains(e.target as Node)) setActive(-1)
    }
    const shortcut=(e:globalThis.KeyboardEvent)=>{
      if(e.repeat||e.altKey||e.metaKey||e.shiftKey||document.querySelector('dialog:modal')) return
      const action=e.ctrlKey?(e.key==='1'?create:e.key.toLowerCase()==='f'?find:null):e.key==='F7'?bible:null
      if(action){e.preventDefault();setActive(-1);action()}
    }
    document.addEventListener('pointerdown',outside)
    document.addEventListener('focusin',outside)
    window.addEventListener('keydown',shortcut)
    return ()=>{
      document.removeEventListener('pointerdown',outside)
      document.removeEventListener('focusin',outside)
      window.removeEventListener('keydown',shortcut)
    }
  })
  function keys(e:KeyboardEvent,i:number){
    if(active<0&&!['ArrowUp','ArrowDown'].includes(e.key)) return
    e.stopPropagation()
    const triggers=bar.current!.querySelectorAll<HTMLButtonElement>('[aria-haspopup]')
    if(e.key==='Escape'){
      e.preventDefault();setActive(-1);triggers[i].focus()
    }else if(e.key==='ArrowLeft'||e.key==='ArrowRight'){
      e.preventDefault()
      const next=(i+(e.key==='ArrowRight'?1:-1)+menus.length)%menus.length
      triggers[next].focus()
      setActive(next)
      requestAnimationFrame(()=>bar.current?.querySelector<HTMLButtonElement>('[role=menuitem]:enabled')?.focus())
    }else if(e.key==='ArrowUp'||e.key==='ArrowDown'){
      e.preventDefault()
      setActive(i)
      const down=e.key==='ArrowDown'
      requestAnimationFrame(()=>{
        const items=Array.from(bar.current?.querySelectorAll<HTMLButtonElement>('[role=menuitem]:enabled')??[])
        const at=items.indexOf(document.activeElement as HTMLButtonElement)
        items[at<0?(down?0:items.length-1):(at+(down?1:-1)+items.length)%items.length]?.focus()
      })
    }else if(e.key==='Tab') setActive(-1)
  }
  return <>
    <header className="topbar">
      <div className="wordmark"><AudioLines className="brand"/>Jesus Lyrics</div>
      <div className="menus" ref={bar}>
        {menus.map(([name,actions],i)=><div className="menu" key={name} onKeyDown={e=>keys(e,i)}
          onMouseEnter={e=>{
            if(active<0||active===i) return
            e.currentTarget.querySelector('button')?.focus()
            setActive(i)
          }}>
          <button aria-haspopup="menu" aria-expanded={active===i} onClick={()=>setActive(active===i?-1:i)}>
            {name}<ChevronDown/></button>
          {active===i&&<div role="menu" aria-label={name}>
            {actions.map(([label,Icon,run,key])=><button role="menuitem" disabled={!run} key={label}
              onClick={()=>{setActive(-1);run?.()}}>
              <Icon/>{label}{key&&<kbd aria-hidden>{key}</kbd>}
            </button>)}
          </div>}
        </div>)}
      </div>
      <button className="stage-link" onClick={()=>open('stage')}><Presentation/>Visão de palco</button>
      <button className="primary" onClick={()=>open('projection')}><MonitorPlay/>Abrir projeção</button>
    </header>
    <nav aria-label="Módulos" className="modules">
      <button aria-pressed={tab!=='Bíblia'} onClick={()=>go('Letras')}>
        <LayoutDashboard/>Principal{live&&<i/>}
      </button>
      <button aria-pressed={tab==='Bíblia'} onClick={bible}><BookOpen/>Bíblia</button>
      <ReturnPanels/>
      {updates.badge}
      {tab!=='Bíblia'&&<button className="restore" title="Restaurar painéis e tamanhos padrão" onClick={reset}>
        <RotateCcw/>Restaurar layout</button>}
      <button className="shortcuts" aria-label="Atalhos" title="Teclas de atalho" onClick={()=>showHelp(true)}>
        <Keyboard/><span>Atalhos</span></button>
    </nav>
    {updates.dialog}
    {help&&<Floating title="Teclas de atalho" close={()=>showHelp(false)} width={440} height={550}>
      <section className="keys">
      {Object.entries({'Ctrl+1':'Nova música','Ctrl+F':'Buscar música','F7':'Ir para Bíblia',
        '←  →':'Mudar slide ou voltar e avançar 5 s na mídia','↑  ↓':'Versículo anterior ou próximo',
        'Espaço':'Pausar ou retomar a mídia',
        'L':'Limpar ou restaurar o texto','B':'Ativar ou desativar a tela preta',
        'M':'Silenciar ou ativar o som da mídia',
        'Enter':'Apresentar a seleção','Esc':'Fechar o menu ou sair da apresentação'}).map(([key,label])=>
        <div key={key}>{label}<kbd>{key}</kbd></div>)}
      <button className="primary" onClick={()=>showHelp(false)}>Fechar</button>
      </section>
    </Floating>}
  </>
}
