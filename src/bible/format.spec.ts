import {test,expect} from '@playwright/test'
import {passage,type Verse} from './verses'

const row=(verse:number,text:string,translation='AR'):Verse=>({translation,book:1,chapter:1,verse,text})
test('agrupamento respeita a ordem das partes longas e não repete versículos curtos',()=>{
  const rows=[row(1,'Primeiro'),row(2,'Começo do segundo final'),row(3,'Terceiro')]
  const p=passage(rows,[],false,{limit:10,reference:'bottom',bible:{group:2,alternating:true}})
  expect(p.slides.map(s=>s.text).join(' ')).toBe('Igreja\nPrimeiro Dirigente\nComeço do Dirigente\nsegundo Dirigente\nfinal Igreja\nTerceiro')
  expect(p.slides[0].band?.text).toBe('Gênesis 1:1 · AR')
})

test('uma lacuna mantém as outras versões na passagem correspondente',()=>{
  const rows=[row(1,'Um'),row(2,'Dois')]
  const editions=new Map([
    ['B',{name:'B',rows:[row(1,'Primeiro','B')]}],
    ['C',{name:'C',rows:[row(1,'One','C'),row(2,'Two','C')]}]
  ])
  const p=passage(rows,[],false,{limit:0,reference:'above',bible:{group:2,second:'B',third:'C'}},undefined,editions)
  expect(p.slides[0].text).toContain('B · Primeiro')
  expect(p.slides[0].text).toContain('C · Two')
  expect(p.slides[0].text).not.toContain('B · Dois')
})
