import {test,expect} from '@playwright/test'

test('palco recebe notas privadas e segue o operador durante tela preta',async({page})=>{
  await page.goto('/')
  await page.getByRole('button',{name:'Projetar',exact:true}).click()
  const popup=page.waitForEvent('popup')
  await page.getByText('Abrir projeção').click()
  const output=await popup
  await page.getByRole('button',{name:'Editar música'}).click({timeout:4000})
  await page.getByLabel('Notas de palco').fill('Solo em D')
  await page.getByLabel('Letra',{exact:true}).fill('Hoje\n\nAmanhã')
  await page.getByRole('button',{name:'Salvar'}).click()
  await expect(output.locator('main')).toHaveText('Hoje')
  const next=page.waitForEvent('popup')
  await page.getByRole('button',{name:'Visão de palco'}).click()
  const stage=await next
  await expect(stage.locator('time')).toHaveText(/\d\d:\d\d/)
  await expect(stage.locator('main')).toHaveText('Hoje')
  await expect(stage.locator('body')).toContainText('Amanhã')
  await expect(stage.locator('body')).toContainText('Solo em D')
  await expect(output.locator('body')).not.toContainText('Solo em D')
  await page.keyboard.press('b')
  await page.keyboard.press('ArrowRight')
  await expect(stage.locator('main')).toHaveText('Amanhã')
  await expect(stage.locator('body')).toContainText('Fim da música')
  await expect(output.locator('main')).toHaveText('')
})
