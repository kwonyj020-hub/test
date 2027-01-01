import {ChevronLeft,ChevronRight} from 'lucide-react'
import {date,day,colors,onDay,type Item} from './model'

export type CalendarProps={selected:string,today:string,choose:(s:string)=>void,items:Item[],mini?:boolean}
export const week='일월화수목금토'
export function Calendar({selected,today,choose,items,mini}:CalendarProps){
  const first=date(selected.slice(0,7)+'-01')
  const month=first.getMonth()
  function move(delta:number){
    const next=new Date(first)
    next.setMonth(month+delta)
    if(next.getFullYear()>0 && next.getFullYear()<10000) choose(day(next))
  }
  const count=Math.ceil((first.getDay()+new Date(first.getFullYear(),month+1,0).getDate())/7)*7
  return <section className={mini?'mini':'month'}>
    <header><h2>{first.getFullYear()}년 {month+1}월</h2>
      <button aria-label="이전 달" onClick={()=>move(-1)}><ChevronLeft/></button>
      <button aria-label="다음 달" onClick={()=>move(1)}><ChevronRight/></button>
      {!mini && <button className="outline" onClick={()=>choose(today)}>오늘</button>}
    </header>
    <div className="grid" style={{gridTemplateRows:'auto repeat('+count/7+',1fr)'}}>
      {[...week].map(w=><strong key={w}>{w}</strong>)}
      {Array.from({length:count},(_,n)=>{
        const d=new Date(first)
        d.setDate(1-first.getDay()+n)
        const s=day(d)
        const list=mini?[]:items.filter(i=>onDay(i,s))
        return <button key={s} aria-label={s} disabled={s.length!==10 || d.getFullYear()<1} aria-pressed={s===selected}
          className={[month!==d.getMonth()?'dim':'',s===today?'today':''].join(' ')} onClick={()=>choose(s)}>
          <span>{d.getDate()}</span>
          {list.slice(0,2).map(i=><small key={i.id} style={{color:colors[i.category]}}>{i.title}</small>)}
          {list.length>2 && <sub>+{list.length-2}</sub>}
        </button>
      })}
    </div>
  </section>
}
