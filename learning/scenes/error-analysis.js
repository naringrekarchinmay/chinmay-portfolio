// Read your failures first: a score, then notes on the failing answers, then groups. Replies recorded in data/ch6.js, verdicts ours.
(()=>{
  const KINDS={retrieval:'Retrieval','ignored a note':'Ignored a note','two policies':'Two policies'}
  const ITEMS=[['v1',0],['v2',18],['v2',1],['v2',3],['v1',15],['v1',1],['v2',0],['v2',15]]
  // Count failures by kind, biggest first.
  const groups=kinds=>Object.entries(kinds.reduce((o,k)=>(o[k]=(o[k]||0)+1,o),{})).sort((a,b)=>b[1]-a[1])
  const fails=d=>['v1','v2'].flatMap(v=>d.human[v].map((h,i)=>({ver:v,i,...h})).filter(h=>h.v==='fail'))
  const PN={v1:'Prompt 1',v2:'Prompt 2'},esc=Kit.esc

  const CSS=`<style>.ea-grid{display:grid;grid-template-columns:repeat(10,minmax(0,1fr));gap:6px}
.ea-t{display:grid;place-items:center;aspect-ratio:1;border-radius:7px;border:1.4px solid var(--c6);background:color-mix(in srgb,var(--c6) 20%,transparent);font-size:18px;font-weight:700}
.ea-t.ea-bad{border-color:var(--c8);background:color-mix(in srgb,var(--c8) 45%,transparent)}
.lesson .k-box p.ea-big{font-size:46px;font-weight:800;text-align:center;line-height:1.1;margin:18px 0 0}
.ea-cards{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,270px),1fr));gap:10px}
.ea-c{border:1.4px solid var(--c8);border-radius:9px;background:color-mix(in srgb,var(--c8) 10%,transparent);padding:10px 14px;font-size:15px;line-height:1.4}
.ea-c b{display:block;font-size:16px}.ea-c span{display:block;color:var(--soft)}
.ea-c em{display:block;margin-top:8px;font-style:normal;font-weight:700;font-size:16px;border-top:1px dashed var(--c7);padding-top:6px;color:var(--c7)}
.ea-g{display:flex;flex-wrap:wrap;gap:8px 12px;align-items:center;border:1.4px solid var(--line);border-radius:9px;padding:10px 14px;margin-bottom:10px}
.ea-g b{flex:0 0 min(100%,230px);font-size:17px}
.ea-g i{font-style:normal;font-size:15px;border:1.4px solid var(--c8);background:color-mix(in srgb,var(--c8) 30%,transparent);border-radius:7px;padding:8px 10px}
.ea-g strong{margin-left:auto;font-size:24px}
.ea-first{border:2.4px solid var(--act);background:rgba(255,196,107,.1)}
.ea-first:after{content:"Fix this first";color:var(--act);font-weight:800;flex-basis:100%}
.ea-notes>div{border:1.4px solid var(--c5);padding:6px 12px;margin-top:8px;font-size:15px;line-height:1.4;background:color-mix(in srgb,var(--c5) 9%,transparent)}
.ea-go .ea-in{animation:ea-in .45s both;animation-delay:var(--d)}
@keyframes ea-in{from{opacity:0;transform:translateY(8px)}}</style>`
  const at=(i,step=.12)=>`style="--d:${(i*step).toFixed(2)}s"`

  function draw(s){
    const d=CH6,F=fails(d)
    if(s===0){
      const bad=d.runs.v2.map(r=>!r.ok),n=bad.filter(x=>!x).length
      return`<div class="ea-grid">${bad.map((b,i)=>`<span class="ea-t ea-in ${b?'ea-bad':''}" ${at(i,.05)}>${b?'✕':'✓'}</span>`).join('')}</div><p class="ea-big ea-in" ${at(22,.05)}>${n} of ${bad.length}</p><p class="k-sum">Which one failed, and why? Is ${n} even right?</p>`
    }
    if(s===1){
      const note={'v1 0':['“depends on which policy applies” (14 or 30 days)','Gave the old rule too and didn’t choose.'],'v1 15':['“there is no specific procedure listed”','The theft note never reached the model.'],
        'v2 1':['“The notes do not say.”','Had the 50 km rule and ignored it.'],'v2 15':['“The notes do not say.”','The theft note never reached the model.']}
      return`<div class="ea-cards">${F.map((f,n)=>{const[a,why]=note[f.ver+' '+f.i]||['',f.why];return`<div class="ea-c ea-in" ${at(n,.35)}><b>${esc(d.set[f.i].q)}</b><span>${PN[f.ver]} answered: ${esc(a)}</span><em>✎ ${esc(why)}</em></div>`}).join('')}</div>`
    }
    const G=groups(F.map(f=>f.kind))
    const rows=G.map(([k,n],g)=>`<div class="ea-g ea-in ${s===3&&!g?'ea-first':''}" ${at(s===2?g:0,.4)}><b>${KINDS[k]}</b>${F.filter(f=>f.kind===k).map(f=>`<i>${PN[f.ver]}, Q${f.i+1}</i>`).join('')}<strong>${n}</strong></div>`).join('')
    if(s===2)return rows+`<p class="k-sum">${F.length} failing answers, ${G.length} kinds of failure.</p>`
    return rows+`<div class="ea-notes ea-in" ${at(1,.6)}><p class="k-note" style="margin-top:14px">Keep the questions as a golden set:</p>${[0,1,15].map(i=>{const x=d.set[i],why=['says 30 days','says no','says call the police'][[0,1,15].indexOf(i)];return`<div><b>${esc(x.q)}</b><br>Good answer ${why}. Found in: ${esc(d.notes[x.note].title)}.</div>`}).join('')}</div>`
  }
  const watch=root=>{
    const box=root.appendChild(document.createElement('div'));box.className='k-box'
    return{show(s,an){box.classList.toggle('ea-go',!!an&&!Core.calm());box.innerHTML=CSS+'<p class="k-note">Real replies from Qwen3.5 9B about an invented bike shop.'+(s?' Verdicts are ours.':' Automatic check, prompt 2.')+'</p>'+draw(s)},destroy(){}}
  }

  function tryIt(root){
    const d=CH6,u=Kit.ui(root,'You’re the reviewer. These are 8 real replies from Qwen3.5 9B. The bike shop is invented.')
    const mine=ITEMS.map(()=>({v:null,k:null}));let n=0
    const head=u.head(''),body=u.div()
    const verdict=u.choice('Your verdict',[['pass','Pass'],['fail','Fail']],null,v=>{mine[n].v=v;paint()})
    const kind=u.choice('What kind of failure?',Object.entries(KINDS),null,v=>{mine[n].k=v;paint()})
    const out=u.live(),nav=u.row()
    const prev=u.button('Previous answer',()=>go(-1),nav),next=u.button('Next answer',()=>go(1),nav,true)
    const tally=u.live()
    const go=x=>{n=Math.max(0,Math.min(ITEMS.length-1,n+x));verdict.set(mine[n].v);kind.set(mine[n].k);show()}
    function show(){
      const[v,i]=ITEMS[n],r=d.runs[v][i]
      head.textContent=`Answer ${n+1} of ${ITEMS.length}`
      body.innerHTML=CSS+Kit.card('Question',d.set[i].q,{c:10})
        +`<p class="k-note" style="margin-top:12px">Notes the model saw:</p><div class="ea-notes">${r.top.map(id=>{const t=d.notes[id];return`<div><b>${esc(t.title)}, ${t.year}.</b> ${esc(t.text)}</div>`}).join('')}</div>`
        +Kit.card(`The model’s answer (${PN[v].toLowerCase()}: “${d.prompts[v]}”)`,r.a.replace(/\*\*/g,''),{c:2})
      paint()
    }
    function paint(){
      const[v,i]=ITEMS[n],m=mine[n],h=d.human[v][i],r=d.runs[v][i]
      kind.el.hidden=m.v!=='fail';prev.disabled=!n;next.disabled=n===ITEMS.length-1
      if(!m.v||m.v==='fail'&&!m.k)out.innerHTML=m.v?'<p>Pick a kind of failure to see ours.</p>':''
      else out.innerHTML=Kit.card(`Our verdict: ${h.v}`,h.v==='fail'?`${KINDS[h.kind]}. ${h.why}`:'It answers correctly from the notes it was given.',{c:h.v==='pass'?6:8,mark:h.v==='pass'?'ok':'bad'})
        +Kit.card(`Automatic check: ${r.ok?'pass':'fail'}`,r.ok&&h.v==='fail'?'A false pass. The check only looked for a word such as “not”, and “The notes do not say.” has one.':r.ok===(h.v==='pass')?'It agrees with us here.':'It disagrees with us here.',{c:7,mark:r.ok?'ok':'bad'})
        +`<p>${m.v===h.v?'You agree with our verdict.':'You disagree with our verdict. Read the notes again and decide who’s right.'}</p>`
      const done=mine.map((x,j)=>({...x,h:d.human[ITEMS[j][0]][ITEMS[j][1]]})).filter(x=>x.v&&(x.v==='pass'||x.k))
      const G=groups(done.filter(x=>x.v==='fail').map(x=>x.k))
      const all=done.length===ITEMS.length
      tally.innerHTML=!all?`<p class="k-note">${done.length} of ${ITEMS.length} marked. Your groups appear when all are marked.</p>`:`<h3 class="k-h">Your groups</h3><p>${done.length} of ${ITEMS.length} marked, ${G.reduce((s,g)=>s+g[1],0)} failed by you, ${done.filter(x=>x.v===x.h.v).length} agree with our verdict.</p>`
        +(G.length?G.map(([k,c])=>Kit.bar(KINDS[k],c,ITEMS.length,c,8)).join(''):'<p class="k-note">No failures in your list yet.</p>')
        +`<p><b>${G.length?`Fix first: ${KINDS[G[0][0]].toLowerCase()}${G[1]&&G[1][1]===G[0][1]?' (tied)':''}.`:'You passed everything.'}</b> Our groups for these 8: ${groups(ITEMS.map(([v,i])=>d.human[v][i]).filter(x=>x.v==='fail').map(x=>x.kind)).map(([k,c])=>`${KINDS[k].toLowerCase()} ${c}`).join(', ')}.</p>`
    }
    show()
  }
  Kit.add('error-analysis',4,watch,tryIt);SCENES['error-analysis'].math={groups,fails,ITEMS}
})()
