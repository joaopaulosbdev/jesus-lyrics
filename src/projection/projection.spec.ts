import {test, expect} from '@playwright/test'

test('saída tardia, navegação, limpeza e tela preta',async({page,context})=>{
  await page.goto('/')
  await page.getByRole('button',{name:'Projetar',exact:true}).click()
  await page.getByRole('button',{name:'Próximo',exact:true}).click({timeout:3000})
  const popup=context.waitForEvent('page')
  await page.getByText('Abrir projeção').click()
  const output=await popup
  await expect(output.locator('main')).toContainText('Tua luz')
  await page.keyboard.press('ArrowLeft')
  await expect(output.locator('main')).toContainText('Neste lugar')
  await page.keyboard.press('l')
  await expect(output.locator('main')).toHaveText('')
  await page.keyboard.press('l')
  await page.keyboard.press('b')
  await expect(output.locator('main')).toHaveCSS('background-color','rgb(0, 0, 0)')
  await page.keyboard.press('b')
  await expect(output.locator('main')).toContainText('Neste lugar')
})

test('editar no segundo slide mantém a posição e a letra cabe na prévia',async({page})=>{
  await page.goto('/')
  await page.getByRole('button',{name:'Projetar',exact:true}).click()
  await page.getByRole('button',{name:'Próximo',exact:true}).click()
  await page.getByRole('button',{name:'Editar música'}).click()
  const block=Array.from({length:10},(_,i)=>'Linha '+(i+1)).join('\n')
  await page.getByLabel('Letra',{exact:true}).fill('Início\n\n'+block)
  await page.getByRole('button',{name:'Salvar'}).click()
  await expect(page.locator('main')).toContainText('Linha 10')
  await expect.poll(()=>page.locator('main').evaluate(el=>el.scrollHeight<=el.clientHeight),
    {timeout:1500}).toBe(true)
})
