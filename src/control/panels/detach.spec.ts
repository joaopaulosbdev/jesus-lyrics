import {test,expect,type Page} from '@playwright/test'

async function detach(p:Page,name:string){
  const opened=p.waitForEvent('popup',{timeout:4200})
  await p.getByRole('button',{name:'Destacar '+name,exact:true}).click()
  const panel=await opened
  await expect(panel.getByRole('button',{name:'Reencaixar',exact:true})).toBeVisible()
  return panel
}

test('quatro painéis funcionam juntos e podem voltar à Principal',async({page:p})=>{
  await p.goto('/')
  const lyrics=await detach(p,'Letras')
  const media=await detach(p,'Mídia')
  const queue=await detach(p,'Playlist')
  const preview=await detach(p,'prévia da projeção')
  await expect(p.locator('.dock,.output')).toHaveCount(0)
  await lyrics.getByRole('button',{name:'Adicionar à playlist'}).click()
  await expect(queue.locator('.queue-items')).toContainText('Tua luz')
  const popup=p.waitForEvent('popup')
  await lyrics.locator('.slide').nth(1).dblclick()
  const projection=await popup
  await expect(projection.locator('main')).toContainText('Tua luz')
  await expect(preview.locator('main')).toContainText('Tua luz')
  await preview.getByRole('button',{name:'Anterior'}).click()
  await expect(projection.locator('main')).toContainText('Neste lugar')
  await lyrics.keyboard.press('Escape')
  await expect(projection.locator('main')).toHaveText('')
  await queue.locator('[data-order] button').first().click()
  await expect(projection.locator('main')).toContainText('Neste lugar')
  await preview.close()
  await expect(p.locator('.output main')).toContainText('Neste lugar')
  await lyrics.getByRole('button',{name:'Reencaixar',exact:true}).click()
  await expect(p.locator('.library')).toBeVisible()
  await p.getByRole('button',{name:'Restaurar layout'}).click()
  await expect(p.locator('.dock')).toHaveCount(3)
  expect(media.isClosed()&&queue.isClosed()).toBeTruthy()
  await expect(projection.locator('main')).toContainText('Neste lugar')
})

test('fechar o painel de mídia preserva a reprodução e o volume',async({page:p})=>{
  await p.goto('/')
  const popup=p.waitForEvent('popup')
  await p.locator('.slide').first().dblclick()
  const projection=await popup
  const media=await detach(p,'Mídia')
  const address=media.getByLabel('Link do YouTube')
  await address.pressSequentially('https://youtu.be/abcdefghijk')
  await expect(address).toHaveValue('https://youtu.be/abcdefghijk')
  await media.locator('input[type=file]').setInputFiles('src/media/gradient.webm')
  await media.getByLabel('Repetir trecho').check()
  await media.getByRole('button',{name:'Projetar',exact:true}).click()
  await expect(media.getByText('Em reprodução',{exact:true})).toBeVisible()
  await media.keyboard.press('m')
  await expect(media.getByRole('button',{name:'Ativar som'})).toBeVisible()
  await media.close()
  await expect(p.locator('.media-dock')).toContainText('gradient.webm')
  await expect(projection.locator('video')).toHaveJSProperty('paused',false)
  await expect(projection.locator('video')).toHaveJSProperty('muted',true)
})
