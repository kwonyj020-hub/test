import {useState,useEffect,useRef} from 'react'
import {X,Trash2} from 'lucide-react'
import {categories,valid,type Item} from './model'

export function Editor({initial,close,commit}:{initial:Item,close:()=>void,commit:(item:Item,remove?:boolean)=>void}){
  const [form,set]=useState(initial)
  const modal=useRef<HTMLDialogElement>(null)
  useEffect(()=>{modal.current?.showModal()},[])
  function patch(change:Partial<Item>){
    set({...form,...change})
  }
  return <dialog ref={modal} onCancel={close} aria-label="일정 편집">
    <form onSubmit={e=>{
      e.preventDefault()
      const item={...form,title:form.title.trim(),id:form.id||crypto.randomUUID()}
      if(!valid(item)) return alert('제목을 입력하고 종료 시점을 시작 이후로 설정하세요.')
      commit(item)
    }}>
      <header><h2>{initial.id?'일정 수정':'일정 등록'}</h2><button type="button" aria-label="닫기" onClick={close}><X/></button></header>
      <label>일정 제목<input required autoFocus placeholder="제목을 입력하세요" value={form.title} onChange={e=>patch({title:e.target.value})}/></label>
      <label><input type="checkbox" checked={form.all} onChange={()=>patch({all:!form.all})}/> 종일</label>
      {(['start','end'] as const).map(k=><label key={k}>{k==='start'?'시작':'종료'}
        <div className="row"><input required type="date" min="0001-01-01" max="9999-12-31" value={form[k].slice(0,10)} onChange={e=>{
          const d=e.target.value
          const change:Partial<Item>={[k]:d+form[k].slice(10)}
          if(k==='start' && d>form.end.slice(0,10)) change.end=d+form.end.slice(10)
          patch(change)
        }}/>
        {!form.all && <input required type="time" value={form[k].slice(11)} onChange={e=>patch({[k]:form[k].slice(0,11)+e.target.value})}/>}</div>
      </label>)}
      <label>분류<select value={form.category} onChange={e=>patch({category:e.target.value as Item['category']})}>{categories.map(c=><option key={c}>{c}</option>)}</select></label>
      <label>메모<textarea rows={3} value={form.memo} onChange={e=>patch({memo:e.target.value})}/></label>
      <footer>{initial.id && <button type="button" style={{color:'#dc4557',marginRight:'auto'}} onClick={()=>{if(confirm('이 일정을 삭제할까요?')) commit(initial,true)}}><Trash2/>삭제</button>}
        <button type="button" onClick={close}>취소</button><button className="primary">저장</button></footer>
    </form>
  </dialog>
}
