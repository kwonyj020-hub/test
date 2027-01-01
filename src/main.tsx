import {useState,useEffect,useRef} from 'react'
import {createRoot} from 'react-dom/client'
import {CalendarCheck,Search,Plus,Check,Download,Upload,Menu,X,Clock3,ChevronDown} from 'lucide-react'
import {Calendar,week} from './Calendar'
import {Editor} from './Editor'
import {categories,colors,day,date,key,onDay,parse,save,update,type Item,type Category} from './model'
import './style.css'

function read(){
  try{return parse(localStorage.getItem(key)??'[]')}
  catch{alert('저장된 일정을 읽지 못했습니다. 원본 보호를 위해 저장을 중지합니다.');return null}
}
function App(){
  const [items,setItems]=useState(read)
  const [today,tick]=useState(day(new Date()))
  useEffect(()=>{
    const timer=setInterval(()=>tick(day(new Date())),10000)
    return ()=>clearInterval(timer)
  },[])
  const [selected,choose]=useState(today)
  const [filters,filter]=useState<Category[]>(categories)
  const [query,search]=useState('')
  const [edit,open]=useState<Item|null>(null)
  const [menu,toggle]=useState(false)
  const file=useRef<HTMLInputElement>(null)
  const d=date(selected)
  const visible=(items??[]).filter(i=>filters.includes(i.category) && (i.title+' '+i.memo).toLowerCase().includes(query.trim().toLowerCase())).sort((a,b)=>a.start.localeCompare(b.start))
  const results=query.trim()?visible:visible.filter(i=>onDay(i,selected))
  function add(){
    toggle(false)
    open({id:'',title:'',start:selected+'T09:00',end:selected+'T10:00',all:false,category:filters[0]??'업무',memo:''})
  }
  function persist(next:Item[]){
    try{
      if(!items) throw Error()
      setItems(save(next))
      open(null)
      filter(categories)
      search('')
      return true
    }catch{alert('저장할 수 없습니다. 브라우저 저장 권한과 용량을 확인하세요.');return false}
  }
  function backup(){
    const link=document.createElement('a')
    link.href=URL.createObjectURL(new Blob([JSON.stringify(items,null,2)],{type:'application/json'}))
    link.download='schedule-'+today+'.json'
    link.click()
    setTimeout(()=>URL.revokeObjectURL(link.href),1000)
  }
  const calendar={selected,today,choose,items:visible}
  return <>
    <nav><button className="hamburger" aria-label="메뉴" onClick={()=>toggle(!menu)}><Menu/></button>
      <b><CalendarCheck/>My Schedule</b>
      <label className="search"><Search/><input type="search" placeholder="일정 검색" value={query} onChange={e=>search(e.target.value)}/></label>
    </nav>
    {menu && <div className="shade" onClick={()=>toggle(false)}/>}
    <main>
      <aside className={menu?'show':''}>
        <button className="primary" onClick={add}><Plus/>일정 등록</button>
        <Calendar mini {...calendar}/>
        <h3>일정 분류 <ChevronDown/></h3>
        {categories.map(c=>{
          const checked=filters.includes(c)
          return <button key={c} role="checkbox" aria-checked={checked} onClick={()=>filter(checked?filters.filter(x=>x!==c):[...filters,c])}>
            <i style={{background:checked?colors[c]:'white',borderColor:colors[c]}}>{checked && <Check/>}</i>{c}
          </button>
        })}
        <div className="tools">
          <button onClick={backup} disabled={!items}><Download/>일정 백업</button>
          <button onClick={()=>file.current?.click()}><Upload/>일정 복원</button>
          <input hidden type="file" accept=".json" ref={file} onChange={async e=>{
            const f=e.target.files?.[0]
            e.target.value=''
            if(!f)return
            try{
              const next=parse(await f.text())
              if(confirm('기존 일정 전체를 파일의 일정 '+next.length+'개로 교체할까요?') && persist(next)) toggle(false)
            }catch{alert('올바른 일정 백업 JSON 파일을 선택하세요.')}
          }}/>
        </div>
      </aside>
      <Calendar {...calendar}/>
      <article>
        <header><h2>{query.trim()?'검색 결과':d.getMonth()+1+'월 '+d.getDate()+'일'} <em>{query.trim()?'':week[d.getDay()]+'요일'}</em></h2>
          {query.trim()?<button aria-label="검색 종료" onClick={()=>search('')}><X/></button>:<button aria-label="일정 추가" onClick={add}><Plus/></button>}
        </header>
        <h4>{query.trim()?'전체 기간':'선택한 날짜의 일정'} <span>{results.length}</span></h4>
        {!results.length && <div className="empty">
          <div className="paper"><Check/></div>
          {query.trim()?'검색 결과가 없습니다':filters.length<5?'조건에 맞는 일정이 없습니다':'등록된 일정이 없습니다'}
          <button onClick={filters.length<5?()=>filter(categories):query.trim()?()=>search(''):add}>
            {filters.length<5?'모든 분류 보기':query.trim()?'검색 지우기':<><Plus/>일정 추가</>}
          </button>
        </div>}
        {results.map(i=><button className="event" key={i.id} onClick={()=>open(i)} style={{borderColor:colors[i.category]}}>
          <small style={{color:colors[i.category]}}>{i.category}</small>
          <b>{i.title}</b><div><Clock3/>{i.all?'종일 ':''}{query.trim()||i.start.slice(0,10)!==i.end.slice(0,10)?[i.start,i.end].map(s=>s.slice(0,i.all?10:16).replace('T',' ')).join(' ~ '):i.all?'':i.start.slice(11)+' ~ '+i.end.slice(11)}</div>
          {i.memo && <p>{i.memo}</p>}
        </button>)}
      </article>
    </main>
    {edit && <Editor initial={edit} close={()=>open(null)} commit={(i,remove)=>{
      if(persist(update(items??[],i,remove)) && !remove) choose(i.start.slice(0,10))
    }}/>}
  </>
}
createRoot(document.getElementById('root')!).render(<App/>)
