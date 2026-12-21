import {test,expect} from '@playwright/test'

test('público e palco usam telas distintas e o palco não ocupa a única saída externa',async()=>{
  const {destination}=await import('./monitors')
  expect(destination('projection',['a','b'],'auto','auto')).toBe('a')
  expect(destination('stage',['a','b'],'auto','auto')).toBe('b')
  expect(destination('stage',['a'],'auto','auto')).toBe('window')
  expect(destination('projection',['a','b'],'auto','a')).toBe('b')
  expect(destination('stage',['a','b'],'b','auto')).toBe('a')
  expect(destination('stage',['a'],'window','auto')).toBe('a')
  expect(destination('stage',['a'],'auto','b')).toBe('window')
  expect(destination('stage',['a'],'b','auto')).toBe('window')
  expect(destination('projection',[],'auto','auto')).toBe('window')
  expect(destination('stage',['a','b'],'a','a')).toBe('window')
})
