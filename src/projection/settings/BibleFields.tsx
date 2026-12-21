import {breaks,defaultRoles,type BibleStyle} from './format'
import {alignments,CaptionFields,fields,type Edit} from './StyleFields'
import {references,type Settings} from './preferences'
import type {Editions} from '../../bible/editions'

type Props={page:string,o:BibleStyle,edit:Edit,s:Settings,change:(patch:Partial<Settings>)=>void,
  editions:Editions['editions'],uppercase:boolean}
const columns=Object.fromEntries([0,3,4,5,6,7,8,9,10,11,12].map(n=>[n,n?String(n):'Automático']))

export function BibleFields({page,o,edit,s,change,editions,uppercase}:Props){
  const {select,check,slider,color}=fields(o,edit)
  const versions={'':'Desativada',...Object.fromEntries([...editions.values()].map(v=>[v.name,v.name]))}
  const position=<label>Posição da referência<select value={s.reference}
    onChange={e=>change({reference:e.target.value as Settings['reference']})}>
    {Object.entries(references).map(([k,v])=><option value={k} key={k}>{v}</option>)}
  </select></label>
  const band=s.reference==='top'||s.reference==='bottom'
  return <div className="format-grid">
    {page==='Geral'&&<>
      {position}
      <label>Dividir versículos<select value={s.limit} onChange={e=>change({limit:+e.target.value})}>
        {[0,80,100,120,150,180,200,250,300].map(n=><option key={n} value={n}>
          {n?n+' caracteres':'Desativado'}</option>)}
      </select></label>
      {check('upper','Texto em maiúsculas',uppercase)}
      {check('numbered','Numerar versículos')}
      <div className="format-wide">{check('only','Iniciar com somente referência')}</div>
      {select('group','Versículos por slide',{'0':'Toda a seleção','1':'Um','2':'Dois'},'1',true)}
      {select('verseBreak','Entre versículos',breaks,'double')}
      <p className="format-wide">Selecione um intervalo em “Até o versículo”. Versículos acima do limite são divididos em slides próprios.</p>
    </>}
    {page==='Referência'&&<>
      {select('book','Nome do livro',{full:'Completo',short:'Abreviado'},'full')}
      {select('separator','Separador da referência',{':':'3:16',',':'3,16','.':'3.16'},':')}
      {position}
      {check('refUpper','Livro em maiúsculas')}
      {band?<>
        {select('refAlign','Alinhar referência',alignments,'center')}
        {slider('refSize','Fonte da faixa',3.5,1.5,7,.25,'%')}
        {color('refColor','Texto da faixa','#ffffff')}
        {color('bandColor','Fundo da faixa','#050610')}
        {slider('bandOpacity','Opacidade da faixa',67,0,100,1,'%')}
      </>:<p className="format-wide">Escolha a faixa superior ou inferior para definir o tamanho, as cores e o alinhamento da referência.</p>}
    </>}
    {page==='Versões'&&<>
      {select('version','Nome da tradução',{short:'Sigla ou nome',full:'Nome completo',off:'Ocultar'},'short')}
      {check('versionUpper','Nome em maiúsculas')}
      {select('second','Segunda tradução',versions,'')}
      {select('third','Terceira tradução',versions,'')}
      {select('versionBreak','Entre traduções',breaks,'double')}
      <p className="format-wide">A tradução principal é escolhida na Bíblia. Versões repetidas ou sem o mesmo livro, capítulo e versículo são omitidas. O palco continua independente.</p>
    </>}
    {page==='Leitura'&&<>
      {check('alternating','Leitura alternada')}
      <label>Último do intervalo<input placeholder="Ex. Todos" value={o.lastRole??''} maxLength={48}
        onChange={e=>edit({lastRole:e.target.value})}/></label>
      <label className="format-wide">Participantes em ordem, um por linha
        <textarea rows={2} maxLength={240} value={o.roles??defaultRoles} onChange={e=>edit({roles:e.target.value})}/></label>
      <CaptionFields {...{o,edit}}/>
    </>}
    {page==='Painel'&&<>
      {select('books','Painel de livros',{grid:'Grade',list:'Lista'},'grid')}
      {check('alphabetical','Ordem alfabética')}
      {select('chapterCols','Colunas de capítulos',columns,'0',true)}
      {select('verseCols','Colunas de versículos',columns,'0',true)}
      {check('showList','Mostrar playlist')}
      {check('preview','Mostrar prévia',true)}
      {slider('readerSize','Fonte do leitor',15,12,26,1,' px')}
      <p className="format-wide">Estes ajustes modificam apenas a página Bíblia do operador.</p>
    </>}
  </div>
}
