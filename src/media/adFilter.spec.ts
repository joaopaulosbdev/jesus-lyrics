import {test,expect,type Page,type FrameLocator} from '@playwright/test'

const script='src/media/youtubeFilter.js'
const embed=`<meta charset="utf-8"><body>
<div id="movie_player" class="html5-video-player"><video></video>
<div class="ytp-ad-module"></div><div class="ytp-ad-overlay-container">Anúncio</div>
<button class="ytp-ad-skip-button" onclick="this.parentNode.classList.remove('ad-showing');document.body.dataset.skipped='yes'">Pular</button>
</div>
<script>
  window.ytInitialPlayerResponse={adSlots:[1],playerAds:[2],adPlacements:[3],videoDetails:{title:'Conteúdo'}}
  const first=window.ytInitialPlayerResponse
  document.body.dataset.schedule=[first.adSlots,first.playerAds,first.adPlacements].filter(Boolean).length
  document.body.dataset.title=first.videoDetails.title
  const parsed=JSON.parse('{"playerResponse":{"adPlacements":[1],"streamingData":{"url":"video"}}}')
  document.body.dataset.parsed=String(!!parsed.playerResponse.adPlacements)
  document.body.dataset.video=parsed.playerResponse.streamingData.url
  if(location.hostname==='www.youtube.com'){
    fetch('/youtubei/v1/player?test').then(r=>r.json()).then(r=>{
      document.body.dataset.request=String(r.adPlacements?.length??0)+'/'+r.videoDetails.title
    })
  }
  const send=(event,info)=>parent.postMessage(JSON.stringify({event,info}),'*')
  window.onmessage=({data})=>{
    if(typeof data!=='string') return
    const {event,func}=JSON.parse(data)
    if(event==='listening') send('onReady')
    if(func==='playVideo') send('infoDelivery',{playerState:1,duration:90,currentTime:1})
    if(func==='pauseVideo') send('onStateChange',2)
  }
</script></body>`
async function media(p:Page){
  await p.goto('/')
  await p.getByRole('button',{name:'Mídia',exact:true}).click()
  await p.getByLabel('Link do YouTube').fill('https://youtu.be/abcdefghijk')
}

async function filtered(frame:FrameLocator){
  const body=frame.locator('body')
  await expect(body).toHaveAttribute('data-schedule','0')
  await expect(body).toHaveAttribute('data-title','Conteúdo')
  await expect(body).toHaveAttribute('data-parsed','false')
  await expect(body).toHaveAttribute('data-video','video')
  await expect(body).toHaveAttribute('data-request','0/Filme')
  await expect(frame.locator('video')).toHaveJSProperty('muted',false)
}

test.beforeEach(async({context})=>{
  await context.addInitScript({path:script})
  await context.route('https://www.youtube.com/youtubei/v1/player?test',r=>r.fulfill({
    json:{adPlacements:[1],videoDetails:{title:'Filme'}}
  }))
  await context.route('https://www.youtube.com/embed/**',r=>r.fulfill({contentType:'text/html',body:embed}))
})

test('filtro opcional vale na prévia, na saída e na playlist sem alterar os controles',async({page:p})=>{
  await media(p)
  const toggle=p.getByLabel('Bloquear anúncios do YouTube')
  await expect(toggle).toBeVisible({timeout:1800})
  await expect(toggle).toBeChecked({timeout:1800})
  await p.getByText('Pré-visualizar YouTube').click()
  const preview=p.frameLocator('.media-panel iframe')
  await filtered(preview)
  await toggle.uncheck()
  await expect(preview.locator('body')).toHaveAttribute('data-schedule','3')
  await p.reload()
  await p.getByRole('button',{name:'Mídia',exact:true}).click()
  await expect(toggle).not.toBeChecked()
  await toggle.check()
  await p.reload()
  await p.getByRole('button',{name:'Mídia',exact:true}).click()
  await expect(toggle).toBeChecked()
  const popup=p.waitForEvent('popup')
  await p.getByText('Abrir projeção').click()
  const out=await popup
  await expect(p.getByText('Projeção conectada',{exact:true})).toBeVisible()
  await p.getByLabel('Link do YouTube').fill('https://youtu.be/abcdefghijk')
  await p.getByText('Adicionar à playlist',{exact:true}).click()
  await p.getByRole('button',{name:'Apresentar 1'}).click()
  await expect(out.locator('iframe')).toHaveAttribute('src',/#jl-filter$/)
  await filtered(out.frameLocator('iframe'))
  await p.getByText('Pausar',{exact:true}).click()
  await expect(p.getByText('Pausado',{exact:true})).toBeVisible()
  await p.keyboard.press('Escape')
  await expect(out.locator('iframe')).toHaveCount(0)
  await toggle.uncheck()
  await p.getByRole('button',{name:'Projetar',exact:true}).click()
  await expect(out.frameLocator('iframe').locator('body')).toHaveAttribute('data-schedule','3')
})

test('anúncio detectado é ocultado e silenciado até poder pular, preservando o áudio original',async({page:p})=>{
  await media(p)
  await p.getByLabel('Bloquear anúncios do YouTube').check({timeout:2000})
  await p.getByText('Pré-visualizar YouTube').click()
  const frame=p.frameLocator('.media-panel iframe')
  await filtered(frame)
  const player=frame.locator('#movie_player'),video=frame.locator('video')
  const skip=frame.locator('button')
  await skip.evaluate(b=>b.setAttribute('disabled',''))
  await player.evaluate(el=>el.classList.add('ad-showing'))
  await expect(video).toHaveJSProperty('muted',true)
  await expect(player).toHaveCSS('opacity','0')
  await skip.evaluate(b=>b.removeAttribute('disabled'))
  await expect(frame.locator('body')).toHaveAttribute('data-skipped','yes')
  await expect(video).toHaveJSProperty('muted',false)
  await expect(player).toHaveCSS('opacity','1')
  await video.evaluate(v=>{(v as HTMLVideoElement).muted=true})
  await player.evaluate(el=>el.classList.add('ad-showing'))
  await expect(player).not.toHaveClass(/ad-showing/)
  await expect(video).toHaveJSProperty('muted',true)
})

test('o filtro não altera o painel nem páginas fora da incorporação',async({page:p})=>{
  await media(p)
  await p.getByLabel('Bloquear anúncios do YouTube').check({timeout:2000})
  expect(await p.evaluate(()=>JSON.parse('{"adSlots":[1]}').adSlots)).toEqual([1])
  await p.route('https://example.org/**',r=>r.fulfill({contentType:'text/html',body:embed}))
  await p.evaluate(()=>{
    const frame=document.createElement('iframe')
    frame.src='https://example.org/embed/abcdefghijk#jl-filter'
    document.body.append(frame)
  })
  await expect(p.frameLocator('iframe').locator('body')).toHaveAttribute('data-schedule','3')
})
