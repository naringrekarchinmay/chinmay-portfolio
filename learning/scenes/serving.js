// Serving many people: slots, batching and KV cache memory. A simulation; only the last table is measured (data/ch10.js).
(()=>{
  const SLOTS=4,MAX=8,BLOCKS=24
  // lens: tokens each request needs, all waiting at time 0. One token per slot per step.
  function schedule(lens,mode,slots=SLOTS){
    const runs=[],free=Array(mode==='one'?1:slots).fill(0)
    lens.forEach((n,id)=>{
      let slot,start
      if(mode==='static'){slot=id%slots;if(!slot&&id){const t=Math.max(...runs.map(r=>r.end));free.fill(t)}}
      else slot=free.indexOf(Math.min(...free))
      start=free[slot];free[slot]=start+n;runs.push({id,slot,start,end:start+n})})
    const total=Math.max(0,...runs.map(r=>r.end))
    return{runs,total,wait:runs.reduce((s,r)=>s+r.start,0)/(runs.length||1),idle:slots*total-lens.reduce((a,b)=>a+b,0)}
  }
  // How many requests get memory. use: blocks each one actually fills.
  function fit(use,mode,blocks=BLOCKS,max=MAX){
    const got=[];let taken=0
    for(const n of use){const need=mode==='max'?max:n;if(taken+need>blocks)break;got.push({use:n,held:need});taken+=need}
    return{got,count:got.length,taken,used:got.reduce((s,g)=>s+g.use,0),blocks}
  }
  const USE=[2,3,1,5,2,4,1,3,2,4,2,3]
  // seed 0 is the list used in the code example on the page.
  const requests=seed=>{if(!seed)return[3,9,2,7,4,1,8,5,6,2,10,3]
    const R=Kit.rng(seed);return Array.from({length:12},()=>2+Math.floor(R()**2*19))}

  const name=i=>String.fromCharCode(65+i),C=[1,2,3,6,7,9,10,4],colr=i=>`var(--c${C[i%C.length]})`
  let styled=false
  function style(){if(styled)return;styled=true
    document.head.insertAdjacentHTML('beforeend',`<style>.sv-q{display:flex;flex-wrap:wrap;gap:5px;align-items:center;min-height:30px;margin-bottom:10px;font-size:15px;color:var(--soft)}
.sv-q b{display:inline-grid;place-items:center;min-width:30px;height:28px;border-radius:6px;font-size:15px;color:var(--text);border:1.4px solid var(--c);background:color-mix(in srgb,var(--c) 34%,var(--panel))}
.sv-lane{display:grid;grid-template-columns:52px minmax(0,1fr);gap:8px;align-items:center;margin-bottom:6px;font-size:15px}
.sv-track{position:relative;height:40px;border-radius:6px;background:rgba(255,255,255,.04)}
.sv-track i{position:absolute;top:2px;bottom:2px;box-sizing:border-box;border-radius:5px;display:grid;place-items:center;font-style:normal;font-size:15px;font-weight:700;border:1.4px solid var(--c);background:color-mix(in srgb,var(--c) 40%,var(--panel))}
.sv-track i.sv-idle{border:1.4px dashed #5a648c;background:repeating-linear-gradient(135deg,transparent 0 5px,rgba(255,255,255,.13) 5px 8px)}
.sv-track u{position:absolute;top:-3px;bottom:-3px;border-left:2px solid var(--act)}
.sv-blocks{display:grid;grid-template-columns:repeat(12,minmax(0,1fr));gap:3px}
.sv-blocks i{height:34px;border-radius:4px;display:grid;place-items:center;font-style:normal;font-size:15px;font-weight:700;border:1.4px solid var(--line)}
.sv-blocks i.sv-used{border-color:var(--c);background:color-mix(in srgb,var(--c) 45%,var(--panel))}
.sv-blocks i.sv-held{border:1.4px dashed var(--c);background:repeating-linear-gradient(135deg,transparent 0 5px,color-mix(in srgb,var(--c) 30%,transparent) 5px 8px)}
.lesson .k-box p.sv-lab{font-size:16px;font-weight:650;margin:14px 0 8px}.lesson .k-box p.sv-lab:first-child{margin-top:0}</style>`)}

  // The slot chart at time t: who's waiting, what each slot is doing, and the empty space.
  function chart(lens,S,t,max){
    const pc=x=>(x/max*100).toFixed(2)+'%',waiting=S.runs.filter(r=>r.start>=t&&!(t===0&&r.start===0)),end=Math.min(t,S.total)
    const q=`<div class="sv-q">Waiting: ${waiting.length?waiting.map(r=>`<b style="--c:${colr(r.id)}">${name(r.id)}</b>`).join(''):'nobody'}</div>`
    const rows=Array.from({length:SLOTS},(_,s)=>{
      let at=0,h=''
      const idle=(a,b)=>b-a>0?`<i class="sv-idle" style="left:${pc(a)};width:${pc(b-a)}" title="idle"></i>`:''
      for(const r of S.runs.filter(r=>r.slot===s)){h+=idle(at,Math.min(r.start,end));if(r.start<end)h+=`<i style="--c:${colr(r.id)};left:${pc(r.start)};width:${pc(Math.min(r.end,end)-r.start)}">${name(r.id)}</i>`;at=r.end}
      h+=idle(at,end)
      return`<div class="sv-lane"><span>Slot ${s+1}</span><div class="sv-track">${h}${t<S.total?`<u style="left:${pc(end)}"></u>`:''}</div></div>`}).join('')
    return q+rows
  }
  const blocks=f=>{
    const cells=[]
    f.got.forEach((g,i)=>{for(let j=0;j<g.held;j++)cells.push(`<i class="${j<g.use?'sv-used':'sv-held'}" style="--c:${colr(i)}">${j?'':name(i)}</i>`)})
    while(cells.length<f.blocks)cells.push('<i></i>')
    return`<div class="sv-blocks" role="img" aria-label="${f.count} requests hold ${f.taken} of ${f.blocks} blocks and use ${f.used}">${cells.join('')}</div>`
  }

  const WATCH=[10,3,4,2,5,8,3,4],MODES=['one','static','continuous']
  const LAB=['One at a time','Static batching: a batch of 4 starts and ends together','Continuous batching: a free slot is filled at once']
  function watch(root){
    style()
    root.innerHTML='<div class="k-box"><p class="k-note"></p><div></div></div>'
    const note=root.querySelector('.k-note'),box=note.nextElementSibling,max=schedule(WATCH,'one').total
    let step=0,shown=1,cancel=()=>{}
    function draw(k){
      shown=k
      note.textContent=step<3?'Simulation. 8 requests, 4 slots, one token per step. Hatched means idle.':`Simulation. ${BLOCKS} blocks of memory, a reply may need up to ${MAX}. Each letter is one request.`
      if(step<3){
        const S=schedule(WATCH,MODES[step]),t=k*S.total
        box.innerHTML=`<p class="sv-lab">${LAB[step]}</p>${chart(WATCH,S,t,max)}<p class="k-sum ${k<1?'k-ghost':''}">All 8 done in ${S.total} steps. Slots were idle ${Math.round(S.idle/(S.total*SLOTS)*100)}% of the time.</p>`
      }else{
        const part=(mode,q,label)=>{const f=fit(USE,mode),n=Math.ceil(f.count*Kit.clamp(k*2.2-q)),got=f.got.slice(0,n)
          return`<p class="sv-lab">${label}: ${n} requests fit</p>`+blocks({...f,got,count:n})}
        box.innerHTML=part('max',0,'Reserve the longest possible reply')+part('pages',1,'Hand out small pages')+`<p class="k-sum ${k<1?'k-ghost':''}">Same ${BLOCKS} blocks of memory. Hatched is reserved but empty.</p>`
      }
    }
    const calm=()=>{if(Core.calm()){cancel();draw(1)}}
    addEventListener('motionchange',calm)
    const ro=new ResizeObserver(()=>draw(shown));ro.observe(root)
    return{
      show(s,animate){cancel();cancel=()=>{};step=s;if(animate)cancel=Core.tween(2800,e=>draw(1-Math.cbrt(1-e)));else draw(1)},
      destroy(){cancel();ro.disconnect();removeEventListener('motionchange',calm)}}
  }

  function tryIt(root){
    style()
    const u=Kit.ui(root)
    u.head('A. Fill four slots')
    u.div('k-note').textContent='Simulation: 12 made-up requests, all waiting at the start. Each letter is one request and its width is the number of tokens it needs.'
    let mode='static',seed=0,cancel=()=>{}
    u.choice('Scheduler',[['static','Static batching'],['continuous','Continuous batching']],mode,v=>{mode=v;paint()})
    const row=u.row()
    u.button('Run',()=>{cancel();const S=schedule(requests(seed),mode);if(Core.calm())return paint()
      cancel=Core.tween(3500,e=>{const k=1-Math.cbrt(1-e);paint(k*S.total)})},row,true)
    u.button('New requests',()=>{seed++;paint()},row)
    const pic=u.div(''),say=u.live()
    function paint(t){
      const lens=requests(seed),S=schedule(lens,mode),other=schedule(lens,mode==='static'?'continuous':'static'),running=t!==undefined&&t<S.total
      if(t===undefined)cancel()
      // Both schedulers share one time scale, so switching shows the difference.
      pic.innerHTML=chart(lens,S,running?t:S.total,Math.max(S.total,other.total))
      say.innerHTML=running?`<p>Step ${Math.floor(t)} of ${S.total}.</p>`
        :`<p>Total time <b>${S.total} steps</b>. Average wait to start <b>${S.wait.toFixed(1)} steps</b>. Idle slot time <b>${Math.round(S.idle/(S.total*SLOTS)*100)}%</b>.</p><p>${mode==='static'?'Short requests finish and their slots sit empty until the longest one in the batch is done.':'A waiting request takes each slot as soon as it frees up. What idle time is left is mostly at the end, when the queue is empty.'} ${mode==='static'?'Continuous':'Static'} batching takes ${other.total} steps for the same requests.</p>`
    }
    paint()
    u.head('B. Share out the KV cache')
    u.div('k-note').textContent=`Simulation: ${BLOCKS} blocks of memory. A reply may need up to ${MAX} blocks, but most need fewer. The KV cache holds what the model has worked out for each token so far.`
    const mem=u.div(''),msay=u.live()
    const paintMem=m=>{const f=fit(USE,m);mem.innerHTML=blocks(f)
      msay.innerHTML=`<p><b>${f.count} requests</b> run at once. They fill ${f.used} blocks, and ${f.taken-f.used} are reserved but empty.</p><p>${m==='max'?'Each request gets room for the longest reply it might write, just in case.':'Each request gets a block only when it needs one.'}</p>`}
    u.choice('Memory rule',[['max','Reserve the maximum'],['pages','Pages']],'max',paintMem,mem.parentNode)
    u.box.append(mem,msay);paintMem('max')
    u.head('C. Measured on this laptop')
    u.div('k-note').textContent='Qwen3.5 0.8B (Q4) under llama.cpp, 120 tokens for each request. One run each on a busy laptop, so treat it as rough.'
    const plot=u.div('')
    Kit.drawChart(plot,{lines:[['total_tps',6,'Everyone together'],['each_tps',7,'Each person']].map(([key,c,t])=>({pts:CH10.parallel.map(p=>[p.n,p[key]]),c,t})),alt:'Total and per person speed against requests at once'},{x:'Requests at once',y:'Tokens a second',xmax:16,ymax:500,h:240})
    u.div('').innerHTML=Kit.table(['At once','Total tokens a second','Each person','All done after'],CH10.parallel.map(p=>[p.n,Math.round(p.total_tps),Math.round(p.each_tps),p.wall.toFixed(1)+' s']))
  }
  Kit.add('serving',4,watch,tryIt);SCENES.serving.math={schedule,fit,requests,USE}
})()
