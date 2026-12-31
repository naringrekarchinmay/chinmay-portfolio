// Filtering by metadata: facts stored beside each note decide whether it may take part. Scores are recorded in data/ch5.js.
(()=>{
  // Why a note is kept out, or '' if it may take part.
  const why=(d,f)=>d.access==='managers'&&f.role!=='manager'?'managers only':f.dept&&d.dept!==f.dept?`${d.dept} note`:f.year&&d.year<f.year?`from ${d.year}`:''
  // Note numbers, best first.
  const order=cos=>cos.map((_,i)=>i).sort((a,b)=>cos[b]-cos[a]||a-b)
  function search(D,q,f,after,k=3){
    const all=order(q.cos),ok=i=>!why(D.docs[i],f)
    return after?all.slice(0,k).filter(ok):all.filter(ok).slice(0,k)
  }

  const items={d2:{t:'Returns policy (old): 14 days',s:'2023 · shop · everyone',c:7},d1:{t:'Returns policy: 30 days',s:'2026 · shop · everyone',c:6},
    d15:{t:'Bike loan scheme',s:'2026 · people · everyone',c:5},d14:{t:'Salary bands',s:'2026 · people · managers only',c:8}}
  const rank=Kit.rank({note:'“How long do I have to bring a bike back?” Invented notes, real scores.',items,steps:[
    {head:'Ranked by meaning alone',order:['d2','d1','d15','d14'],score:{d2:'0.863',d1:'0.857',d15:'0.756',d14:'0.498'},mark:{d2:'bad'},sum:'The out of date policy wins by 0.006.'},
    {head:'Staff member, 2026 or later: filter, then rank',from:['d2','d1','d15','d14'],order:['d1','d15','d2','d14'],line:2,out:['d2','d14'],score:{d1:'0.857',d15:'0.756',d2:'from 2023',d14:'managers only'},mark:{d1:'ok',d2:'bad',d14:'bad'},sum:'Below the line: never searched.'}
  ]})
  const facts=Kit.script({note:'One note as it’s stored: the text, and facts beside it.',steps:[{lines:[
    {who:'text',t:'Mechanics start in band C and senior mechanics are in band E.',c:10},
    {who:'year',t:'2026',c:5},{who:'department',t:'people',c:5},{who:'access',t:'managers',c:8}],sum:'A filter reads the facts, not the words.'}]})
  const gate=Kit.flow({note:'An invented question about pay.',h:280,mh:330,
    nodes:{u:{at:[2,40,22],m:[2,24,42],t:'Staff member',s:'“what do mechanics earn?”',c:10,k:'person'},
      db:{at:[39,40,22],m:[54,24,42],t:'Database',s:'checks access first',c:6,k:'db'},
      m:{at:[76,40,21],m:[2,210,42],t:'Model',s:'',c:2},
      x:{at:[39,180,22],m:[54,210,42],t:'Salary bands',s:'managers only',c:8,k:'doc'}},
    links:[['u','db'],['db','m'],['x','db']],
    steps:[{ms:2600,hot:['db'],cut:[['x','db']],mark:{x:['bad',.4],db:['ok',.45]},say:{m:['never sees the salary note',.9]},
      send:[{a:'u',b:'db',t:'question',from:0,to:.35},{a:'db',b:'m',t:'allowed notes',from:.5,to:.85}]}]})
  const watch=Kit.mix([[rank,0],[facts,0],[rank,1],[gate,0]])

  function tryIt(root){
    const D=CH5,u=Kit.ui(root,`Invented notes and roles. Similarity scores are real, from ${D.model}, recorded for each question.`)
    let qi=0,after=false;const f={dept:'',year:0,role:'staff'}
    u.choice('Question',D.qs.map((q,i)=>[i,q.q]),qi,v=>{qi=v;paint()})
    u.choice('Department',[['','Any department'],['shop','Shop'],['workshop','Workshop'],['people','People']],'',v=>{f.dept=v;paint()})
    u.choice('Earliest year',[[0,'Any year'],[2025,'2025'],[2026,'2026']],0,v=>{f.year=v;paint()})
    u.choice('Role of the person asking',[['staff','Staff'],['manager','Manager']],'staff',v=>{f.role=v;paint()})
    u.choice('When to filter',[[false,'Before the search'],[true,'After taking the top 3']],false,v=>{after=v;paint()})
    const out=u.live()
    function paint(){
      const q=D.qs[qi],got=search(D,q,f,after),pass=D.docs.filter(d=>!why(d,f)).length,top=order(q.cos).slice(0,3)
      const card=(i,cls,tag)=>{const d=D.docs[i];return`<li class="${cls}"><div><b>${Kit.esc(d.title)}</b><small>${d.year} · ${d.dept} · ${d.access==='all'?'everyone':'managers only'}${tag?` · ${tag}`:''}</small></div><strong>${q.cos[i].toFixed(3)}</strong></li>`}
      const shown=after?top:got
      let h=`<h3 class="k-h">${got.length?`${got.length} note${got.length===1?'':'s'} for the model`:'No notes left for the model'}</h3>`
      h+=`<p>${after?`The search took the top 3 first. The filter then removed ${3-got.length}, and nothing fills the gap.`:`${pass} of ${D.docs.length} notes pass the filter, and the search ranks only those.`}</p>`
      h+=`<ol class="fl-list">${shown.map(i=>{const x=after?why(D.docs[i],f):'';return card(i,x?'fl-out':'fl-in',x?`removed: ${x}`:'')}).join('')}</ol>`
      const better=order(q.cos).slice(0,3).filter(i=>why(D.docs[i],f))
      if(!after&&better.length)h+=`<p>Kept out, although a plain search puts ${better.length===1?'it':'them'} in the top 3:</p><ol class="fl-list">${better.map(i=>card(i,'fl-out',why(D.docs[i],f))).join('')}</ol>`
      const pay=D.docs.findIndex(d=>d.id==='d14')
      if(f.role==='manager'&&!why(D.docs[pay],f)&&!got.includes(pay))h+=`<p>Salary bands is allowed for a manager, but it scores ${q.cos[pay].toFixed(3)} here, so it isn’t in the top 3.</p>`
      h+=`<h3 class="k-h">The whole handbook under this filter</h3><div class="fl-all">${D.docs.map((d,i)=>{const x=why(d,f);return`<span class="${got.includes(i)?'fl-in':x?'fl-out':''}">${Kit.esc(d.title)}${d.access==='managers'?(x?' (hidden: managers only)':' (managers only)'):''}</span>`}).join('')}</div><p class="k-note">Green: sent to the model. Plain: passes the filter. Struck through: filtered out.</p>`
      out.innerHTML=h
    }
    paint()
  }
  Kit.add('filters',4,watch,tryIt);SCENES.filters.math={why,search}
  document.head?.insertAdjacentHTML('beforeend',`<style>
.lesson .fl-list{list-style:none;padding:0;margin:8px 0 0}
.lesson .fl-list li{display:grid;grid-template-columns:minmax(0,1fr) auto;gap:10px;align-items:center;max-width:none;margin:0 0 6px;padding:8px 12px;border:1.4px solid var(--line);border-radius:9px;line-height:1.35}
.lesson .fl-list li.fl-in{border-color:var(--c6);background:color-mix(in srgb,var(--c6) 18%,transparent)}
.lesson .fl-list li.fl-out{border-style:dashed;border-color:var(--c8)}
.fl-list b{display:block;font-size:16px}.fl-list small{display:block;font-size:15px;color:var(--soft)}.fl-list strong{font-variant-numeric:tabular-nums}.fl-out b,.fl-out strong{text-decoration:line-through}
.fl-all{display:flex;flex-wrap:wrap;gap:6px;margin-top:8px}
.fl-all span{font-size:15px;line-height:1.3;padding:4px 9px;border:1.4px solid var(--line);border-radius:7px}
.fl-all span.fl-in{border-color:var(--c6);background:color-mix(in srgb,var(--c6) 28%,transparent);font-weight:650}
.fl-all span.fl-out{opacity:.55;text-decoration:line-through;border-style:dashed}
</style>`)
})()
