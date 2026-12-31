// Tracing a request: one total becomes spans you can open. Times, tokens and replies recorded in data/ch6.js.
(()=>{
  const esc=Kit.esc,STOLEN=15
  const total=r=>r.ms.reduce((a,b)=>a+b,0)
  const time=ms=>ms>=1000?(ms/1000).toFixed(1)+' s':ms>=1?Math.round(ms)+' ms':'under 1 ms'
  // The three spans of one recorded run, one after another.
  const spans=r=>{let t=0;return['Embed the question','Search the notes','Ask the model'].map((name,i)=>({name,start:t,ms:r.ms[i],end:t+=r.ms[i]}))}
  const missed=(set,r)=>!!set.note&&!r.top.includes(set.note)

  const watch=root=>{
    const d=CH6,r=d.runs.v1[STOLEN],S=spans(r),sec=x=>x/1000,all=sec(total(r)),q=d.set[STOLEN].q,titles=r.top.map((id,i)=>`${i+1}. ${d.notes[id].title}`).join('\n')
    const note=`A real request: “${q}” Times from Qwen3.5 9B on a busy laptop.`
    const lanes=Kit.lanes({note,max:8,unit:'s',ticks:4,lanes:['Request'],steps:[
      {bars:[{l:0,a:0,b:all,t:`${all.toFixed(1)} s`,c:10}],sum:'One total. Where did it go, and why was the answer no help?'},
      {lanes:S.map(s=>`${s.name.replace(' the',"")} · ${time(s.ms)}`),bars:S.map((s,i)=>({l:i,a:sec(s.start),b:sec(s.end),c:[5,6,2][i],t:i===2?time(s.ms):''})),sum:'Three spans. Drawn to scale, the first two are slivers.'}
    ]})
    const L=(who,t,c,x={})=>({who,t,c,mono:true,...x})
    const script=Kit.script({note,steps:[
      {lines:[L('embed',`in: the question\ntime: ${time(S[0].ms)}`,5),L('search',`out: ${r.top.map(id=>d.notes[id].title).join(', ')}\ntime: ${time(S[1].ms)}`,6),L('model',`in: instruction, 3 notes, question (${r.in} tokens)\nout: “…no specific procedure listed for what to do if a bike is stolen…” (${r.out} tokens)\ntime: ${time(S[2].ms)}`,2)],sum:'Each span keeps what went in, what came out, and the cost.'},
      {lines:[L('answer','“…no specific procedure…”',8,{mark:'bad'}),L('search found',titles,6,{mark:'bad'}),L('never found',`${d.notes[d.set[STOLEN].note].title}: “${d.notes[d.set[STOLEN].note].text}”`,7)],sum:'The search failed. The model never saw the theft note.'}
    ]})
    return Kit.mix([[lanes,0],[lanes,1],[script,0],[script,1]])(root)
  }

  const CSS=`<style>.tr-list{max-height:310px;overflow:auto;border:1px solid var(--line);border-radius:9px;padding:6px;margin-top:8px}
.tr-row,.tr-span{display:grid;width:100%;text-align:left;font:inherit;color:inherit;background:none;border:1.4px solid transparent;border-radius:7px;min-height:46px;cursor:pointer;align-items:center;gap:2px 12px;padding:6px 10px;font-size:15px;line-height:1.3}
.tr-row{grid-template-columns:minmax(0,1fr) auto}.tr-row span:last-child{color:var(--soft);font-variant-numeric:tabular-nums;text-align:right}
.tr-row:hover,.tr-span:hover{border-color:var(--line)}
.tr-row[aria-pressed=true],.tr-span[aria-expanded=true]{border-color:var(--act);background:rgba(255,196,107,.12)}
.tr-span{grid-template-columns:150px minmax(0,1fr) 82px}
.tr-span i{display:block;position:relative;height:22px;background:rgba(255,255,255,.04);border-radius:4px}
.tr-span u{position:absolute;top:0;bottom:0;min-width:4px;background:var(--c);border-radius:3px}
.tr-span em{font-style:normal;text-align:right;font-variant-numeric:tabular-nums}
@media(max-width:600px){.tr-row{grid-template-columns:minmax(0,1fr)}.tr-row span:last-child{text-align:left}.tr-span{grid-template-columns:minmax(0,1fr) auto}.tr-span i{grid-column:1/-1;grid-row:2}}</style>`

  function tryIt(root){
    const d=CH6,u=Kit.ui(root,'A trace viewer over 20 recorded requests. Task: find where the stolen bike question went wrong.')
    let v='v1',only=false,pick=0,open=2
    u.choice('Prompt version',[['v1','v1'],['v2','v2']],'v1',x=>{v=x;paint()})
    u.toggle('Failed only (by our verdict)',false,x=>{only=x;paint()})
    const css=u.div();css.innerHTML=CSS
    const list=u.div('tr-list'),head=u.head(''),bars=u.div(),out=u.live()
    u.div('k-note').textContent='Bars are to scale, except that a very short span is drawn at a minimum width, so you can see it.'
    list.onclick=e=>{const b=e.target.closest('button');if(!b)return;pick=+b.dataset.i;paint();list.querySelector(`[data-i="${pick}"]`).focus({preventScroll:true})}
    bars.onclick=e=>{const b=e.target.closest('button');if(!b)return;open=+b.dataset.i;paint();bars.querySelector(`[data-i="${open}"]`).focus({preventScroll:true})}
    function paint(){
      const ids=d.set.map((_,i)=>i).filter(i=>!only||d.human[v][i].v==='fail'),top=list.scrollTop
      if(!ids.includes(pick))pick=ids[0]
      list.innerHTML=ids.map(i=>{const r=d.runs[v][i];return`<button type="button" class="tr-row" data-i="${i}" aria-pressed="${i===pick}"><span>${i+1}. ${esc(d.set[i].q)}</span><span>${time(total(r))} · ${r.in+r.out} tokens · ${d.human[v][i].v==='fail'?'✕ fail':'✓ pass'}</span></button>`}).join('')
      list.scrollTop=top
      const r=d.runs[v][pick],s=d.set[pick],S=spans(r),T=total(r)
      head.textContent=`Trace of question ${pick+1}: ${time(T)}`
      bars.innerHTML=S.map((x,i)=>`<button type="button" class="tr-span" data-i="${i}" aria-expanded="${i===open}" style="--c:var(--c${[5,6,2][i]})"><span>${x.name}</span><i><u style="left:${Math.min(99,x.start/T*100)}%;width:${x.ms/T*100}%"></u></i><em>${time(x.ms)}</em></button>`).join('')
      if(open===0)out.innerHTML=Kit.card('Input',s.q,{c:5})+Kit.card('Output','A list of numbers for the question (an embedding). This run didn’t record the numbers.',{c:5})
      else if(open===1)out.innerHTML=Kit.card('Input','The question’s embedding.',{c:6})+Kit.card('Output: the top 3 notes',r.top.map((id,i)=>`${i+1}. ${d.notes[id].title} (${d.notes[id].year}): ${d.notes[id].text}`).join('\n'),{c:6})
        +(s.note?Kit.card(missed(s,r)?'The right note is missing':'The right note is here',missed(s,r)?`“${d.notes[s.note].title}” isn’t in the list, so the model never saw it. This is where the request went wrong.`:`“${d.notes[s.note].title}” is in position ${r.top.indexOf(s.note)+1}.`,{c:missed(s,r)?8:6,mark:missed(s,r)?'bad':'ok'}):Kit.card('No note answers this','The handbook doesn’t cover this question.',{c:7}))
      else{const h=d.human[v][pick]
        out.innerHTML=Kit.card(`Input: ${r.in} tokens`,`Instruction: ${d.prompts[v]}\nNotes (titles only here): ${r.top.map(id=>d.notes[id].title).join('; ')}\nQuestion: ${s.q}`,{c:2})+Kit.card(`Output: ${r.out} tokens`,r.a.replace(/\*\*/g,''),{c:2})
          +Kit.card(`Our verdict: ${h.v}`,h.why||'It answers correctly from the notes.',{c:h.v==='pass'?6:8,mark:h.v==='pass'?'ok':'bad'})}
    }
    paint()
  }
  Kit.add('tracing',4,watch,tryIt);SCENES.tracing.math={total,time,spans,missed}
})()
