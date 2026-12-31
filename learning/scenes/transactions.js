// Storing data safely: two writes that belong together, and two requests that race.
(()=>{
  if(document.head)document.head.insertAdjacentHTML('beforeend',`<style>.tx-ops{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:10px;padding:14px;border:2px dashed transparent;border-radius:14px}
.lesson .tx-s p.k-sum{margin-top:14px}
.tx-then{align-self:center;text-align:center;color:var(--soft)}
.tx-in{border-color:var(--c2);background:color-mix(in srgb,var(--c2) 8%,transparent)}
.lesson .tx-cap{text-align:center;font-weight:700;color:var(--c2);min-height:1.5em;font-size:16px}
.tx-box{border:1.4px solid var(--c);border-radius:10px;background:color-mix(in srgb,var(--c) 18%,var(--panel));padding:10px;text-align:center;font-size:16px;line-height:1.35;display:grid;align-content:center;min-height:66px}
.tx-two{display:grid;grid-template-columns:1fr 1fr;gap:12px;margin-top:8px}
.tx-n{font-size:38px;line-height:1.1;display:block}
.tx-col{display:grid;gap:8px;align-content:start}.tx-col>b{text-align:center}
@media(max-width:600px){.tx-ops{grid-template-columns:1fr;padding:10px}}</style>`)

  const box=(t,c,shown=true,extra='')=>`<div class="tx-box ${shown?'':'k-ghost'}" style="--c:var(--c${c})">${t}${extra}</div>`
  const tile=(name,n,c)=>box(`<span class="tx-n">${n}</span>${name}`,c)
  const end=(c,s,k)=>`<p class="k-sum ${k>=1?'':'k-ghost'}">${s}</p>`
  const ledger=(cr,sm,c1,c2)=>`<div class="tx-two">${tile('credits left',cr,c1)}${tile('summaries saved',sm,c2)}</div>`
  function frame(s,k){
    if(s===0){const a=k>.3,b=k>.7
      return`<p class="tx-cap"></p><div class="tx-ops">${box('1. Take a credit',a?6:1)}<div class="tx-then">then</div>${box('2. Save the summary',b?6:1)}</div>${ledger(a?0:1,b?1:0,3,3)}${end(0,'Two separate writes. One credit should always buy one summary.',k)}`}
    if(s===1){const a=k>.25,x=k>.55
      return`<p class="tx-cap"></p><div class="tx-ops">${box('1. Take a credit ✓',6,a)}${box('✕ Crash',8,x)}${box('2. Save the summary<br>never ran',1,x)}</div>${ledger(a?0:1,0,x?8:3,x?8:3)}${end(8,'The credit is gone and there is no summary.',k)}`}
    if(s===2){const a=k>.2,x=k>.5,back=k>.8
      return`<p class="tx-cap">Transaction: all or nothing</p><div class="tx-ops tx-in">${box(back?'1. Take a credit<br>undone':'1. Take a credit ✓',back?1:6,a)}${box('✕ Crash',8,x)}${box('2. Save the summary<br>never ran',1,x)}</div>${ledger(a&&!back?0:1,0,back?6:3,back?6:3)}${end(6,'No commit, so the database throws the first write away too.',k)}`}
    const a=k>.2,w=k>.5,l=k>.75
    return`<p class="tx-cap">1 credit, two requests at the same moment</p><div class="tx-two"><div class="tx-col"><b>Request A</b>${box('sees 1 credit',10,a)}${box('takes it: 1 row changed ✓',6,w)}${box('saves a summary',6,w)}</div><div class="tx-col"><b>Request B</b>${box('sees 1 credit',10,a)}${box('take one only if more than 0: 0 rows changed',7,l)}${box('stops: no credit',7,l)}</div></div>${ledger(w?0:1,w?1:0,6,6)}${end(6,'The condition is checked at the moment of writing, so only one wins.',k)}`
  }
  const watch=root=>{
    const el=document.createElement('div');el.className='k-box tx-s';root.append(el)
    let cancel=()=>{}
    const draw=(s,k)=>el.innerHTML=`<p class="k-note">Invented example: one summary costs one credit.</p>${frame(s,k)}`
    const stop=()=>{cancel();cancel=()=>{}}
    return{show(s,animate){stop();if(animate&&!Core.calm())cancel=Core.tween(2400,e=>draw(s,1-Math.cbrt(1-e)));else draw(s,1)},destroy:stop}
  }

  // Start: 1 credit, no summaries. With two requests, both reach the database before either finishes.
  // A transaction makes the second writer wait for the first one to commit or roll back (Postgres, read committed).
  function simulate({tx,crash,two,how}){
    let credits=1,summaries=0
    const log=[],say=(who,t,c)=>log.push({who,t,c}),ids=two?['A','B']:['A'],seen={}
    const begin=w=>{if(tx)say(w,'BEGIN',2)}
    ids.forEach(begin)
    if(how==='read')ids.forEach(w=>{seen[w]=credits;say(w,`reads credits: ${credits}, so goes ahead`,10)})
    ids.forEach((w,i)=>{
      if(i&&tx)say(w,'waited for A to finish with the row',7)
      const before=credits
      if(how==='read'){credits=seen[w]-1;say(w,`writes credits = ${credits}`,3)}
      else if(credits>0){credits--;say(w,'UPDATE … WHERE credits > 0: 1 row changed',3)}
      else{say(w,'UPDATE … WHERE credits > 0: 0 rows changed, so it stops',7);if(tx)say(w,'ROLLBACK',2);return}
      if(crash&&w==='A'){
        say(w,'the app crashes',8)
        if(tx){credits=before;say(w,`database rolls back: credits = ${credits} again`,2)}
        return}
      summaries++;say(w,'saves a summary',6)
      if(tx)say(w,'COMMIT',2)
    })
    return{log,credits,summaries,consistent:credits>=0&&credits+summaries===1}
  }

  function tryIt(root){
    const u=Kit.ui(root,'Simulation: a user has 1 credit and a summary costs 1 credit.')
    const o={tx:false,crash:true,two:false,how:'read'},row=u.row()
    ;[['tx','Use a transaction'],['crash','Crash after the first write'],['two','Two requests at once']].forEach(([k,t])=>u.toggle(t,o[k],v=>{o[k]=v;paint()},row))
    u.choice('How the credit is taken',[['read','Read then write'],['update','One conditional update']],o.how,v=>{o.how=v;paint()})
    const out=u.live()
    function paint(){
      const r=simulate(o)
      const why=r.consistent
        ?(o.two&&o.crash&&!o.tx&&o.how==='read'?'The numbers add up only by luck: B wrote the same 0 over the top of A’s half-finished work.':'Every credit that left bought exactly one summary.')
        :r.summaries>1?'Both requests acted on the same old reading, so one credit bought two summaries.':'A credit was taken and nothing was saved for it.'
      out.innerHTML=`<div class="tx-two">${tile('credits left',r.credits,r.consistent?6:8)}${tile('summaries saved',r.summaries,r.consistent?6:8)}</div>`
        +Kit.card(r.consistent?'Books balance':'Books don’t balance',`credits ${r.credits} + summaries ${r.summaries} = ${r.credits+r.summaries}, and it started at 1.\n${why}`,{c:r.consistent?6:8,mark:r.consistent?'ok':'bad'})
        +Kit.table(['Request','What happens'],r.log.map(x=>[{html:Kit.pill(x.who,x.who==='A'?3:4)},{html:Kit.pill(x.t,x.c)}]))
    }
    paint()
  }
  Kit.add('transactions',4,watch,tryIt);SCENES.transactions.math={simulate}
})()
