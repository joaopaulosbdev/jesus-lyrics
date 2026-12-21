import {test,expect,type Page} from '@playwright/test'
import {strToU8,zipSync} from 'fflate'

async function library(page:Page){
  await page.goto('/')
  await expect(page.getByRole('button',{name:'Nova música'})).toBeVisible()
  await expect(page.getByRole('button',{name:'Buscar online'})).toHaveCount(0)
  const input=page.getByLabel('Importar letra')
  await expect(input).toHaveCount(1,{timeout:2000})
  return input
}

test('TXT local abre para revisão, separa estrofes e persiste após salvar',async({page,context})=>{
  const input=await library(page)
  await page.getByRole('button',{name:'Projetar',exact:true}).click()
  await context.setOffline(true)
  await input.setInputFiles({name:'Manhã.txt',mimeType:'text/plain',
    buffer:Buffer.from('\ufeff[Verso]\r\nMinha canção\r\nLinha dois\r\n \r\n\r\n[Refrão]\r\nFinal')})
  await expect(page.getByLabel('Título',{exact:true})).toHaveValue('Manhã')
  await expect(page.getByLabel('Letra',{exact:true})).toHaveValue('[Verso]\nMinha canção\nLinha dois\n\n[Refrão]\nFinal')
  await page.getByLabel('Título',{exact:true}).fill('Manhã revisada')
  await page.getByRole('button',{name:'Salvar'}).click()
  await expect(page.getByRole('dialog')).toHaveCount(0)
  await expect(page.locator('main')).toContainText('Neste lugar')
  await context.setOffline(false)
  await page.reload()
  await page.getByRole('searchbox').fill('minha cancao')
  await page.getByRole('button',{name:'Manhã revisada'}).dblclick()
  await expect(page.locator('main')).toHaveText('Minha canção Linha dois')
  await page.getByRole('button',{name:'Próximo',exact:true}).click()
  await expect(page.locator('main')).toHaveText('Final')
})

function presentation(){
  const ns='http://schemas.openxmlformats.org/'
  const p=ns+'presentationml/2006/main',a=ns+'drawingml/2006/main',r=ns+'officeDocument/2006/relationships'
  const slide=(body:string)=>strToU8('<p:sld xmlns:p="'+p+'" xmlns:a="'+a+'"><p:cSld><p:spTree>'+
    '<p:sp><p:txBody>'+body+'</p:txBody></p:sp></p:spTree></p:cSld></p:sld>')
  const order=[3,2,1]
  return Buffer.from(zipSync({
    'ppt/presentation.xml':strToU8('<p:presentation xmlns:p="'+p+'" xmlns:r="'+r+'"><p:sldIdLst>'+
      order.map(i=>'<p:sldId id="'+(256+i)+'" r:id="rId'+i+'"/>').join('')+'</p:sldIdLst></p:presentation>'),
    'ppt/_rels/presentation.xml.rels':strToU8('<Relationships xmlns="'+ns+'package/2006/relationships">'+
      order.map(i=>'<Relationship Id="rId'+i+'" Type="'+r+'/slide" Target="slides/slide'+i+'.xml"/>').join('')+'</Relationships>'),
    'ppt/slides/slide1.xml':slide('<a:p><a:r><a:t>Fim</a:t></a:r></a:p>'),
    'ppt/slides/slide2.xml':slide('<a:p/>'),
    'ppt/slides/slide3.xml':slide('<a:p><a:r><a:t>Luz </a:t></a:r><a:r><a:t>&amp; paz</a:t></a:r>'+
      '<a:br/><a:r><a:t>Segunda</a:t></a:r></a:p><a:p/><a:p><a:r><a:t>Terceira</a:t></a:r></a:p>'),
    'ppt/notesSlides/notesSlide1.xml':slide('<a:p><a:r><a:t>Privado</a:t></a:r></a:p>')
  }))
}

test('PPTX respeita a sequência dos slides, junta trechos e ignora notas e slides vazios',async({page})=>{
  const input=await library(page)
  const file={name:'Culto.PPTX',mimeType:'application/vnd.openxmlformats-officedocument.presentationml.presentation',buffer:presentation()}
  await input.setInputFiles(file)
  await expect(page.getByLabel('Letra',{exact:true})).toHaveValue('Luz & paz\nSegunda\nTerceira\n\nFim')
  await page.getByRole('button',{name:'Cancelar'}).click()
  await expect(page.getByRole('button',{name:'Culto',exact:true})).toHaveCount(0)
  await input.setInputFiles(file)
  await page.getByRole('button',{name:'Salvar'}).click()
  await page.getByRole('button',{name:'Culto',exact:true}).dblclick()
  await expect(page.locator('main')).toHaveText('Luz & paz Segunda Terceira')
  await page.getByRole('button',{name:'Próximo',exact:true}).click()
  await expect(page.locator('main')).toHaveText('Fim')
})

test('rejeita arquivos vazios ou inválidos e aceita TXT Windows-1252',async({page})=>{
  const input=await library(page)
  for(const name of ['vazio.txt','inválido.pptx']){
    await input.setInputFiles({name,mimeType:'application/octet-stream',buffer:Buffer.from('   ')})
    await expect(page.getByRole('alert')).toBeVisible()
    await expect(page.getByRole('dialog')).toHaveCount(0)
  }
  await input.setInputFiles({name:'Antigo.txt',mimeType:'text/plain',buffer:Buffer.from('Coração','latin1')})
  await expect(page.getByLabel('Letra',{exact:true})).toHaveValue('Coração')
})
