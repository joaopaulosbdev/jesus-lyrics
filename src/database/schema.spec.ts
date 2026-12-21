import {DatabaseSync} from 'node:sqlite'
import {readFileSync} from 'node:fs'
import {test} from 'node:test'
import assert from 'node:assert/strict'

test('lista aceita YouTube e rejeita tipos desconhecidos e listas inexistentes',()=>{
  const db=new DatabaseSync(':memory:')
  db.exec(readFileSync('src-tauri/migrations/0001_initial.sql','utf8'))
  db.exec("INSERT INTO playlists(id,name) VALUES(1,'Domingo')")
  const add=db.prepare('INSERT INTO playlist_items(playlist_id,position,type,source) VALUES(?,?,?,?)')
  add.run(1,0,'youtube','https://youtu.be/abcdefghijk')
  assert.throws(()=>add.run(1,1,'xyz','url'),/CHECK/)
  assert.throws(()=>add.run(2,1,'image','file'),/FOREIGN KEY/)
  db.close()
})

test('a migração preserva músicas existentes e cria notas privadas vazias',()=>{
  const db=new DatabaseSync(':memory:')
  db.exec(readFileSync('src-tauri/migrations/0001_initial.sql','utf8'))
  db.exec("INSERT INTO songs(title,lyrics) VALUES('Antiga','Linha')")
  db.exec(readFileSync('src-tauri/migrations/0002_stage.sql','utf8'))
  assert.equal(db.prepare("SELECT notes FROM songs WHERE title='Antiga'").get()?.notes,'')
  db.close()
})

test('histórico preserva os dados da apresentação após renomear uma música e filtra por data local',()=>{
  const db=new DatabaseSync(':memory:')
  for(const name of ['0001_initial','0002_stage','0003_song_history']){
    db.exec(readFileSync('src-tauri/migrations/'+name+'.sql','utf8'))
  }
  const add=db.prepare(readFileSync('src-tauri/queries/record_song.sql','utf8'))
  const history=db.prepare(readFileSync('src-tauri/queries/song_history.sql','utf8'))
  const row={songId:1,title:'Tua luz',artist:'Grupo',source:'library',playlist:'',playedAt:'2026-12-01T23:59:59.900'}
  add.run(JSON.stringify(row))
  db.exec("UPDATE songs SET title='Novo nome',notes='Privado' WHERE id=1")
  add.run(JSON.stringify({...row,title:'Novo nome',playedAt:'2026-12-02T00:00:00.000'}))
  const result=String(history.get('2026-12-01','2026-12-02')?.entries)
  assert.deepEqual(JSON.parse(result).map((v:{title:string})=>v.title),['Tua luz'])
  assert.equal(result.includes('Privado'),false)
  assert.throws(()=>add.run(JSON.stringify({...row,songId:900})),/FOREIGN KEY/)
  db.close()
})

test('as escalas persistem no catálogo sem substituir os eventos semanais',()=>{
  const db=new DatabaseSync(':memory:')
  db.exec(readFileSync('src-tauri/migrations/0001_initial.sql','utf8'))
  db.exec("INSERT INTO settings VALUES('weekly_events','[{\"name\":\"Domingo\"}]')")
  const query=db.prepare(readFileSync('src-tauri/queries/catalog.sql','utf8'))
  const read=()=>JSON.parse(String(Object.values(query.get()!)[0]))
  assert.deepEqual(read().roster,{members:[],roles:[],services:[]})
  const save=db.prepare(readFileSync('src-tauri/queries/roster.sql','utf8'))
  save.run(JSON.stringify({members:[{id:'1',name:'Ana'}],roles:[],services:[]}))
  const roster={members:[{id:'1',name:'Ana Luz'}],roles:[{id:'2',name:'Vocal'}],services:[]}
  save.run(JSON.stringify(roster))
  assert.deepEqual(read().roster,roster)
  assert.equal(read().events[0].name,'Domingo')
  db.close()
})
