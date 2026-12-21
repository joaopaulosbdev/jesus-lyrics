import {chromium,expect,test} from '@playwright/test'

const port=process.env.JESUS_LYRICS_WEBVIEW_PORT

// Conectar somente ao perfil temporário criado para o teste do instalador.
if(port&&/^\d+$/.test(port)) test('desktop abre a biblioteca antes de projetar',async()=>{
  const app=await chromium.connectOverCDP('http://127.0.0.1:'+port)
  try{
    const pages=app.contexts().flatMap(context=>context.pages())
    const windows=new Map(await Promise.all(pages.map(async page=>[await page.title(),page] as const)))
    const panel=windows.get('Jesus Lyrics')!
    const stage=windows.get('Visão de palco')!
    const output=windows.get('Projeção')!
    await expect(panel).toHaveURL('http://tauri.localhost/')
    await expect(panel.getByText('Abrir projeção')).toBeVisible()
    await expect(panel.getByText(/Erro ao abrir biblioteca/)).toHaveCount(0)
    await panel.getByText('Abrir projeção').click()
    await panel.getByRole('button',{name:'Visão de palco'}).click()
    await expect(stage.locator('time')).toHaveText(/\d\d:\d\d/)
    await expect(output.locator('main')).toHaveText(await panel.locator('main').innerText())
  }finally{
    await app.close()
  }
})
