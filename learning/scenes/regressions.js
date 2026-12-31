// Stopping old bugs returning: compare two prompts question by question. Real runs from data/ch6.js.
(()=>{
  // Pass or fail per question, by the automatic check or by our own reading.
  const results=(v,by)=>by==='auto'?CH6.runs[v].map(r=>r.ok):CH6.human[v].map(h=>h.v==='pass')
  function diff(before,after){
    const d={fixed:[],broke:[],same:[],before:before.filter(Boolean).length,after:after.filter(Boolean).length}
    before.forEach((b,i)=>d[b===after[i]?'same':after[i]?'fixed':'broke'].push(i))
    return d
  }
  // rule: 'total' (the score must not fall) or 'each' (no question may go from pass to fail).
  const gate=(rule,d)=>rule==='total'?d.after>=d.before:!d.broke.length

  const CSS=`.rg-strip{display:grid;grid-template-columns:64px repeat(20,minmax(0,1fr));gap:4px;align-items:center;margin-bottom:6px}
.rg-strip>b{font-size:16px;line-height:1.2;grid-row:span 1}
.rg-strip i{font-style:normal;font-weight:800;font-size:15px;text-align:center;line-height:30px;border-radius:5px;border:1.4px solid var(--c);background:color-mix(in srgb,var(--c) 30%,transparent);transition:opacity .4s,transform .4s}
.rg-strip i.rg-on{outline:3px solid var(--act);outline-offset:1px;background:color-mix(in srgb,var(--c) 70%,transparent)}
.rg-strip i.rg-off{opacity:.3}
.rg-body{min-height:190px;margin-top:14px}
.lesson .k-box p.rg-q{font-weight:650;font-size:18px}
.rg-tot{display:flex;flex-wrap:wrap;gap:14px;justify-content:center;margin-top:6px}
.rg-tot div{border:1.4px solid var(--c);border-radius:9px;padding:12px 20px;text-align:center;background:color-mix(in srgb,var(--c) 14%,transparent)}
.rg-tot strong{display:block;font-size:26px;line-height:1.3}
.rg-grid{display:grid;grid-template-columns:repeat(10,minmax(0,1fr));gap:8px}
.rg-grid button{min-height:52px;padding:4px 2px;line-height:1.15;border-radius:9px;border:1.4px solid var(--c);background:color-mix(in srgb,var(--c) 20%,transparent);font-size:16px;font-weight:650}
.rg-grid button[aria-pressed=true]{outline:3px solid var(--act);outline-offset:2px}
@media(max-width:600px){.rg-strip{grid-template-columns:repeat(10,minmax(0,1fr))}.rg-strip>b{grid-column:1/-1}.rg-grid{grid-template-columns:repeat(5,minmax(0,1fr))}.rg-body{min-height:300px}}`
  const style=()=>{if(!document.getElementById('rg-css')){const s=document.createElement('style');s.id='rg-css';s.textContent=CSS;document.head.append(s)}}

  function watch(root){
    style()
    const esc=Kit.esc,h=results('v1','human'),j=results('v2','human'),d=diff(h,j),auto=diff(results('v1','auto'),results('v2','auto'))
    const fix=d.fixed[0],bad=d.broke[0]
    root.innerHTML='<div class="k-box"><p class="k-note">Real answers from Qwen3.5 9B to 20 questions, marked by us. ✓ pass, ✕ fail.</p><div></div></div>'
    const box=root.querySelector('.k-box').lastElementChild
    let step=0,shown=1,cancel=()=>{}
    const short=t=>{t=t.replace(/\*+/g,'').replace(/\s+/g,' ');return t.length>120?t.slice(0,t.lastIndexOf(' ',120))+' …':t}
    function draw(k){
      shown=k
      const on=[[fix],[bad],[fix,bad],[bad]][step]
      const strip=(name,res,late)=>`<div class="rg-strip"><b>${name}</b>${res.map((ok,i)=>{const lit=on.includes(i),wait=late&&k<(step<2?.45:i/30)
        return`<i class="${lit?'rg-on':step===2&&k<.7?'':'rg-off'}" style="--c:var(--c${wait?1:ok?6:8});${wait?'opacity:.15':''}">${wait?'·':ok?'✓':'✕'}</i>`}).join('')}</div>`
      const pair=i=>`<p class="rg-q">Question ${i+1}: ${esc(CH6.set[i].q)}</p>`
        +Kit.card('Prompt v1 said',short(CH6.runs.v1[i].a),{c:h[i]?6:8,mark:h[i]?'ok':'bad'})
        +`<div style="opacity:${k<.45?0:1}">${Kit.card('Prompt v2 said',short(CH6.runs.v2[i].a),{c:j[i]?6:8,mark:j[i]?'ok':'bad'})}</div>`
      const tot=(label,a,b,c)=>`<div style="--c:var(--c${c})">${label}<strong>${a} → ${b}</strong></div>`
      const body=step===0?pair(fix):step===1?pair(bad)
        :step===2?`<div class="rg-tot">${tot('Our marks, out of 20',d.before,d.after,7)}${tot('Automatic check',auto.before,auto.after,7)}</div><p class="k-sum ${k<.7?'k-ghost':''}">Same score or better. Yet question ${bad+1} broke.</p>`
        :`<div class="rg-tot"><div style="--c:var(--c6)">Fixed<strong>${d.fixed.length}</strong></div><div style="--c:var(--c8)">Broke<strong>${d.broke.length}</strong></div></div><p class="k-sum ${k<.7?'k-ghost':''}">Rule: no question may break. v2 is <span style="color:var(--c8)">blocked</span> until question ${bad+1} passes.</p>`
      box.innerHTML=strip('v1',h)+strip('v2',j,true)+`<div class="rg-body">${body}</div>`
    }
    const calm=()=>{if(Core.calm()){cancel();draw(1)}}
    addEventListener('motionchange',calm)
    return{
      show(s,animate){cancel();cancel=()=>{};step=s;if(animate)cancel=Core.tween(2200,e=>draw(e));else draw(1)},
      destroy(){cancel();removeEventListener('motionchange',calm)}}
  }

  function tryIt(root){
    style()
    const u=Kit.ui(root,'Recorded answers from Qwen3.5 9B with prompt v1 and prompt v2, on the same 20 questions.')
    let by='auto',rule='total',pick=0
    u.choice('Who marks the answers?',[['auto','Automatic check'],['human','Our own verdict']],by,v=>{by=v;paint()})
    const sum=u.live(),grid=u.div('rg-grid'),seen=u.live()
    u.choice('Release gate: v2 ships only if',[['total','The total must not fall'],['each','No question may break']],rule,v=>{rule=v;paint()})
    const out=u.live()
    const buttons=CH6.set.map((q,i)=>u.button('',()=>{pick=i;paint()},grid))
    function paint(){
      const a=results('v1',by),b=results('v2',by),d=diff(a,b),list=x=>x.length?` (question ${x.map(i=>i+1).join(', ')})`:''
      const odd=by==='auto'?CH6.set.map((q,i)=>i).filter(i=>['v1','v2'].some(v=>results(v,'auto')[i]!==results(v,'human')[i])):[]
      sum.innerHTML=`<p><b>v1: ${d.before} of 20. v2: ${d.after} of 20.</b> Fixed ${d.fixed.length}${list(d.fixed)}. Broke ${d.broke.length}${list(d.broke)}. Same ${d.same.length}.</p>${odd.length?`<p>The check and our verdict disagree on question ${odd.map(i=>i+1).join(', ')}. Pick it to see why.</p>`:''}<p>Pick a question to read both answers.</p>`
      buttons.forEach((e,i)=>{const k=d.fixed.includes(i)?['fixed',6]:d.broke.includes(i)?['broke',8]:a[i]?['same<br>✓',1]:['same<br>✕',7]
        e.style.setProperty('--c',`var(--c${k[1]})`);e.innerHTML=`${i+1}<br>${k[0]}`;e.setAttribute('aria-pressed',i===pick);e.setAttribute('aria-label',`Question ${i+1}: ${k[1]===1?'same, passes both':k[1]===7?'same, fails both':k[0]}`)})
      const why=by==='human'?[CH6.human.v1[pick],CH6.human.v2[pick]].map((h,n)=>h.why?`<p>Why v${n+1} failed: ${Kit.esc(h.why)}</p>`:'').join('')
        :`<p>The check passes an answer if it matches: <code>${Kit.esc(CH6.set[pick].want.join(' and '))}</code>${CH6.set[pick].want[0]==='NONE'?' (the notes don’t cover this one)':''}</p>`
          +(a[pick]!==results('v1','human')[pick]||b[pick]!==results('v2','human')[pick]?'<p><b>We disagree with the check here.</b> It only looks for a word such as “not”, and “The notes do not say.” contains it.</p>':'')
      seen.innerHTML=`<p><b>Question ${pick+1}: ${Kit.esc(CH6.set[pick].q)}</b></p><div class="k-two">${[['v1',a],['v2',b]].map(([v,r])=>Kit.card(`Prompt ${v}`,CH6.runs[v][pick].a.replace(/\*+/g,''),{c:r[pick]?6:8,mark:r[pick]?'ok':'bad'})).join('')}</div>${why}`
      const ok=gate(rule,d)
      out.innerHTML=Kit.card(ok?'Gate: v2 can ship':'Gate: v2 is blocked',rule==='total'
        ?`The total went from ${d.before} to ${d.after}.${ok&&d.broke.length?` This rule didn’t notice that question ${d.broke.map(i=>i+1).join(', ')} broke.`:''}`
        :d.broke.length?`Question ${d.broke.map(i=>i+1).join(', ')} passed with v1 and fails with v2.`:`No question went from pass to fail, as far as ${by==='auto'?'the check':'our marks'} can tell.`,{c:ok?6:8,mark:ok?'ok':'bad'})
    }
    paint()
  }
  Kit.add('regressions',4,watch,tryIt);SCENES.regressions.math={diff,gate,results}
})()
