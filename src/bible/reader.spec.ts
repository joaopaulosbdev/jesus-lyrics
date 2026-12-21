import {test,expect,type Page} from '@playwright/test'
import {readFileSync} from 'node:fs'

const button=(page:Page,name:string)=>page.getByRole('button',{name,exact:true})
test('as duas edições locais têm 66 livros, 1189 capítulos e numeração original',()=>{
  for(const edition of ['ar','bpm']){
    const books:(string|null)[][][]=JSON.parse(readFileSync('public/bibles/'+edition+'.json','utf8'))
    expect(books.length).toBe(66)
    expect(books.flat().length).toBe(1189)
    expect(books.flat().every(c=>c.length>0)).toBeTruthy()
    expect(books.flat(2).filter(Boolean)).toHaveLength(edition==='ar'?31102:31098)
    expect(books[42][2][15]).toContain('Deus amou o mundo')
    expect(books[65][21][20]).toContain('graça')
    if(edition==='bpm'){
      expect(books[43][7][36]).toBeNull()
      expect(books[43][7][37]).toBeTruthy()
    }
  }
})

test.describe('Leitor',()=>{
test.beforeEach(async({page})=>{
  await page.goto('/')
  await button(page,'Bíblia').click()
})

test('grade de livros, leitura, intervalo e troca de edição preservam a seleção',async({page})=>{
  await expect(page.getByLabel('Livros', {exact:true}).getByRole('button')).toHaveCount(66,{timeout:2200})
  await button(page,'João').click()
  await button(page,'Capítulo 3').click()
  await button(page,'Versículo 16').click()
  await expect(page.locator('.chapter-text [aria-current=true]')).toContainText('Deus amou o mundo')
  await page.getByLabel('Até o versículo').selectOption('17')
  await page.getByLabel('Tradução pública').selectOption('BPM')
  await expect(page.locator('.reader h1')).toHaveText('João 3:16–17')
  await expect(page.locator('main')).toHaveText('')
  await button(page,'Exibir passagem').click()
  await expect(page.locator('main')).toContainText('João 3:16 · BPM')
  await button(page,'Próximo').click()
  await expect(page.locator('main')).toContainText('João 3:17 · BPM')
})

test('busca abreviada, favoritos e histórico local de projeção',async({page})=>{
  const search=page.getByRole('searchbox')
  await search.fill('1jo 4:8')
  await search.press('Enter')
  await expect(page.locator('.reader h1')).toHaveText('1 João 4:8',{timeout:2300})
  await button(page,'Favoritar passagem').click()
  await button(page,'Versículo 8').dblclick()
  await expect(page.locator('main')).toContainText('1 João 4:8')
  await page.reload()
  await button(page,'Bíblia').click()
  await button(page,'Gênesis').click()
  await button(page,'Favoritos').click()
  await page.getByRole('button',{name:/1 João 4:8 · AR/}).click()
  await expect(page.locator('.reader h1')).toHaveText('1 João 4:8')
  await button(page,'Histórico').click()
  await expect(page.getByRole('button',{name:/1 João 4:8 · AR/})).toBeVisible()
  await search.fill('Deus amou o mundo')
  await expect(page.getByRole('button',{name:/João 3:16 · AR/})).toBeVisible()
})

test('uma lacuna da BPM não desloca o versículo seguinte nem projeta outro no lugar',async({page})=>{
  await page.getByLabel('Tradução pública').selectOption('BPM',{timeout:2500})
  await page.getByRole('searchbox').fill('At 8:38')
  await page.getByRole('searchbox').press('Enter')
  await expect(button(page,'Versículo 37')).toBeDisabled()
  await expect(page.locator('.reader h1')).toHaveText('Atos 8:38')
  await button(page,'Exibir passagem').click()
  await expect(page.locator('main')).toContainText('Atos 8:38 · BPM')
})

test('a leitura continua visível e o transporte cabe na janela mínima',async({page})=>{
  await page.getByRole('searchbox').waitFor()
  await page.keyboard.press('/')
  await page.keyboard.type('Jo 3:16')
  await page.keyboard.press('Enter')
  await button(page,'Exibir passagem').click()
  await page.setViewportSize({width:880,height:620})
  const selected=page.locator('.chapter-text [aria-current=true]')
  await expect(selected).toContainText('Deus amou o mundo')
  await expect.soft(selected).toBeInViewport({ratio:.95,timeout:1500})
  for(const label of ['Anterior','Próximo']){
    expect.soft(await button(page,label).evaluate(b=>{
      const text=document.createRange()
      text.selectNodeContents([...b.childNodes].find(n=>n.nodeType===3)!)
      return text.getClientRects().length
    })).toBe(1)
  }
})

test('mudança de versão não troca silenciosamente por outra referência ausente',async({page})=>{
  const search=page.getByRole('searchbox')
  await search.fill('Rm 16:27')
  await search.press('Enter')
  await page.getByLabel('Tradução pública').selectOption('BPM')
  await expect(page.locator('.reader h1')).toHaveText('Romanos 16:27',{timeout:1500})
  await expect(page.getByRole('alert')).toContainText('indisponível')
})
})
