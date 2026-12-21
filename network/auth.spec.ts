import {test} from 'node:test'
import assert from 'node:assert/strict'
import {Access} from './auth.ts'

test('pareamento expira após dois minutos e a sessão após oito horas',t=>{
  t.mock.timers.enable({apis:['Date'],now:100})
  const access=new Access('exemplo123')
  const {ticket}=access.pair()
  const session=access.login('local',{password:'exemplo123'})
  assert.equal(access.valid(session),true)
  t.mock.timers.tick(120000)
  assert.throws(()=>access.login('local',{ticket}),/expirado/)
  t.mock.timers.tick(8*60*60*1000)
  assert.equal(access.valid(session),false)
})

test('limite por origem e revogação de sessões e tickets antigos',t=>{
  t.mock.timers.enable({apis:['Date'],now:100})
  const password='exemplo123'
  const access=new Access(password)
  for(let i=0;i<5;i++) assert.throws(()=>access.login('A',{}),/inválido/)
  assert.throws(()=>access.login('A',{password}),/tentativas/)
  const session=access.login('B',{password})
  t.mock.timers.tick(60000)
  const second=access.login('A',{password})
  const {ticket}=access.pair()
  access.revoke()
  assert(!access.valid(session))
  assert(!access.valid(second))
  assert.throws(()=>access.login('B',{ticket}),/inválido/)
})
