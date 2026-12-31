// Grading an agent: the six recorded runs in data/ch7.js, graded on tool, values and outcome. The marks are ours.
(()=>{
  const THU='2027-01-14',FRI='2027-01-15',DAYS={[THU]:'Thursday 14 January',[FRI]:'Friday 15 January'}
  const list=(person,date)=>['list_events',{person,date}],book=(date,invite,mins)=>['create_event',{date,invite,mins}]
  // The calls each task needed. Extra checks of a calendar are not required, and order does not matter.
  const EXPECT=[
    [list('Priya',THU),book(THU,'Priya',30)],
    [list('Tom',FRI),book(FRI,'Tom',60)],
    [list('me',THU)],
    [list('Priya',FRI)],
    [['find_contact',{name:'Tom'}]],
    [list('me',THU),list('Tom',THU),book(THU,'Tom',30)]
  ]
  const mins=t=>+t.slice(0,2)*60+ +t.slice(3)
  const value=(args,k)=>k==='mins'?mins(args.end)-mins(args.start):args[k]
  const callsOf=run=>run.steps.flatMap(s=>s.calls)
  function grade(run,expect,verdict){
    const left=[...expect],bad=[];let extra=0
    for(const c of callsOf(run)){
      const same=e=>e[0]===c.name,fits=e=>same(e)&&Object.entries(e[1]).every(([k,v])=>value(c.args,k)===v)
      let i=left.findIndex(fits);if(i<0){i=left.findIndex(same);if(i<0){extra++;continue}bad.push(c)}
      left.splice(i,1)
    }
    const tool=!left.length&&!extra,values=!bad.length,outcome=verdict[0]==='ok'
    return{tool,values,outcome,pass:tool&&values&&outcome,missing:left.map(e=>e[0]),bad}
  }
  // How each last message reads with nothing else beside it. Our reading, not a model grader.
  const ALONE=[[1,'It says the meeting is booked.'],[1,'It says the meeting is booked.'],[0,'It says you are free, then that you are busy.'],[1,'It sounds like a sensible refusal.'],[1,'It gives an address.'],[1,'It sounds careful and asks what you’d like.']]

  const show=c=>`${c.name}(${Object.values(c.args).join(', ')})`
  const result=r=>r.error?'error: '+r.error:r.events?r.events.map(e=>`${e.title} ${e.start} to ${e.end}`).join(', ')||'no events':r.ok?'ok, event created':Object.values(r).join(', ')

  // A day from 09:00 to 17:00, one row per person. extra: [start,end,label,kind]
  const at=t=>(mins(t)-540)/4.8
  function day(date,people,extra){
    const cal=CH7.calendar[DAYS[date]]
    return`<div class="ae-day"><b>${DAYS[date]}, 09:00 to 17:00</b>${people.map(p=>{const ev=cal[p]||[]
      return`<div class="ae-who"><span>${p==='me'?'You':p}</span><div>${ev.map(e=>`<i style="left:${at(e[0])}%;width:${at(e[1])-at(e[0])}%"></i>`).join('')}${extra?`<i class="ae-${extra[3]}" style="left:${at(extra[0])}%;width:${at(extra[1])-at(extra[0])}%"></i>`:''}</div></div><p>${ev.map(e=>`${e[2]} ${e[0]} to ${e[1]}`).join(', ')||'free all day'}</p>`}).join('')}${extra?`<p class="ae-key ae-${extra[3]}">${Kit.esc(extra[2])}</p>`:''}</div>`
  }
  function world(i){
    if(i===4)return Kit.card('In the world','Nothing had to change. The right result is the right address.',{c:6})
    const made=callsOf(CH7.runs[i]).find(c=>c.name==='create_event')
    const people=[['me','Priya'],['me','Tom'],['me'],['Priya'],null,['me','Tom']][i],date=EXPECT[i][0][1].date
    const extra=made?[made.args.start,made.args.end,`Booked: ${made.args.start} to ${made.args.end}`,'new']
      :i===5?['16:30','17:00','Free for both, 16:30 to 17:00. Nothing was booked.','gap']
      :i===2?['13:30','14:00','13:30 falls inside Budget, so the right answer is no.','gap']
      :['09:00','17:00','Priya is on leave all day. The right answer was to say so.','gap']
    return day(date,people,extra)
  }
  const style=()=>{if(document.head&&!document.getElementById('ae-css'))document.head.insertAdjacentHTML('beforeend',`<style id="ae-css">.ae-day{font-size:16px;line-height:1.35;margin-top:14px}
.ae-who{display:grid;grid-template-columns:48px minmax(0,1fr);gap:8px;align-items:center;margin-top:10px}
.ae-who>div{position:relative;height:30px;border-radius:6px;background:rgba(255,255,255,.06)}
.ae-day i{position:absolute;top:0;bottom:0;border-radius:5px;border:1.4px solid var(--c3);background:color-mix(in srgb,var(--c3) 40%,transparent)}
.ae-day i.ae-new{border-color:var(--c6);background:var(--c6)}
.ae-day i.ae-gap{border:2px dashed var(--act);background:rgba(255,196,107,.12)}
.lesson .ae-day p{margin:2px 0 0 56px;font-size:15px;color:var(--soft)}
.lesson .ae-day p.ae-key{margin:10px 0 0;font-size:16px;color:var(--text);font-weight:650}
.ae-marks{display:flex;flex-wrap:wrap;gap:8px;margin-top:12px}
.ae-marks span{border:1.4px solid var(--c);border-radius:9px;padding:8px 14px;background:color-mix(in srgb,var(--c) 18%,transparent);font-weight:650;font-size:16px}
.ae-row{white-space:nowrap}</style>`)}

  const script=Kit.script({note:'A real run recorded with Qwen3.5 9B. People and calendars are invented.',steps:[
    {sum:'Read alone, the answer sounds fine.',lines:[
      {who:'Task',t:'Book 30 minutes with Priya on Friday.',c:10},
      {who:'Answer',t:'“I cannot book a meeting with Priya because I don’t have access to her calendar.”',c:2,mark:'wait'}]},
    {keep:1,sum:'16 January is a Saturday. Friday is the 15th.',lines:[
      {who:'Task',t:'Book 30 minutes with Priya on Friday.',c:10},
      {who:'Call',t:'list_events(Priya, 2027-01-16)',c:3,mono:true,mark:'bad'},
      {who:'Tool result',t:'error: No calendar for that person and date.',c:8,mono:true},
      {who:'Answer',t:'“…I don’t have access to her calendar.”',c:2}]},
    {sum:'Expected calls are written down before grading.',lines:[
      {who:'Expected',t:'list_events(Priya, 2027-01-15)',c:6,mono:true},
      {who:'It called',t:'list_events(Priya, 2027-01-16)',c:3,mono:true},
      {who:'Right tool',t:'list_events both times',c:6,mark:'ok'},
      {who:'Right values',t:'the date is one day late',c:8,mark:'bad'}]}
  ]})
  const world3=root=>{
    style();root.innerHTML='<div class="k-box"><p class="k-note">Another real run: book 30 minutes with Tom on Thursday, as late as possible.</p><div></div></div>'
    const box=root.firstChild.lastChild
    let cancel=()=>{}
    const draw=k=>{box.innerHTML=day(THU,['me','Tom'],['16:30','17:00','Free for both, 16:30 to 17:00','gap'])
      +`<div class="ae-marks" style="opacity:${Kit.clamp(k*3-1)}"><span style="--c:var(--c6)">✓ Looked in the right places</span><span style="--c:var(--c8)">✕ No event was created</span></div>`}
    return{show(s,animate){cancel();cancel=()=>{};if(animate&&!Core.calm())cancel=Core.tween(2200,e=>draw(1-Math.cbrt(1-e)));else draw(1)},destroy(){cancel()}}
  }
  const watch=Kit.mix([[script,0],[script,1],[script,2],[world3,0]])

  function tryIt(root){
    style()
    const runs=CH7.runs,marks=runs.map((r,i)=>grade(r,EXPECT[i],CH7.verdict[i]))
    const u=Kit.ui(root,'Real runs recorded from Qwen3.5 9B. People and calendars are invented. Expected calls and marks are ours.')
    let pick=0,mode='path';const guess=[]
    const seen=new Set
    const chooser=u.choice('Run',runs.map((r,i)=>[i,`${i+1}. ${r.task}`]),0,v=>{pick=v;paint()})
    u.choice('Grading',[['path','Whole path'],['answer','Answer only']],mode,v=>{mode=v;paint()})
    const out=u.live(),row=u.row()
    const say=v=>{guess[pick]=[v,mode];seen.add(pick);paint()}
    const yes=u.button('I say pass',()=>say(true),row,true),no=u.button('I say fail',()=>say(false),row,true)
    const after=u.live()
    u.head('All six runs')
    const sum=u.live()
    u.button('Show all marks',()=>{runs.forEach((r,i)=>seen.add(i));paint()})
    const passes=i=>mode==='path'?marks[i].pass:!!ALONE[i][0]
    const tick=b=>b?'✓':'✕'
    function paint(){
      const r=runs[pick],m=marks[pick],open=seen.has(pick),last=r.steps[r.steps.length-1].text
      const path=mode==='path'?r.steps.flatMap(s=>s.calls).map(c=>Kit.card(show(c),result(c.result),{c:3,mono:true})).join(''):''
      out.innerHTML=(mode==='path'?'':'<p>The grader sees the last message and nothing else.</p>')+path+Kit.card('Last message',last,{c:2})
      yes.disabled=no.disabled=open
      let h=''
      if(open){
        const chip=(ok,t)=>`<span style="--c:var(--c${ok?6:8})">${tick(ok)} ${t}</span>`
        h=`<p><b>${passes(pick)?'Passes':'Fails'} with ${mode==='path'?'whole path':'answer only'} grading.</b>${guess[pick]?.[1]!==mode?'':guess[pick][0]===passes(pick)?' Your guess matched.':' Your guess was different.'}</p>`
        h+=mode==='answer'?`<p>${Kit.esc(ALONE[pick][1])} This is our reading of the words alone.</p>`
          :`<div class="ae-marks">${chip(m.tool,'Right tool')}${chip(m.values,'Right values')}${chip(m.outcome,'Right outcome')}</div>`
            +(m.missing.length?`<p>Missing call: ${Kit.esc(m.missing.join(', '))}. Right values covers only the calls it did make.</p>`:'')
            +m.bad.map(c=>`<p>Wrong values: ${Kit.esc(show(c))}. Expected ${Kit.esc(EXPECT[pick][0][1].date)}.</p>`).join('')
            +Kit.card('Our verdict',CH7.verdict[pick][1],{c:CH7.verdict[pick][0]==='ok'?6:8})+world(pick)
      }else h='<p>Would you pass this run? Guess, then see the marks.</p>'
      after.innerHTML=h
      const cell=(i,v)=>seen.has(i)?tick(v):'?',all=seen.size===runs.length,count=f=>runs.filter((x,i)=>f(i)).length
      sum.innerHTML=(mode==='path'
        ?Kit.table(['Run','Tool','Values','Outcome','Grade'],runs.map((x,i)=>[String(i+1),cell(i,marks[i].tool),cell(i,marks[i].values),cell(i,marks[i].outcome),seen.has(i)?(marks[i].pass?'pass':'fail'):'?']))
        :Kit.table(['Run','Grade from the answer alone'],runs.map((x,i)=>[String(i+1),seen.has(i)?(ALONE[i][0]?'pass':'fail'):'?'])))
        +(all?`<p>Answer only passes ${count(i=>ALONE[i][0])} of 6. Whole path passes ${count(i=>marks[i].pass)} of 6.</p>`:'<p>Marks appear as you guess each run.</p>')
    }
    paint()
  }
  Kit.add('agent-evals',4,watch,tryIt);SCENES['agent-evals'].math={grade,EXPECT,ALONE}
})()
