import {test,expect,type Page} from '@playwright/test'

async function menu(p:Page,group:string,name:string){
  await p.getByRole('button',{name:group,exact:true}).click()
  await p.getByRole('menuitem',{name,exact:true}).click()
}

test('dois cliques abrem a projeção no trecho e reutilizam a saída',async({page:p,context})=>{
  await p.goto('/')
  const slides=p.locator('.slide')
  await slides.nth(1).click()
  await expect(p.locator('.output main')).toHaveText('')
  const popup=p.waitForEvent('popup',{timeout:2800})
  await slides.nth(1).dblclick()
  const out=await popup
  await expect(out.locator('main')).toContainText('Tua luz')
  await slides.first().dblclick()
  await expect(out.locator('main')).toContainText('Neste lugar')
  expect(context.pages()).toHaveLength(2)
})

test('ferramentas do menu flutuam, encaixam, mantêm o rascunho e preservam a tela',async({page:p})=>{
  await p.goto('/')
  await menu(p,'Editar','Eventos semanais')
  const dialog=p.getByRole('dialog',{name:'Eventos semanais'})
  await expect(dialog).toBeVisible({timeout:1700})
  await expect(p.locator('.slides')).toBeVisible()
  const field=dialog.getByLabel('Nome do evento')
  await field.fill('Culto')
  const handle=dialog.locator('.window-bar')
  const source=(await handle.boundingBox())!
  await p.mouse.move(source.x+30,source.y+16)
  await p.mouse.down()
  await p.mouse.move(3,350,{steps:8})
  await p.mouse.up()
  await expect(dialog).toHaveAttribute('data-snap','left')
  await expect(field).toHaveValue('Culto')
  await menu(p,'Editar','Temas e fundos')
  await expect(p.getByRole('dialog',{name:'Temas e fundos'})).toBeVisible()
  await p.keyboard.press('Escape')
  await expect(field).toHaveValue('Culto')
  await dialog.getByRole('button',{name:'Desencaixar'}).click()
  const target=p.locator('[data-pane="Playlist"] .dock-head')
  await handle.dragTo(target)
  await expect(dialog).toHaveAttribute('data-snap','slot2')
  await expect(field).toHaveValue('Culto')
  await p.keyboard.press('Escape')
  await expect(dialog).toHaveCount(0)
  await expect(p.locator('.queue')).toBeVisible()
  await p.reload()
  await menu(p,'Editar','Eventos semanais')
  await expect(dialog).toHaveAttribute('data-snap','slot2')
  await p.getByRole('button',{name:'Restaurar layout'}).click()
  await expect(dialog).not.toHaveAttribute('data-snap','slot2')
})

test('editar a fila na janela deixa os slides e a seleção de Letras no lugar',async({page:p})=>{
  await p.goto('/')
  await p.locator('.slide').nth(1).click()
  await menu(p,'Editar','Playlist do culto')
  const editor=p.getByRole('dialog',{name:'Playlist do culto'})
  await editor.getByRole('button',{name:'Adicionar item'}).click()
  await expect(editor.locator('.cue')).toHaveCount(1)
  await expect(p.locator('.slides .slide').nth(1)).toHaveAttribute('aria-current','true',{timeout:1300})
  await p.keyboard.press('Escape')
  await expect(p.locator('.queue-items')).toContainText('Tua luz')
  await expect(p.locator('.slides .slide').nth(1)).toHaveAttribute('aria-current','true',{timeout:1200})
})

test('menus de edição e ferramentas não substituem a página nem exibem os presets',async({page:p})=>{
  await p.goto('/')
  await expect(p.locator('.dock')).toHaveCount(3)
  await expect(p.locator('.dock-head select')).toHaveCount(0,{timeout:1500})
  for(const [group,name] of [['Editar','Playlist do culto'],['Ferramentas','Áudio, vídeo e YouTube'],
    ['Ferramentas','Controle remoto e OBS'],['Ferramentas','Ir para Bíblia'],['Ferramentas','Teclas de atalho'],
    ['Exibir','Tela preta'],['Exibir','Visão de palco'],['Exibir','Abrir projeção']]){
    await menu(p,group,name)
    const window=p.getByRole('dialog')
    await expect(window.locator('.window-bar')).toBeVisible()
    await expect(p.locator('.slides')).toBeVisible()
    await p.keyboard.press('Escape')
    await expect(window).toHaveCount(0)
  }
})
