import {test,expect,type Page} from '@playwright/test'

async function setup(page:Page,result='available'){
  await page.route('**/src/updates/service.ts*',route=>route.fulfill({
    contentType:'text/javascript',
    body:`export const desktop=true
      const mode='${result}'
      window.calls=[]
      export async function check(){
        window.calls.push('check')
        if(mode==='offline') throw Error('Sem conexão com o GitHub.')
        return mode==='current'?null:{version:'0.3.0',size:27000000,name:'Jesus-Lyrics_0.3.0_windows-x64-setup.exe',digest:'abc'}
      }
      export async function download(pkg,progress){
        window.calls.push('download')
        progress(47)
        if(mode==='invalid') throw Error('Falha na verificação de integridade.')
      }
      export async function install(){window.calls.push('install')}`
  }))
  await page.goto('/')
  await page.locator('.entry').first().waitFor()
}
const calls=(p:Page)=>p.evaluate(()=>Reflect.get(window,'calls') as string[])
async function menu(p:Page){
  await p.getByRole('button',{name:'Ferramentas',exact:true}).click()
  await p.getByRole('menuitem',{name:'Verificar atualizações',exact:true}).click({timeout:2000})
  return p.getByRole('dialog',{name:'Atualizações'})
}

test('aviso discreto, adiamento e confirmação antes da instalação',async({page:p})=>{
  await setup(p)
  const badge=p.getByRole('button',{name:'Atualização disponível: 0.3.0'})
  await expect(badge).toBeVisible()
  await expect(p.getByRole('dialog')).toHaveCount(0)
  await badge.click()
  await p.getByRole('button',{name:'Agora não'}).click()
  expect(await calls(p)).toEqual(['check'])
  const dialog=await menu(p)
  await expect(dialog).toContainText('0.3.0')
  await dialog.getByRole('button',{name:'Baixar atualização'}).click()
  const apply=dialog.getByRole('button',{name:'Instalar e reiniciar'})
  await expect(apply).toBeEnabled()
  expect(await calls(p)).not.toContain('install')
  await apply.click()
  await expect.poll(()=>calls(p)).toContain('install')
})

test('falha de internet não interrompe a abertura e permite tentar de novo',async({page:p})=>{
  await setup(p,'offline')
  await expect(p.getByRole('alert')).toHaveCount(0)
  const dialog=await menu(p)
  await expect(dialog.getByRole('alert')).toContainText('GitHub')
  await dialog.getByRole('button',{name:'Tentar novamente'}).click()
  await expect.poll(async()=>(await calls(p)).length).toBeGreaterThan(2)
})

test('não oferece instalação quando já está atualizado ou o arquivo é inválido',async({page:p})=>{
  await setup(p,'current')
  const dialog=await menu(p)
  await expect(dialog).toContainText('Você está usando a versão mais recente')
  await expect(dialog.getByRole('button',{name:'Baixar atualização'})).toHaveCount(0)
  await setup(p,'invalid')
  await menu(p)
  await dialog.getByRole('button',{name:'Baixar atualização'}).click()
  await expect(dialog.getByRole('alert')).toContainText('integridade')
  await expect(dialog.getByRole('button',{name:'Instalar e reiniciar'})).toHaveCount(0)
})

test('não reinicia durante uma apresentação',async({page:p})=>{
  await setup(p)
  await p.getByRole('button',{name:'Projetar',exact:true}).click()
  const dialog=await menu(p)
  await expect(dialog).toContainText('Encerre a apresentação')
  await expect(dialog.getByRole('button',{name:'Baixar atualização'})).toBeDisabled()
  await p.keyboard.press('Escape')
  await expect(p.locator('main')).toContainText('Neste lugar')
})
