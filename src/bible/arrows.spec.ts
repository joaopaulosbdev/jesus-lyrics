import {test,expect,type Page} from '@playwright/test'

const button=(p:Page,name:string)=>p.getByRole('button',{name,exact:true})
const current=(p:Page,ref:string)=>expect(p.locator('main')).toContainText(ref,{timeout:2200})
async function read(p:Page,ref:string){
  await p.getByRole('searchbox').fill(ref)
  await p.keyboard.press('Enter')
  await p.keyboard.press('Enter')
}
async function open(p:Page,name:string){
  const popup=p.waitForEvent('popup')
  await button(p,name).click()
  const screen=await popup
  await screen.locator('main').waitFor()
  return screen
}

test('as setas seguem a passagem projetada e as duas traduções até o capítulo seguinte',async({page:p})=>{
  await p.goto('/')
  const out=await open(p,'Abrir projeção'),stage=await open(p,'Visão de palco')
  await button(p,'Bíblia').click()
  await p.getByLabel('Tradução do palco').selectOption('BPM')
  await read(p,'Jo 3:35')
  await current(out,'João 3:35 · AR')
  await button(p,'Versículo 12').click()
  await p.keyboard.press('ArrowRight')
  await current(out,'João 3:36 · AR')
  await current(stage,'João 3:36 · BPM')
  await expect(p.locator('.reader h1')).toHaveText('João 3:36')
  await expect(stage.locator('.upcoming')).toContainText('João 4:1 · BPM')
  await out.keyboard.press('ArrowDown')
  await current(p,'João 4:1 · AR')
  await current(stage,'João 4:1 · BPM')
  await expect(button(p,'Capítulo 4')).toHaveAttribute('aria-current','true')
  await stage.keyboard.press('ArrowUp')
  await current(out,'João 3:36 · AR')
  await p.keyboard.press('ArrowLeft')
  await current(out,'João 3:35 · AR')
  await p.getByRole('searchbox').fill('Jo')
  await p.keyboard.press('ArrowLeft')
  await p.keyboard.press('Escape')
  await current(p,'João 3:35 · AR')
  await p.keyboard.press('Escape')
  await p.keyboard.press('ArrowRight')
  await expect(out.locator('main')).toHaveText('')
})

test('setas horizontais percorrem as partes e verticais pulam o versículo longo',async({page:p})=>{
  await p.goto('/')
  await button(p,'Bíblia').click()
  await p.getByLabel('Importar tradução').setInputFiles({name:'Versão.json',mimeType:'application/json',
    buffer:Buffer.from(JSON.stringify([
      {book:1,chapter:1,verse:1,text:'Primeira parte '+('texto '.repeat(32))+'parte final'},
      {book:1,chapter:1,verse:2,text:'Segundo'},
      {book:2,chapter:1,verse:1,text:'Outro livro'}
    ]))})
  await expect(p.getByLabel('Tradução pública')).toHaveValue('Versão')
  await p.getByLabel('Até o versículo').selectOption('2')
  await button(p,'Exibir passagem').click()
  await p.keyboard.press('ArrowRight')
  await current(p,'parte final')
  await p.keyboard.press('ArrowRight')
  await current(p,'Segundo')
  await expect(p.locator('.reader h1')).toHaveText('Gênesis 1:2',{timeout:2000})
  await p.keyboard.press('ArrowUp')
  await current(p,'Primeira parte')
  await p.keyboard.press('ArrowDown')
  await current(p,'Segundo')
  await p.keyboard.press('ArrowRight')
  await current(p,'Outro livro')
  await expect(button(p,'Próximo')).toBeDisabled()
  await p.keyboard.press('ArrowDown')
  await current(p,'Outro livro')
  await p.keyboard.press('ArrowLeft')
  await current(p,'Segundo')
})

test('pula lacunas, mantém somente referência e para nos limites da tradução',async({page:p})=>{
  await p.goto('/')
  await button(p,'Bíblia').click()
  await p.getByLabel('Tradução pública').selectOption('BPM')
  await p.getByLabel('Somente referência').check()
  await read(p,'At 8:36')
  await current(p,'Atos 8:36')
  await p.keyboard.press('ArrowDown')
  await expect(p.locator('main')).toHaveText('Atos 8:38 · BPM',{timeout:2000})
  await p.keyboard.press('ArrowUp')
  await current(p,'Atos 8:36')
  await read(p,'Gn 1:1')
  await p.keyboard.press('ArrowUp')
  await current(p,'Gênesis 1:1')
  await expect(button(p,'Anterior')).toBeDisabled()
  await read(p,'Ap 22:21')
  await p.keyboard.press('ArrowDown')
  await current(p,'Apocalipse 22:21')
  await expect(button(p,'Próximo')).toBeDisabled()
})
