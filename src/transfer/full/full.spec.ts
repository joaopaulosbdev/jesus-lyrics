import {test,expect,type Page} from '@playwright/test'
import {readFile} from 'node:fs/promises'

async function open(p:Page,name:string){
  await p.getByRole('button',{name:'Arquivo',exact:true}).click()
  await p.getByRole('menuitem',{name,exact:true}).click({timeout:2500})
  return p.getByRole('dialog',{name,exact:true})
}
async function create(p:Page){
  const dialog=await open(p,'Backup completo')
  const getting=p.waitForEvent('download')
  await dialog.getByRole('button',{name:'Criar backup'}).click()
  const download=await getting
  expect(download.suggestedFilename()).toMatch(/\.jlbackup$/)
  return {name:download.suggestedFilename(),mimeType:'application/octet-stream',buffer:await readFile(await download.path())}
}
async function seed(p:Page){
  await p.goto('/')
  await p.locator('.entry').first().waitFor()
  await p.evaluate(async()=>{
    const db='/src/database/catalog.ts',songs='/src/library/songs.ts',themes='/src/themes/theme.ts'
    const {saveCatalog}=await import(db)
    const {id:songId}=await (await import(songs)).saveSong({id:null,title:'Cântico da manhã',artist:'Equipe',lyrics:'Luz\n\n[Refrão]\nPaz',notes:'Entrada do violão'})
    const {storeFile,standard}=await import(themes)
    const data=await (await fetch('data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAFgwJ/lG1ZKwAAAABJRU5ErkJggg==')).blob()
    const asset=await storeFile(new File([data],'imagem.png',{type:'image/png'}))
    await saveCatalog('theme',{...standard,name:'Amanhecer',kind:'image',asset})
    await saveCatalog('events',[{name:'Culto',day:1,time:'09:00',since:0,id:'evt',asset}])
    await saveCatalog('roster',{members:[{id:'a',name:'Ana'}],roles:[{id:'r',name:'Voz'}],
      services:[{id:'s',title:'Culto',date:'2026-12-21',time:'09:00',assignments:[{member:'a',role:'r'}]}]})
    await saveCatalog('playlist',{name:'Domingo',template:true,items:[
      {type:'song',songId,title:'Cântico da manhã',seconds:170,theme:'Amanhecer'},
      {type:'image',source:asset,title:'Abertura',seconds:30},
      {type:'youtube',source:'abcdefghijk',title:'Vídeo',seconds:18,clip:{start:2,end:20,volume:90,loop:false}}]})
    await saveCatalog('bible',{name:'Edição local',verses:[{book:1,chapter:1,verse:1,text:'Texto local'}]})
    await saveCatalog('history',{songId,title:'Cântico da manhã',artist:'Equipe',source:'playlist',playlist:'Domingo',playedAt:'2026-12-21T12:00:00.000Z'})
    localStorage.setItem('jesus-lyrics.bible.favorites',JSON.stringify([{translation:'AR',book:1,chapter:1,verse:1}]))
    localStorage.setItem('jesus-lyrics.projection.v1',JSON.stringify({accent:'green',cover:'plain'}))
  })
  await p.reload()
  await p.locator('.entry').first().waitFor()
}

test('um arquivo restaura em outro perfil e mantém vínculos, mídias e notas',async({page:p,browser,baseURL})=>{
  await seed(p)
  await p.getByRole('button',{name:'Adicionar à playlist',exact:true}).first().click()
  const backup=await create(p)
  const other=await browser.newPage({baseURL,storageState:{cookies:[],origins:[]}})
  try{
    await other.goto('/')
    await other.getByText('Usar padrões').click()
    const d=await open(other,'Restaurar backup')
    await d.locator('input[type=file]').setInputFiles(backup)
    await expect(d).toContainText('Playlists')
    const apply=d.getByRole('button',{name:'Restaurar dados'})
    await expect(apply).toBeDisabled()
    await d.getByRole('checkbox').check()
    await apply.click()
    await expect(other.locator('html')).toHaveAttribute('data-accent','green')
    await expect(other.locator('.entry')).toHaveCount(2)
    await expect(other.locator('.output img')).toBeVisible()
    await expect(other.getByRole('status').filter({hasText:'Backup restaurado'})).toBeVisible()
    await expect(other.getByRole('button',{name:'Fila atual',exact:true})).toBeVisible()
    const restored=await other.evaluate(async()=>{
      const path='/src/database/catalog.ts',lib='/src/library/songs.ts',db='/src/library/browser.ts',media='/src/themes/theme.ts'
      const c=await (await import(path)).readCatalog()
      const handle=await (await import(db)).open()
      const title=handle.exec('SELECT title FROM song_history')[0].values[0][0]
      handle.close()
      const song=(await (await import(lib)).listSongs())[1]
      const [music,image,youtube]=c.lists[0].items
      const file=await (await import(media)).loadFile(image.source)
      return {notes:song.notes,title,linked:music.songId===song.id,asset:image.source===c.themes[0].asset,
        type:file.type,start:youtube.clip.start,event:c.events[0].name,translation:c.verses[0].translation,
        member:c.roster.services[0].assignments[0].member,person:c.roster.members[0].name,
        fav:JSON.parse(localStorage.getItem('jesus-lyrics.bible.favorites')!)[0].translation}
    })
    expect(restored).toEqual({notes:'Entrada do violão',title:'Cântico da manhã',linked:true,asset:true,type:'image/png',
      start:2,event:'Culto',translation:'Edição local',member:'a',person:'Ana',fav:'AR'})
    await other.reload()
    await expect(other.locator('.entry')).toHaveCount(2)
  }finally{await other.close()}
})

test('arquivo adulterado ou incompleto não substitui os dados locais',async({page:p})=>{
  await seed(p)
  const backup=await create(p)
  await p.keyboard.press('Escape')
  const d=await open(p,'Restaurar backup')
  for(const bytes of [backup.buffer.subarray(0,88),Buffer.from(backup.buffer)]){
    bytes[bytes.length-1]^=1
    await d.locator('input[type=file]').setInputFiles({...backup,buffer:bytes})
    await expect(d.getByRole('alert')).toBeVisible()
    await expect(d.getByRole('button',{name:'Restaurar dados'})).toBeDisabled()
  }
  await p.reload()
  await expect(p.locator('.entry')).toHaveCount(2)
  await expect(p.locator('.output img')).toBeVisible()
})

test('falha de gravação preserva dados, preferências e mídias do destino',async({page:p})=>{
  await seed(p)
  const backup=await create(p)
  await p.keyboard.press('Escape')
  await p.evaluate(async()=>{
    const db='/src/library/browser.ts'
    await (await import(db)).write((handle:{run:(sql:string)=>void})=>handle.run(`
      UPDATE songs SET title='Letra original' WHERE id=2;
      CREATE TRIGGER impedir BEFORE INSERT ON songs BEGIN SELECT raise(ABORT,'Falha simulada'); END;
    `))
    localStorage.setItem('jesus-lyrics.bible.favorites','[]')
    localStorage.setItem('jesus-lyrics.projection.v1','{"accent":"blue"}')
  })
  const d=await open(p,'Restaurar backup')
  await d.locator('input[type=file]').setInputFiles(backup)
  await d.getByRole('checkbox').check()
  await d.getByRole('button',{name:'Restaurar dados'}).click()
  await expect(d.getByRole('alert')).toContainText('Falha simulada')
  await p.reload()
  await expect(p.locator('html')).toHaveAttribute('data-accent','blue')
  await expect(p.locator('.entry').filter({hasText:'Letra original'})).toBeVisible()
  await expect(p.locator('.output img')).toBeVisible()
  expect(await p.evaluate(()=>localStorage.getItem('jesus-lyrics.bible.favorites'))).toBe('[]')
})

test('interrompe a criação se uma mídia vinculada estiver ausente',async({page:p})=>{
  await seed(p)
  await p.evaluate(async()=>{
    const db='/src/database/catalog.ts'
    await (await import(db)).saveCatalog('playlist',{name:'Ensaio',template:false,
      items:[{type:'audio',source:'media-ausente',title:'Playback',seconds:90}]})
  })
  const d=await open(p,'Backup completo')
  await d.getByRole('button',{name:'Criar backup'}).click()
  await expect(d.getByRole('alert')).toContainText('Ensaio')
  await expect(d.getByRole('alert')).toContainText('Playback')
})
