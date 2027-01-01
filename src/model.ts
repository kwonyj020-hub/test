export const colors = { 업무:'#4388ee', 개인:'#1cb485', 약속:'#9966eb', 중요:'#f05d68', 기타:'#939eaf' }
export type Category = keyof typeof colors
export const categories = Object.keys(colors) as Category[]
export type Item = {
  id:string
  title:string
  start:string
  end:string
  all:boolean
  category:Category
  memo:string
}
export const key = 'my-schedule-v1'
export function day(d:Date){
  return [d.getFullYear().toString().padStart(4,'0'), ...[d.getMonth()+1,d.getDate()].map(n=>String(n).padStart(2,'0'))].join('-')
}
export function date(s:string){
  return new Date(s+'T12:00')
}
function validTime(s:string){
  return typeof s==='string' && /^\d{4}-\d\d-\d\dT([01]\d|2[0-3]):[0-5]\d$/.test(s)
    && s.slice(0,4)!=='0000' && day(date(s.slice(0,10)))===s.slice(0,10)
}
export function valid(i:Item){
  return i && typeof i.id==='string' && i.id.trim() && typeof i.title==='string' && i.title.trim()
    && typeof i.memo==='string' && typeof i.all==='boolean' && categories.includes(i.category)
    && validTime(i.start) && validTime(i.end) && i.start<i.end
}
export function parse(raw:string):Item[]{
  const list=JSON.parse(raw)
  if(!Array.isArray(list) || !list.every(valid) || new Set(list.map(i=>i.id)).size!==list.length)
    throw Error('잘못된 일정 데이터')
  return list
}
export function onDay(i:Item,d:string){
  return i.start.slice(0,10)<=d && i.end>d+'T00:00'
}
export function update(items:Item[],item:Item,remove=false){
  const rest=items.filter(i=>i.id!==item.id)
  return remove?rest:[...rest,item]
}
export function save(items:Item[]){
  localStorage.setItem(key,JSON.stringify(items))
  return items
}
