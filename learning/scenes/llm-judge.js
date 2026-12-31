// Using a model as the judge: pair comparisons both ways round, a rubric, and a check against our verdicts. Recorded in data/ch6.js.
(()=>{
  const esc=Kit.esc,PN={v1:'v1',v2:'v2',tie:'tie'}
  // Count who wins the 20 pairs. rule: 'ab' (prompt 1 shown first), 'ba' (prompt 2 first) or 'both' (a flip is a tie).
  const tally=(pair,rule)=>pair.reduce((o,p)=>(o[rule==='both'?(p.ab===p.ba?p.ab:'tie'):p[rule]]++,o),{v1:0,v2:0,tie:0})
  const flips=pair=>pair.map((p,i)=>p.ab!==p.ba?i:-1).filter(i=>i>=0)
  // The 40 rubric verdicts beside ours.
  const judged=d=>['v1','v2'].flatMap(v=>d.rubric[v].map((r,i)=>({v,i,judge:r.verdict,human:d.human[v][i].v,reason:r.reason})))
  function agreement(rows){
    const n=rows.length,po=rows.filter(r=>r.judge===r.human).length/n
    const pj=rows.filter(r=>r.judge==='pass').length/n,ph=rows.filter(r=>r.human==='pass').length/n,pe=pj*ph+(1-pj)*(1-ph)
    return{n,same:Math.round(po*n),po,kappa:pe===1?1:(po-pe)/(1-pe)}
  }

  const CSS=`<style>.lj-40{display:grid;grid-template-columns:repeat(10,minmax(0,1fr));gap:5px;max-width:440px;margin:0 auto}
.lj-40 span{aspect-ratio:1;border-radius:5px;border:1.4px solid var(--c10);background:color-mix(in srgb,var(--c10) 20%,transparent)}
.lj-40 span.lj-you{border-color:var(--c7);background:var(--c7)}
.lj-two{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,280px),1fr));gap:12px}
.lj-box{border:1.4px solid var(--line);border-radius:9px;padding:10px 12px;font-size:15px;line-height:1.4}
.lj-box>b{font-size:16px}
.lj-a{border:1.4px solid var(--c);background:color-mix(in srgb,var(--c) 12%,transparent);border-radius:8px;padding:8px 10px;margin-top:8px}
.lj-a b{display:block}.lj-win{border-width:3px;background:color-mix(in srgb,var(--c) 34%,transparent)}
.lj-st{display:grid;grid-template-columns:repeat(10,minmax(0,1fr));gap:4px;margin-top:14px}
.lj-st span{border-radius:5px;border:1.4px solid var(--line);text-align:center;font-size:15px;padding:4px 0;min-height:32px}
.lj-st span.lj-f{border:2.4px solid var(--c7);background:color-mix(in srgb,var(--c7) 30%,transparent);font-weight:800}
.lj-tb{display:grid;grid-template-columns:90px 1fr 1fr;gap:6px;max-width:520px;margin:0 auto;font-size:16px;text-align:center;align-items:stretch}
.lj-tb>*{display:grid;place-items:center;border-radius:8px;padding:8px 4px;min-height:52px;line-height:1.25}
.lj-tb>b{font-size:15px}
.lj-cell{border:1.4px solid var(--c);background:color-mix(in srgb,var(--c) 20%,transparent);font:inherit;color:inherit}
.lj-cell strong{font-size:28px}
button.lj-cell{cursor:pointer}button.lj-cell[aria-pressed=true]{border:3px solid var(--act)}
.lj-tiles{display:grid;grid-template-columns:repeat(auto-fill,minmax(88px,1fr));gap:8px;margin-top:8px}
.lj-tile{min-height:66px;border:1.4px solid var(--line);border-radius:9px;background:var(--bg);font:inherit;font-size:15px;color:inherit;cursor:pointer;padding:4px;line-height:1.3}
.lj-tile i{display:flex;gap:3px;margin-top:4px}.lj-tile u{flex:1;text-decoration:none;border-radius:4px;border:1.4px solid var(--c);background:color-mix(in srgb,var(--c) 40%,transparent);font-weight:700}
.lj-tile.lj-f{border:2.4px dashed var(--c7)}
.lj-tile[aria-pressed=true]{outline:3px solid var(--act);outline-offset:1px}
.lj-go .lj-in{animation:lj-in .45s both;animation-delay:var(--d)}
@keyframes lj-in{from{opacity:0;transform:translateY(8px)}}</style>`
  const at=s=>`style="--d:${s.toFixed(2)}s"`,C={v1:1,v2:5,tie:7},strip=t=>t.replace(/\*\*/g,'')

  function draw(s){
    const d=CH6,rows=judged(d)
    if(s===0)return`<div class="lj-40">${rows.map((_,i)=>`<span class="lj-in ${i<3?'lj-you':''}" ${at(i*.035)}></span>`).join('')}</div><p class="k-sum">40 answers. By hand you’re on number 3. A model can read them all.</p>`
    if(s===1){
      const i=0,side=(v,pos,win,t)=>`<div class="lj-a ${win?'lj-win':''}" style="--c:var(--c${C[v]})"><b>${pos}: ${PN[v]}${win?' · judge picks this':''}</b>${t}</div>`
      const t={v1:'“depends on which policy applies”: 14 days or 30 days',v2:'“You have 30 days…”'}
      const box=(first,second,rule,delay)=>{const w=d.pair[i][rule];return`<div class="lj-box lj-in" ${at(delay)}><b>${rule==='ab'?'First go':'Same two, swapped'}</b>${side(first,'Shown first',w===first,t[first])}${side(second,'Shown second',w===second,t[second])}</div>`}
      const F=flips(d.pair)
      return`<p class="k-note">“${esc(d.set[i].q)}”</p><div class="lj-two">${box('v1','v2','ab',0)}${box('v2','v1','ba',.7)}</div><div class="lj-st lj-in" ${at(1.3)}>${d.set.map((_,j)=>`<span class="${F.includes(j)?'lj-f':''}">${F.includes(j)?'⇄':j+1}</span>`).join('')}</div><p class="k-sum">The verdict flipped on ${F.length} of 20 questions.</p>`
    }
    if(s===2){
      const x=d.rubric.v2[1]
      return[Kit.card('Question',d.set[1].q,{c:10}),Kit.card('Note it was given',d.notes.d1.text,{c:6}),Kit.card('Answer being judged',d.runs.v2[1].a,{c:2}),Kit.card('1. The judge writes its reason',x.reason,{c:7}),Kit.card('2. Then the verdict',x.verdict,{c:8,mark:x.verdict==='pass'?'ok':'bad'})]
        .map((h,i)=>`<div class="lj-in" ${at(i*.4)}>${h}</div>`).join('')
    }
    const a=agreement(rows),n=(j,h)=>rows.filter(r=>r.judge===j&&r.human===h).length,cell=(j,h,delay)=>`<div class="lj-cell lj-in" style="--c:var(--c${j===h?6:8});--d:${delay}s"><strong>${n(j,h)}</strong></div>`
    return`<div class="lj-tb"><span></span><b>We said pass</b><b>We said fail</b><b>Judge: pass</b>${cell('pass','pass',0)}${cell('pass','fail',.4)}<b>Judge: fail</b>${cell('fail','pass',.6)}${cell('fail','fail',.8)}</div><p class="k-sum">They agree on ${a.same} of ${a.n}, yet the judge missed ${n('pass','fail')} of our ${n('pass','fail')+n('fail','fail')} fails. Kappa: ${a.kappa.toFixed(3)}.</p>`
  }
  const watch=root=>{
    const box=root.appendChild(document.createElement('div'));box.className='k-box'
    return{show(s,an){box.classList.toggle('lj-go',!!an&&!Core.calm());box.innerHTML=CSS+'<p class="k-note">Real verdicts from a model judge on real replies. The bike shop is invented.</p>'+draw(s)},destroy(){}}
  }

  function tryIt(root){
    const d=CH6,u=Kit.ui(root,'Everything here is computed from the recorded verdicts.'),F=flips(d.pair)
    const css=u.div();css.innerHTML=CSS
    u.head('Part A: which answer is better?')
    u.div('k-note').textContent='Each tile is one question. Left half: the pick with v1 shown first. Right half: with v2 shown first. v1 and v2 are the two prompts’ answers. Dashed border and ⇄ mean the pick flipped.'
    const tiles=u.div('lj-tiles'),read=u.live()
    let pick=0,cell=['pass','fail'],sel=0
    tiles.onclick=e=>{const b=e.target.closest('button');if(!b)return;pick=+b.dataset.i;pa();tiles.children[pick].focus({preventScroll:true})}
    let rule='ab'
    u.choice('How to count the winner',[['ab','v1 shown first'],['ba','v2 shown first'],['both','Both orders, a flip is a tie']],rule,x=>{rule=x;score()})
    const sc=u.live()
    function score(){
      const t=tally(d.pair,rule)
      sc.innerHTML=Kit.bar('v1 wins',t.v1,20,t.v1,1)+Kit.bar('v2 wins',t.v2,20,t.v2,5)+(rule==='both'?Kit.bar('Ties',t.tie,20,t.tie,7):'')
        +`<p>${rule==='both'?`Only ${t.v1+t.v2} questions have a winner that doesn’t depend on the order.`:`Same answers, same judge: v1 wins ${tally(d.pair,'ab').v1} times when shown first, ${tally(d.pair,'ba').v1} when shown second.`}</p>`
    }
    function pa(){
      tiles.innerHTML=d.pair.map((p,i)=>`<button type="button" class="lj-tile ${F.includes(i)?'lj-f':''}" data-i="${i}" aria-pressed="${i===pick}" aria-label="Question ${i+1}: v1 first picked ${PN[p.ab]}, v2 first picked ${PN[p.ba]}${F.includes(i)?', flipped':''}">Q${i+1}${F.includes(i)?' ⇄':''}<i>${[p.ab,p.ba].map(w=>`<u style="--c:var(--c${C[w]})">${PN[w]}</u>`).join('')}</i></button>`).join('')
      const p=d.pair[pick]
      read.innerHTML=Kit.card(`Question ${pick+1}`,d.set[pick].q,{c:10})+`<div class="k-two">${['v1','v2'].map(v=>Kit.card(`Answer from ${PN[v]}`,strip(d.runs[v][pick].a),{c:C[v]})).join('')}</div><p>With v1 shown first the judge picked <b>${PN[p.ab]}</b>. With v2 shown first it picked <b>${PN[p.ba]}</b>. ${p.ab===p.ba?'The order didn’t change the verdict here.':'Nothing changed except the order, and the verdict flipped.'}</p>`
    }
    u.head('Part B: a rubric judge against our verdicts')
    u.div('k-note').textContent='40 answers, judged one at a time. Choose a box to read what’s in it.'
    const tb=u.div('lj-tb'),sum=u.live(),list=u.div('k-row'),one=u.live()
    const rows=judged(d),a=agreement(rows),inCell=()=>rows.filter(r=>r.judge===cell[0]&&r.human===cell[1])
    tb.onclick=e=>{const b=e.target.closest('button');if(!b)return;cell=b.dataset.c.split(' ');sel=0;pb();tb.querySelector(`[data-c="${cell.join(' ')}"]`).focus({preventScroll:true})}
    list.onclick=e=>{const b=e.target.closest('button');if(!b)return;sel=+b.dataset.i;pb();list.children[sel].focus({preventScroll:true})}
    function pb(){
      const n=(j,h)=>rows.filter(r=>r.judge===j&&r.human===h).length
      const c=(j,h)=>`<button type="button" class="lj-cell" data-c="${j} ${h}" style="--c:var(--c${j===h?6:8})" aria-pressed="${cell[0]===j&&cell[1]===h}" aria-label="Judge ${j}, we ${h}: ${n(j,h)}"><strong>${n(j,h)}</strong></button>`
      tb.innerHTML=`<span></span><b>We said pass</b><b>We said fail</b><b>Judge: pass</b>${c('pass','pass')}${c('pass','fail')}<b>Judge: fail</b>${c('fail','pass')}${c('fail','fail')}`
      const L=inCell(),r=L[sel]
      list.innerHTML=L.map((x,i)=>`<button type="button" class="k-btn ${i===sel?'k-main':''}" data-i="${i}">Q${x.i+1}, ${PN[x.v]}</button>`).join('')
      one.innerHTML=r?Kit.card(d.set[r.i].q,strip(d.runs[r.v][r.i].a),{c:2})+Kit.card(`Judge: ${r.judge}`,r.reason,{c:7,mark:r.judge==='pass'?'ok':'bad'})
        +Kit.card(`We said: ${r.human}`,d.human[r.v][r.i].why||'It answers correctly from the notes.',{c:r.human==='pass'?6:8,mark:r.human==='pass'?'ok':'bad'})
        +(r.i===15&&r.judge==='pass'&&r.human==='fail'?'<p>The judge saw only the notes the search found, so it couldn’t know the theft note was missing.</p>':''):'<p>No answers in this box.</p>'
    }
    sum.innerHTML=`<p><b>Agreement: ${a.same} of ${a.n} (${(a.po*100).toFixed(1)}%). Cohen’s kappa: ${a.kappa.toFixed(3)}.</b> A judge that passed everything would agree on ${rows.filter(r=>r.human==='pass').length}, so high agreement says little here.</p>`
    pa();score();pb()
  }
  Kit.add('llm-judge',4,watch,tryIt);SCENES['llm-judge'].math={tally,flips,judged,agreement}
})()
