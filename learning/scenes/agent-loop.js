// The agent loop: model, tool, result, round again until a plain answer. Runs are recorded in data/ch7.js.
(()=>{
  const watch=Kit.flow({note:'Recorded with Qwen3.5 9B. Priya and her calendar are invented.',h:330,mh:390,
    nodes:{
      goal:{at:[1,30,21],m:[2,30,42],t:'Goal',s:'30 min with Priya, Thursday afternoon',c:10,k:'person'},
      model:{at:[39,30,22],m:[54,30,42],t:'Model',s:'',c:2},
      tool:{at:[76,30,21],m:[54,225,42],t:'Your code',s:'runs the tools',c:3},
      hist:{at:[55,215,24],m:[2,225,42],t:'History',s:'',c:6,k:'doc'}},
    links:[['goal','model'],['model','tool'],['tool','hist'],['hist','model']],
    steps:[
      {hot:['model'],dim:['tool'],say:{hist:'the goal: 588 tokens in',model:['needs to know when Priya is free',.6]},send:[{a:'goal',b:'model',t:'the goal',from:.05,to:.5}]},
      {hot:['tool'],say:{model:'round 1: asks for a tool',tool:['reads Priya, 14 Jan',.45],hist:['+ busy times',.95]},send:[{a:'model',b:'tool',t:'list_events',from:.05,to:.45},{a:'tool',b:'hist',t:'busy times',from:.55,to:.95}]},
      {ms:3000,hot:['model','hist'],say:{model:['round 2: picks 15:00 to 15:30',.3],tool:['books it',.65],hist:['busy 09:30 to 11:00, 14:00 to 15:00. + booked',.95]},send:[{a:'hist',b:'model',t:'732 tokens',from:0,to:.3},{a:'model',b:'tool',t:'create_event',from:.35,to:.65},{a:'tool',b:'hist',t:'booked',from:.7,to:.95}]},
      {hot:['goal','model'],dim:['tool'],say:{hist:'the whole story: 909 tokens in',model:['round 3: answers, asks for no tool. Loop stops.',.45],goal:['booked 15:00 to 15:30',.9]},mark:{goal:['ok',.9]},send:[{a:'hist',b:'model',t:'909 tokens',from:0,to:.4},{a:'model',b:'goal',t:'answer',c:2,from:.5,to:.9}]}
    ]})

  // Simulation: an agent that repeats the same failing call. Each round adds about 100 tokens to the history.
  function stubborn(limit,stopTwice){
    const model=stopTwice?Math.min(limit,2):limit,tools=stopTwice?1:limit
    let tokens=0;for(let i=0;i<model;i++)tokens+=588+100*i
    return{model,tools,tokens,wasted:tokens-588,why:stopTwice&&limit>=2?'repeat':'limit'}
  }
  const call=c=>`${c.name}(${JSON.stringify(c.args)})`

  function tryIt(root){
    const D=CH7,names=['Priya, Thursday','Tom, Friday','Free at 13:30?','Priya, Friday','Tom’s email','Me and Tom, late']
    const u=Kit.ui(root,'Recorded replies from Qwen3.5 9B. Calendars, people and events are made up.')
    let pick=0,i=0,limit=8,same=false
    const runs=u.choice('Recorded run',names.map((n,k)=>[k,n]),0,v=>{pick=v;i=0;paint()})
    u.button('The calendar is down',()=>{pick=-1;i=0;runs.set(-1);paint()})
    const row=u.row(),back=u.button('Back',()=>{i--;paint()},row),next=u.button('Next',()=>{i++;paint()},row,true)
    const out=u.live()
    function paint(){
      const r=pick<0?D.broken:D.runs[pick],s=r.steps[i],last=i===r.steps.length-1
      back.disabled=!i;next.disabled=last
      let h=Kit.card(pick<0?'The same job, but the calendar always times out':'The job',r.task,{c:10})
      h+=`<ol class="al-dots">${r.steps.map((x,k)=>`<li class="${k<i?'al-past':k===i?'al-now':''}">${x.calls.length?x.calls[0].name:'answer'}</li>`).join('')}</ol>`
      h+=`<h3 class="k-h">Call ${i+1} of ${r.steps.length} to the model</h3>`
      if(s.calls.length){
        if(s.text)h+=Kit.card('Thought',s.text,{c:2})
        h+=s.calls.map(c=>Kit.card('Tool call',call(c),{c:3,mono:true})+Kit.card('Result',JSON.stringify(c.result),{c:c.result.error?8:6,mono:true,mark:c.result.error?'bad':'ok'})).join('')
      }else h+=Kit.card('Final answer: no tool asked, so the loop stops',s.text,{c:2})
      const top=Math.max(...r.steps.map(x=>x.in),1000)
      h+=`<h3 class="k-h">Tokens sent in: the whole history, every time</h3>`+r.steps.slice(0,i+1).map((x,k)=>Kit.bar(`Call ${k+1}`,x.in,top,x.in.toLocaleString('en-US'),7)).join('')
      if(last){
        h+=`<p>${r.steps.reduce((a,x)=>a+x.in,0).toLocaleString('en-US')} tokens sent in altogether.</p>`
        h+=pick<0?Kit.card('What happened','It tried the calendar once, then apologised and asked the user to try later or pick another date. It did not keep calling.',{c:7})
          :Kit.card('Our verdict',D.verdict[pick][1],{c:D.verdict[pick][0]==='ok'?6:8,mark:D.verdict[pick][0]})
      }
      out.innerHTML=h
    }
    u.head('Simulation: a stubborn agent')
    u.div('k-note').textContent='Made up. The calendar stays down and this agent asks for the same call again and again. Each round is counted as 100 tokens longer than the last.'
    u.slider('Step limit',{min:1,max:12,value:limit},v=>{limit=v;sim()})
    u.toggle('Stop on the same call twice',false,v=>{same=v;sim()})
    const o=u.live()
    function sim(){
      const r=stubborn(limit,same),n=(k,w)=>`${k} ${w}${k===1?'':'s'}`
      o.innerHTML=`<div class="al-calls" role="img" aria-label="${n(r.tools,'failing tool call')}">${Array.from({length:12},(_,k)=>`<i class="${k<r.tools?'al-bad':k<limit?'':'al-off'}">${k<r.tools?'✕':''}</i>`).join('')}</div>`
        +`<p><strong>${n(r.model,'model call')}, ${n(r.tools,'failing tool call')}, ${r.tokens.toLocaleString('en-US')} tokens in.</strong> ${r.wasted.toLocaleString('en-US')} of them came after the first try and bought nothing.</p>`
        +`<p>${r.why==='repeat'?'The model asked for the same call a second time, so the loop stopped without running it.':`Only the step limit of ${limit} stopped it.`}</p>`
    }
    paint();sim()
  }
  Kit.add('agent-loop',4,watch,tryIt);SCENES['agent-loop'].math={stubborn}
  document.head?.insertAdjacentHTML('beforeend',`<style>
.lesson .k-ui .k-live>h3{margin-top:18px}
.lesson .al-dots{list-style:none;padding:0;margin:14px 0 0;display:flex;flex-wrap:wrap;gap:8px;counter-reset:al}
.lesson .al-dots li{margin:0;padding:5px 11px;border:1.4px dashed var(--line);border-radius:20px;font-size:15px;color:var(--soft)}
.lesson .al-dots li+li:before{content:"→ "}
.lesson .al-dots li.al-past{border-style:solid;color:inherit}
.lesson .al-dots li.al-now{border-style:solid;border-color:var(--act);background:rgba(255,196,107,.16);color:inherit;font-weight:650}
.al-calls{display:grid;grid-template-columns:repeat(12,minmax(0,1fr));gap:5px}
.al-calls i{height:34px;border-radius:6px;border:1.4px solid var(--line);display:grid;place-items:center;font-style:normal;font-weight:800}
.al-calls i.al-bad{border-color:var(--c8);background:color-mix(in srgb,var(--c8) 30%,transparent)}
.al-calls i.al-off{opacity:.35;border-style:dashed}
</style>`)
})()
