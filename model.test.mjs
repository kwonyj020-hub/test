import test from 'node:test'
import assert from 'node:assert/strict'
import {save,update,parse,key,onDay} from './src/model.ts'

test('등록, 저장, 복원, 수정, 삭제',()=>{
  const storage=new Map()
  Object.defineProperty(globalThis,'localStorage',{value:storage})
  storage.setItem=storage.set.bind(storage)
  const item={id:'a',title:'회의',start:'2027-01-01T10:00',end:'2027-01-02T00:00',all:false,category:'업무',memo:''}
  save(update([],item))
  const list=parse(storage.get(key))
  assert.deepEqual(list,[item])
  assert.ok(onDay(item,'2027-01-01'))
  assert.ok(!onDay(item,'2027-01-02'))
  const changed={...item,title:'휴가',all:true,end:'2027-01-02T23:59'}
  save(update(list,changed))
  assert.deepEqual(parse(storage.get(key)),[changed])
  assert.ok(onDay(changed,'2027-01-02'))
  save(update([changed],changed,true))
  assert.deepEqual(parse(storage.get(key)),[])
  for(const bad of [[item,item],[{...item,title:' '}],[{...item,end:item.start}],[{...item,end:'2027-02-30T12:00'}]])
    assert.throws(()=>parse(JSON.stringify(bad)))
})
