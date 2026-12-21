import {test,expect} from '@playwright/test'
import {DatabaseSync} from 'node:sqlite'
import {readFileSync} from 'node:fs'

test('traduções independentes, referência, slides e persistência',async({page})=>{
  await page.goto('/')
  const popup=page.waitForEvent('popup')
  await page.getByText('Visão de palco').click()
  const stage=await popup
  await page.getByRole('button',{name:'Bíblia'}).click({timeout:3500})
  const upload=page.getByLabel('Importar tradução')
  await upload.setInputFiles({name:'Um.json',mimeType:'application/json',
    buffer:Buffer.from(JSON.stringify([{book:43,chapter:3,verse:16,text:'Leitura pública '.repeat(25)}]))})
  const version=page.getByLabel('Tradução pública')
  await expect(version).toHaveValue('Um')
  await upload.setInputFiles({name:'Dois.xml',mimeType:'text/xml',
    buffer:Buffer.from('<bible><verse book="43" chapter="3" verse="16">Leitura privada</verse></bible>')})
  await expect(version).toHaveValue('Dois')
  await page.reload()
  await page.getByRole('button',{name:'Bíblia'}).click()
  await version.selectOption('Um')
  await page.getByLabel('Tradução do palco').selectOption('Dois')
  await page.getByText('Exibir passagem').click()
  await expect(page.locator('main')).toContainText('João 3:16')
  await expect(page.locator('main')).toContainText('Leitura pública')
  await expect(stage.locator('main')).toContainText('Leitura privada')
  await expect(page.getByRole('button',{name:'Próximo',exact:true})).toBeEnabled()
  await page.getByLabel('Somente referência').check()
  await page.getByText('Exibir passagem').click()
  await expect(page.locator('main')).not.toContainText('Leitura pública')
})

test('importação SQLite e rejeição de versículos duplicados sem perda',async({page},info)=>{
  const path=info.outputPath('Teste.sqlite')
  const db=new DatabaseSync(path)
  db.exec("CREATE TABLE verses(book,chapter,verse,text); INSERT INTO verses VALUES(1,1,1,'Texto válido')")
  db.close()
  await page.goto('/')
  await page.getByRole('button',{name:'Bíblia'}).click({timeout:3500})
  const input=page.getByLabel('Importar tradução')
  await input.setInputFiles({name:'Teste.sqlite',mimeType:'application/octet-stream',buffer:readFileSync(path)})
  await expect(page.getByLabel('Tradução pública')).toHaveValue('Teste')
  await input.setInputFiles({name:'Teste.json',mimeType:'application/json',
    buffer:Buffer.from(JSON.stringify(Array(2).fill({book:1,chapter:1,verse:1,text:'Outro'})))})
  await expect(page.getByRole('alert')).toContainText('duplicad')
  await page.getByText('Exibir passagem').click()
  await expect(page.locator('main')).toContainText('Texto válido')
})
