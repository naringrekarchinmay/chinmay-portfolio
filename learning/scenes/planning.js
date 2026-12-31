// Planning and self-checking: a plan with dependencies, and a check against something real. Sentences are recorded in data/ch7.js.
(()=>{
  const count=s=>s.trim()?s.trim().split(/\s+/).length:0
  // The same invented graph as the code example: step -> the steps it needs first.
  const NEEDS={venue:[],instructors:[],order:['instructors'],lesson:['instructors'],emails:['venue'],setup:['venue','order']}
  const NAMES={venue:'Venue and bikes',instructors:'Brief instructors',order:'Order parts',lesson:'Lesson plan',emails:'Send emails',setup:'Set up the room'}
  const waiting=(id,done)=>NEEDS[id].filter(n=>!done.includes(n))
  // Every step that depends on `gone`, directly or through another step.
  const replan=gone=>{const hit=new Set([gone]);for(const id in NEEDS)if(NEEDS[id].some(n=>hit.has(n)))hit.add(id);hit.delete(gone);return[...hit]}

  const n=(id,at,m,c)=>({at:[...at],m:[...m],t:NAMES[id],c})
  const graph=Kit.flow({note:'A bike repair class for 8 beginners. Steps and dependencies are made up.',h:370,mh:390,
    nodes:{venue:n('venue',[2,50,22],[2,150,42],6),instructors:n('instructors',[2,230,22],[54,150,42],3),emails:n('emails',[39,30,22],[2,30,42],6),
      order:n('order',[39,160,22],[54,280,42],3),lesson:n('lesson',[39,280,22],[54,30,42],3),setup:n('setup',[76,160,21],[2,280,42],7)},
    links:[['venue','emails'],['venue','setup'],['instructors','order'],['instructors','lesson'],['order','setup']],
    steps:[{ms:2600,hot:['venue','instructors'],say:{venue:'can start now',instructors:'can start now',emails:['after the venue',.45],order:['after the briefing',.45],lesson:['after the briefing',.45],setup:['after venue and parts',.95]},
      send:[{a:'venue',b:'emails',t:'then',from:0,to:.45},{a:'instructors',b:'order',t:'then',from:0,to:.45},{a:'instructors',b:'lesson',t:'then',from:0,to:.45},{a:'venue',b:'setup',t:'then',from:.5,to:.95},{a:'order',b:'setup',t:'then',from:.5,to:.95}]}]})

  const PLAN=['Secure the venue and reserve 8 bikes with tools, before the list of people is final.','Recruit and brief two instructors, before buying supplies.','Order repair kits and spare parts, at least 3 weeks ahead.','Write a lesson plan on tyre changes and brake adjustments, before printing handouts.','Email the 8 people the location and arrival details.','Set up the bike stations one hour before class.']
  const S1=['Our bike shop opens at nine in the morning for all customers today.',13],S2=['Our bike shop opens at nine every single morning for you.',11],S3=['Our bike shop opens at nine in the morning for all customers today.',13],S4=['Our bike shop opens its doors for customers at nine o\'clock today.',12]
  const text=Kit.script({note:'The model’s plan, shortened by us. Its first step is marked by us.',steps:[
    {lines:PLAN.map((t,i)=>({who:`Step ${i+1}`,t,c:i?5:7,mark:i?'':'wait'})),sum:'Nothing has happened yet, so changing the order is free.'}]})
  const self=Kit.script({note:'Recorded with Qwen3.5 9B. The task: a sentence of exactly 12 words. These are the sentences after “check your sentence”.',steps:[
    {lines:[S1,S2,S3,S4].map(([t,w],i)=>({who:`${w} words`,t,c:w===12?6:8,mark:w===12?'ok':'bad'})),sum:'Checked by itself: 3 of 4 still miss 12.'}]})
  const counted=Kit.script({note:'Recorded. Code counts the words after every try and tells the model the number.',steps:[
    {ms:2800,lines:[[16,13,11,12],[11,12],[14,13,12],[11,13,12]].map((c,i)=>({who:`Sentence ${i+1}`,t:c.join(' → ')+' words',c:6,mark:'ok',mono:true})),sum:'Given the real count, all 4 reach 12.'}]})
  const watch=Kit.mix([[graph,0],[text,0],[self,0],[counted,0]])

  const tries=(c,mode)=>mode==='first'?[c.first]:mode==='self'?[c.first,c.self]:c.tool
  const chips=s=>`<p class="pl-words">${s.trim().split(/\s+/).filter(Boolean).map((w,i)=>`<span class="${i>11?'pl-over':''}"><small>${i+1}</small>${Kit.esc(w)}</span>`).join('')}</p>`

  function tryIt(root){
    const u=Kit.ui(root,'Sentences recorded from Qwen3.5 9B. The task: a sentence of exactly 12 words.')
    let k=0,mode='tool',i=0
    u.choice('Which sentence',CH7.reflect.map((_,n)=>[n,`Sentence ${n+1}`]),0,v=>{k=v;i=0;paint()})
    u.choice('Mode',[['first','First try'],['self','Asked to check itself'],['tool','Told the count']],mode,v=>{mode=v;i=0;paint()})
    const row=u.row(),back=u.button('Back',()=>{i--;paint()},row),next=u.button('Next',()=>{i++;paint()},row,true)
    const out=u.live()
    function paint(){
      const t=tries(CH7.reflect[k],mode),[s,w]=t[i],got=count(s)
      back.disabled=!i;next.disabled=i===t.length-1
      const why=i===0?'First try, no check yet.':mode==='self'?'After “check your sentence”. No count was given.':'After code counted the last try and said the number.'
      out.innerHTML=`<p><strong>Try ${i+1} of ${t.length}.</strong> ${why}</p>`+chips(s)
        +Kit.card(`${got} words`,got===12?'On target.':`${Math.abs(got-12)} ${got>12?'too many':'short'}.`,{c:got===12?6:8,mark:got===12?'ok':'bad'})
        +`<p class="k-note">Counts so far: ${t.slice(0,i+1).map(x=>x[1]).join(', then ')}.${mode==='self'&&i===0?' Press Next to see what self-checking changed.':''}</p>`
    }
    paint()
    const mine=u.text('Type your own sentence','We fix flat tyres while you wait.',()=>own())
    const o=u.live()
    function own(){const c=count(mine.value);o.innerHTML=`<p><strong>${c} word${c===1?'':'s'}</strong>, counted by code in this page${c===12?'. Exactly 12.':'.'}</p>`+chips(mine.value)}
    own()

    u.head('The bike class board')
    u.div('k-note').textContent='Made-up steps. Tick the ones that are done.'
    const board=u.div('pl-board'),done=[];let cancel=false
    const cols=[['venue','instructors'],['emails','order','lesson'],['setup']],T={}
    cols.forEach(c=>{const col=u.div('pl-col',board);c.forEach(id=>{const card=u.div('pl-step',col)
      const t=u.toggle(NAMES[id],false,v=>{v?done.push(id):done.splice(done.indexOf(id),1);draw()},card);T[id]={t,card,s:u.div('pl-state',card)}})})
    const btn=u.button('Instructor cancels',()=>{cancel=!cancel
      if(cancel)['instructors',...replan('instructors')].forEach(id=>{const j=done.indexOf(id);if(j>=0)done.splice(j,1);T[id].t.set(false)})
      draw()})
    const sum=u.live()
    function draw(){
      const again=cancel?replan('instructors'):[]
      for(const id in T){
        const w=waiting(id,done),d=done.includes(id),off=cancel&&id==='instructors'
        const [cls,txt]=off?['bad','cancelled']:again.includes(id)?['bad','plan again']:d?(w.length?['bad','ticked too early: needs '+w.map(x=>NAMES[x].toLowerCase()).join(' and ')]:['done','done']):w.length?['','waits for '+w.map(x=>NAMES[x].toLowerCase()).join(' and ')]:cancel?['ready','still holds, ready']:['ready','ready now']
        T[id].card.className='pl-step pl-'+(cls||'wait');T[id].s.textContent=txt;T[id].t.el.firstElementChild.disabled=off||again.includes(id)
      }
      btn.textContent=cancel?'Instructor is back':'Instructor cancels'
      const ready=Object.keys(NEEDS).filter(id=>!done.includes(id)&&!waiting(id,done).length&&!(cancel&&(id==='instructors'||again.includes(id))))
      sum.innerHTML=`<p>${cancel?`<strong>Plan again: ${again.map(x=>NAMES[x].toLowerCase()).join(', ')}.</strong> They depend on the instructors, directly or through the order. The venue and emails still stand.`:ready.length?`<strong>Ready: ${ready.map(x=>NAMES[x].toLowerCase()).join(', ')}.</strong> These can run side by side.`:'<strong>Every step is done.</strong>'}</p>`
    }
    draw()
  }
  Kit.add('planning',4,watch,tryIt);SCENES.planning.math={count,waiting,replan,tries}
  document.head?.insertAdjacentHTML('beforeend',`<style>
.lesson .pl-words{display:flex;flex-wrap:wrap;gap:6px;margin-top:10px}
.pl-words span{display:inline-flex;flex-direction:column;align-items:center;padding:3px 8px;border:1.4px solid var(--line);border-radius:7px;font-size:16px;line-height:1.3}
.pl-words small{font-size:15px;color:var(--soft)}.pl-words span.pl-over{border-color:var(--c8);border-style:dashed}
.pl-board{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:12px;align-items:center}
.pl-col{display:grid;gap:10px}
.pl-step{border:1.4px solid var(--line);border-radius:9px;padding:4px 12px 10px}
.pl-step.pl-ready{border-color:var(--act);background:rgba(255,196,107,.14)}
.pl-step.pl-done{border-color:var(--c6);background:color-mix(in srgb,var(--c6) 20%,transparent)}
.pl-step.pl-bad{border-color:var(--c8);border-style:dashed;background:color-mix(in srgb,var(--c8) 12%,transparent)}
.pl-step .k-toggle{margin:0;font-weight:650}.pl-state{font-size:15px;line-height:1.3;color:var(--soft)}
@media(max-width:600px){.pl-board{grid-template-columns:minmax(0,1fr)}}
</style>`)
})()
