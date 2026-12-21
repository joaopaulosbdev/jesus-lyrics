import {validate} from './verses'

async function sqlite(file:File){
  const {engine}=await import('../library/browser')
  const SQL=await engine
  const db=new SQL.Database(new Uint8Array(await file.arrayBuffer()))
  try{
    db.run('PRAGMA trusted_schema=OFF; PRAGMA query_only=ON')
    const table=db.exec("SELECT name FROM sqlite_master WHERE type='table' AND name IN ('bible_verses','verses')")[0]
    if(!table) throw Error('SQLite sem tabela verses ou bible_verses.')
    const rows:unknown[]=[]
    const name=table.values[0][0]==='verses'?'verses':'bible_verses'
    db.each('SELECT book,chapter,verse,text FROM '+name,row=>{rows.push(row)},()=>{})
    return rows
  }finally{db.close()}
}

function xml(text:string){
  const doc=new DOMParser().parseFromString(text,'application/xml')
  if(doc.querySelector('parsererror')) throw Error('XML inválido.')
  return [...doc.querySelectorAll('verse,VERS')].map(el=>({
    book:el.getAttribute('book')??el.closest('BIBLEBOOK')?.getAttribute('bnumber'),
    chapter:el.getAttribute('chapter')??el.closest('CHAPTER')?.getAttribute('cnumber'),
    verse:el.getAttribute('verse')??el.getAttribute('vnumber'),text:el.textContent
  }))
}

function json(text:string){
  const parsed=JSON.parse(text)
  const rows=parsed.verses??parsed
  if(!Array.isArray(rows)) throw Error('Informe um array de versículos ou de livros.')
  if(!rows[0]?.chapters) return rows
  return rows.flatMap((book,i)=>book.chapters.flatMap((chapter:string[],j:number)=>
    chapter.map((text,k)=>({book:book.book??book.name??i+1,chapter:j+1,verse:k+1,text}))))
}

export async function readBible(file:File,name:string){
  const rows=/\.(sqlite3?|db)$/i.test(file.name)?await sqlite(file):
    /\.xml$/i.test(file.name)?xml(await file.text()):json(await file.text())
  return validate(rows,name)
}
