// Context window scene. Messages, token counts and replies are recorded (data/recordings.js); window sizes and the summary are ours.
(()=>{
  const RESERVE=24
  // Our own summary, one part per group of messages it replaces. Sizes are estimates.
  const PARTS=[[[1,2],'The user is allergic to peanuts.',8],[[3,4],'Suggested egg fried rice.',6],[[5,6],'Said how to keep cooked rice.',7],[[7,8],'Suggested chicken skewers with a dip.',8]]
  const msgs=()=>window.REC.context.messages
  const sum=ids=>ids.reduce((s,i)=>s+msgs()[i].tokens,0)
  // What the model is sent. The system message and the new question are never cut: if they cannot fit, nothing is sent.
  function view(size,policy){
    const all=msgs().map((_,i)=>i),last=all.length-1
    const out=(kept,extra={})=>({size,policy,kept,dropped:[],folded:[],summary:null,refused:null,used:sum(kept)+(extra.summary?extra.summary.tokens:0),reserve:RESERVE,...extra})
    const no=why=>out([],{refused:why})
    if(sum(all)+RESERVE<=size)return out(all)
    if(sum([0,last])+RESERVE>size)return no('small')
    if(policy==='refuse')return no('over')
    for(let n=1;n<last;n++){
      const gone=all.slice(1,n+1),kept=all.filter(i=>!gone.includes(i))
      if(policy==='drop'){if(sum(kept)+RESERVE<=size)return out(kept,{dropped:gone});continue}
      const parts=PARTS.filter(p=>p[0].some(i=>gone.includes(i)))
      const summary={text:parts.map(p=>p[1]).join(' '),tokens:4+parts.reduce((s,p)=>s+p[2],0)}
      if(sum(kept)+summary.tokens+RESERVE<=size)return out(kept,{folded:gone,summary})
    }
    return no('summary')
  }
  // Which reply we can honestly show. Only two cases were recorded.
  function replyKind(v){
    if(v.refused)return'refused'
    if(v.folded.some(i=>i===1||i===2))return'summary'
    if(v.kept.includes(1)&&v.kept.includes(2))return'with'
    return v.kept.includes(2)?'ack':'without'
  }

  const esc=t=>Core.esc(t)
  const clamp=x=>Math.max(0,Math.min(1,x))
  const WHO={system:'Instructions',user:'You',assistant:'Model'}
  const COL={system:'#7aa7ff',user:'#4fd8e0',assistant:'#a58bff',allergy:'#ffb454',docs:'#7ddc74',reply:'#8a93bd',summary:'#ff9ecb'}
  const colour=i=>{const m=msgs()[i];return m.about==='allergy'?COL.allergy:COL[m.role]}

  const CSS=`<style>
.cw-box{color:var(--text,#e9ecfa);max-width:680px;margin:auto}
.cw-box p,.cw-box li{margin:0;max-width:none}
.cw-note{font-size:15px;color:var(--soft,#b9c1e0);line-height:1.45}
.cw-head{display:flex;justify-content:space-between;gap:10px;flex-wrap:wrap;font-weight:700;font-size:17px;margin:8px 0 6px!important;font-variant-numeric:tabular-nums}
.cw-bad{color:#ff9aa4}
.cw-grid{display:grid;grid-template-columns:repeat(20,minmax(0,1fr));gap:2px;border:1.4px solid var(--soft,#b9c1e0);border-radius:10px;padding:6px;width:100%;max-width:460px;margin-inline:auto}
.cw-grid i{aspect-ratio:1;border-radius:3px;border:1px solid #262d4d}
.cw-grid i.cw-on{border:1.4px solid var(--c);background:color-mix(in srgb,var(--c) 55%,transparent)}
.cw-grid i.cw-res{border:1.4px dashed #8a93bd}
.cw-grid i.cw-pop{transform:scale(1.35);background:var(--c)}
.cw-spill{border-color:transparent;padding-block:2px;margin-top:2px;min-height:22px}
.cw-spill i{border:1.4px dashed #ff6f7d!important;background:rgba(255,111,125,.35)!important}
.cw-box .cw-key{display:flex;flex-wrap:wrap;gap:4px 14px;margin:6px 0 0!important;padding:0;list-style:none;font-size:15px}
.cw-key li:before{content:"";display:inline-block;width:11px;height:11px;border-radius:3px;margin-right:6px;border:1.4px solid var(--c);background:color-mix(in srgb,var(--c) 55%,transparent)}
.cw-box .cw-list{list-style:none;margin:10px 0 0;padding:0}
.cw-box .cw-list li{display:grid;grid-template-columns:minmax(0,1fr) auto;gap:2px 8px;border:1.4px solid var(--c);border-radius:9px;padding:5px 10px;margin-top:5px;font-size:15px;line-height:1.35;background:color-mix(in srgb,var(--c) 13%,transparent)}
.cw-list small{font-size:15px;color:var(--soft,#b9c1e0);text-align:right}
.cw-box .cw-list li.cw-gone{border-style:dashed;background:transparent;opacity:.75}
.cw-gone .cw-text{text-decoration:line-through;color:var(--soft,#b9c1e0)}
.cw-gone small{color:#ff9aa4;font-weight:700}
.cw-box .cw-list li.cw-later{visibility:hidden}
.cw-box .cw-brief li{margin-top:3px;padding-block:3px}
.cw-brief .cw-text{white-space:nowrap;overflow:hidden;text-overflow:ellipsis;min-width:0}
.cw-reply{margin-top:12px!important;border:1.4px solid var(--c);border-radius:12px;padding:12px 14px;background:color-mix(in srgb,var(--c) 14%,transparent);line-height:1.45}
.cw-reply strong{display:block;font-size:19px}
.cw-reply span{display:block;font-size:15px;color:var(--soft,#b9c1e0);margin-top:6px}
.cw-calls{display:grid;gap:10px;margin-top:12px}
.cw-call{display:grid;grid-template-columns:62px minmax(0,1fr) 46px;gap:8px;align-items:center;font-size:16px;font-weight:650;font-variant-numeric:tabular-nums}
.cw-bar{display:flex;height:30px;gap:2px}
.cw-bar i{display:block;height:100%;border-radius:4px;border:1.4px solid var(--c);background:color-mix(in srgb,var(--c) 45%,transparent);min-width:0}
.cw-ends{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:12px;text-align:center;font-size:15px;line-height:1.4}
.cw-ends>div{border:1.4px solid var(--c);border-radius:12px;padding:8px;background:color-mix(in srgb,var(--c) 14%,transparent)}
.cw-ends b{display:block;font-size:17px}
.cw-controls{display:flex;flex-wrap:wrap;gap:8px;margin:8px 0}
.cw-box button{min-height:44px;padding:8px 14px;border-radius:10px;border:1px solid var(--line,#262d4d);background:var(--panel,#141931);color:inherit;font:inherit;font-size:17px;cursor:pointer}
.cw-box button[aria-pressed=true]{border:2px solid var(--act,#ffc46b)}
.cw-box button.cw-ask{background:var(--act,#ffc46b);color:var(--act-ink,#1c1405);border-color:var(--act,#ffc46b);font-weight:700;margin-top:14px}
.cw-box input{display:block;width:100%;height:44px;margin:0;accent-color:var(--act,#ffc46b)}
.cw-box label{display:block;font-weight:650}
</style>`

  // runs: [colour, count] pairs laid into `size` slots, the reply room at the end.
  function cells(size,runs,reserve,pop=-1){
    const flat=[];runs.forEach(([c,n])=>{for(let j=0;j<n;j++)flat.push(c)})
    const inside=Array.from({length:size},(_,i)=>{
      if(i>=size-reserve)return'<i class="cw-res"></i>'
      return i<flat.length?`<i class="cw-on${i>=pop&&pop>=0&&i>flat.length-6?' cw-pop':''}" style="--c:${flat[i]}"></i>`:'<i></i>'}).join('')
    const spill=Math.max(0,flat.length-(size-reserve))
    return`<div class="cw-grid" aria-hidden="true">${inside}</div><div class="cw-grid cw-spill" aria-hidden="true">${'<i></i>'.repeat(spill)}</div>`
  }
  const key=items=>`<ul class="cw-key">${items.map(([c,t])=>`<li style="--c:${c}">${t}</li>`).join('')}</ul>`
  const KEY=[[COL.system,'instructions'],[COL.user,'you'],[COL.assistant,'model'],[COL.allergy,'allergy'],[COL.reply,'room for the reply (dashed)']]
  const row=(i,cls='',state)=>{const m=msgs()[i]
    return`<li class="${cls}" style="--c:${colour(i)}"><span class="cw-text"><b>${WHO[m.role]}:</b> ${esc(m.text)}</span><small>${state||m.tokens+' tok'}</small></li>`}
  const reply=(c,text,note)=>`<p class="cw-reply" style="--c:${c}"><strong>${text}</strong><span>${note}</span></p>`

  const SIZE=140
  const VIEWS={
    // 1: what shares the window. The document and history sizes are examples.
    0(k){
      const seg=[[COL.system,11,'instructions'],[COL.docs,36,'a document'],[COL.user,69,'chat history'],[COL.reply,24,'the reply']]
      let left=Math.floor(clamp(k/.9)*SIZE)
      const flat=seg.map(([c,n])=>{const take=Math.min(n,left);left-=take;return[c,take]})
      const got=flat.reduce((s,x)=>s+x[1],0)
      return`<p class="cw-note">A toy window of ${SIZE} slots, one token each. Example sizes. Qwen3.5 9B allows 262,144.</p><p class="cw-head"><span>One window</span><span>${got} of ${SIZE} slots</span></p>${cells(SIZE,flat,0)}
<ul class="cw-list cw-brief">${seg.map(([c,n,t],j)=>`<li class="${k>.22*j?'':'cw-later'}" style="--c:${c}"><span><b>${t[0].toUpperCase()+t.slice(1)}</b></span><small>${n} slots</small></li>`).join('')}</ul>`
    },
    // 2: the recorded chat arrives.
    1(k){
      const shown=Math.min(7,1+Math.floor(k*7.6)),ids=[0,1,2,3,4,5,6].slice(0,shown),used=sum(ids)
      return`<p class="cw-note">Recorded chat and token counts. The ${SIZE}-slot window is a toy.</p><p class="cw-head"><span>${used} tokens of chat</span><span>+ ${RESERVE} kept for the reply</span></p>${cells(SIZE,ids.map(i=>[colour(i),msgs()[i].tokens]),RESERVE,k<1?used-6:-1)}${key(KEY)}
<ul class="cw-list cw-brief">${[0,1,2,3,4,5,6].map(i=>row(i,i<shown?'':'cw-later')).join('')}</ul>`
    },
    // 3: three more messages overflow it, the oldest leave.
    2(k){
      const n=k>.24?10:7+(k>.04)+(k>.14),gone=k<.45?0:k<.55?1:k<.65?2:3
      const ids=msgs().map((_,i)=>i).slice(0,n).filter(i=>!(i>=1&&i<=gone)),used=sum(ids),over=Math.max(0,used+RESERVE-SIZE)
      return`<p class="cw-note">The app here drops the oldest message first.</p><p class="cw-head"><span class="${over?'cw-bad':''}">${used} + ${RESERVE} = ${used+RESERVE} of ${SIZE}</span><span class="${over?'cw-bad':''}">${over?over+' over':gone?'fits again':''}</span></p>${cells(SIZE,ids.map(i=>[colour(i),msgs()[i].tokens]),RESERVE)}
<ul class="cw-list cw-brief">${row(0)}${[1,2,3].map(i=>row(i,i<=gone?'cw-gone':'',i<=gone?'left out':'')).join('')}<li style="--c:#46507a"><span class="cw-text">${n-5} later messages, still in view</span><small></small></li>${row(9,n<10?'cw-later':'')}</ul>
<div style="visibility:${k>.75?'visible':'hidden'}">${reply('#ff6f7d',esc(window.REC.context.without),'Recorded reply from a run with the question alone, which is what matters here: no allergy line is in view.')}</div>`
    },
    // 4: each call carries the whole chat again.
    3(k){
      const calls=[1,3,5,7,9],total=sum(msgs().map((_,i)=>i))
      const done=Math.min(5,Math.floor(k*5.5))
      return`<div class="cw-ends"><div style="--c:#4fd8e0"><b>Your app</b>keeps the chat</div><div style="--c:#a58bff"><b>The model</b>keeps nothing afterwards</div></div>
<p class="cw-note" style="margin-top:10px!important">What is sent on each of the five turns, before anything is dropped (recorded token counts):</p>
<div class="cw-calls">${calls.map((last,c)=>{const g=clamp(k*5.5-c),ids=msgs().map((_,i)=>i).slice(0,last+1)
        return`<div class="cw-call" style="visibility:${g>0?'visible':'hidden'}"><span>Turn ${c+1}</span><span class="cw-bar" style="clip-path:inset(0 ${((1-g)*100).toFixed(1)}% 0 0)">${ids.map(i=>`<i style="--c:${colour(i)};width:${(msgs()[i].tokens/total*100).toFixed(2)}%"></i>`).join('')}</span><span>${sum(ids)}</span></div>`}).join('')}</div>
<p class="cw-head"><span>Tokens read over five turns</span><span>${calls.slice(0,done).reduce((s,l)=>s+sum(msgs().map((_,i)=>i).slice(0,l+1)),0)}</span></p>${key(KEY.slice(0,4))}`
    }
  }

  function watch(root){
    root.innerHTML=CSS+'<div class="cw-box"></div>'
    const box=root.querySelector('.cw-box'),ms=[1800,2400,2500,2500]
    let step=0,cancel=()=>{}
    const paint=k=>{box.innerHTML=VIEWS[step](k)}
    const stop=()=>{cancel();cancel=()=>{}}
    const calmed=()=>{if(Core.calm()){stop();paint(1)}}
    addEventListener('motionchange',calmed)
    return{
      show(s,animate){stop();step=s;if(animate){paint(0);cancel=Core.tween(ms[s],e=>paint(1-Math.cbrt(1-e)))}else paint(1)},
      destroy(){stop();removeEventListener('motionchange',calmed)}
    }
  }

  function tryIt(root){
    const POL=[['drop','Drop oldest'],['summary','Summarise'],['refuse','Refuse']]
    root.innerHTML=CSS+`<div class="cw-box"><p class="cw-note">Recorded chat and token counts. The window is a toy, and ${RESERVE} slots are kept for the reply.</p>
<label>Window size: <output></output> tokens<input type="range" min="40" max="180" step="1" value="140"></label>
<div class="cw-controls" role="group" aria-label="When it does not fit">${POL.map(([p,t])=>`<button type="button" data-p="${p}">${t}</button>`).join('')}</div>
<p class="cw-head" aria-live="polite"></p><div class="cw-cells"></div>${key(KEY)}<ul class="cw-list" aria-label="Messages, and whether the model can see each one"></ul>
<button type="button" class="cw-ask">Ask about the satay</button><div class="cw-answer" aria-live="polite"></div></div>`
    const q=s=>root.querySelector(s),input=q('input'),ask=q('.cw-ask'),answer=q('.cw-answer')
    let policy='drop',cancel=()=>{}
    function paint(){
      cancel();answer.innerHTML=''
      const size=+input.value,v=view(size,policy),all=msgs().map((_,i)=>i)
      q('output').textContent=size
      root.querySelectorAll('[data-p]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.p===policy))
      const WHY={small:`Nothing sent: the instructions, the question and the reply room need ${sum([0,9])+RESERVE}.`,over:`Refused: the chat needs ${sum(all)+RESERVE}. Nothing is sent.`,summary:'Nothing sent: even with our summary it does not fit.'}
      q('.cw-head').innerHTML=v.refused?`<span class="cw-bad">${WHY[v.refused]}</span>`:`<span>${v.used} + ${RESERVE} = ${v.used+RESERVE} of ${size}</span><span>${v.kept.length} of ${all.length} messages in view</span>`
      const runs=v.kept.map(i=>[colour(i),msgs()[i].tokens])
      if(v.summary)runs.splice(1,0,[COL.summary,v.summary.tokens])
      q('.cw-cells').innerHTML=cells(size,runs,RESERVE)
      const rows=all.map(i=>v.kept.includes(i)?row(i):row(i,'cw-gone',v.refused?'not sent':v.folded.includes(i)?'summed up':'left out'))
      if(v.summary)rows.splice(1,0,`<li style="--c:${COL.summary}"><span class="cw-text"><b>Summary, written by us:</b> ${esc(v.summary.text)}</span><small>about ${v.summary.tokens} tok</small></li>`)
      q('.cw-list').innerHTML=rows.join('')
    }
    function show(){
      const k=replyKind(view(+input.value,policy)),R=window.REC.context
      const A={
        with:['#46d6b0',esc(R.with),'Recorded reply. That run held only the two allergy messages and the question.'],
        without:['#ff6f7d',esc(R.without),'Recorded reply from a run with the question alone. The allergy is out of view.'],
        ack:['#ffb454','No recording for this case','Only the model’s own “I will keep your peanut allergy in mind” is still in view. It may be enough, but we did not test it.'],
        summary:['#ff9ecb','No recording for this case','Our summary still says peanuts, so the fact reaches the model. A summary that left it out would lose it.'],
        refused:['#ff6f7d','No reply','Nothing was sent to the model, so the app has to tell you.']}[k]
      answer.innerHTML=reply(...A)
      cancel=Core.tween(400,g=>{const el=answer.firstChild;if(el){el.style.opacity=g;el.style.transform=`translateY(${(1-g)*10}px)`}})
    }
    input.oninput=paint
    root.querySelectorAll('[data-p]').forEach(b=>b.onclick=()=>{policy=b.dataset.p;paint()})
    ask.onclick=show
    paint()
  }

  window.ContextMath={RESERVE,view,replyKind}
  ;(window.SCENES=window.SCENES||{})['context-window']={steps:4,watch,try:tryIt}
})()
