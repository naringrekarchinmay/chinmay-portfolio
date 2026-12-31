// Several agents: what splitting a job saves, what it costs, and what a handoff passes on.
(()=>{
  // The lead's split is recorded (data/ch7.js); the three titles are read out of its reply.
  const PARTS=[...CH7.orch.matchAll(/\*\*\d\.\s*([^*]+)\*\*/g)].map(m=>m[1].trim())
  const one=Kit.script({note:'Invented searches. One agent, one window.',steps:[{lines:[
    {who:'Job',t:'Help me buy a first e-bike.',c:10},
    {who:'Search 1',t:'Models and prices: pages of results',c:2},
    {who:'Search 2',t:'Loans, rebates, upkeep: more pages',c:7},
    {who:'Search 3',t:'Warranty, local rules, safety: more again',c:6}
  ],sum:'Everything piles into the same window.'}]})
  const spots=[{at:[1,235,23],m:[2,190,42]},{at:[38,235,23],m:[54,190,42]},{at:[75,235,21],m:[29,350,42]}]
  const nodes={lead:{at:[38,34,23],m:[29,24,42],t:'Lead agent',s:'',c:3}}
  ;PARTS.map(p=>p.split(' & ')[0]).forEach((t,i)=>nodes['w'+i]={...spots[i],t,s:'',c:[2,7,6][i]})
  nodes.desk={at:[8,120,27],m:[2,70,42],t:'Front desk agent',s:'',c:10}
  nodes.fix={at:[65,120,27],m:[54,250,42],t:'Repairs agent',s:'',c:2}
  const split=['lead','w0','w1','w2'],handoff=['desk','fix']
  const W=[0,1,2],together=(a,b,t,c)=>W.map(i=>({a:a||'w'+i,b:b||'w'+i,t:i===1?t:'',c:c??[2,7,6][i],from:.1,to:.7}))
  const team=Kit.flow({note:'The three-way split is recorded from Qwen3.5 9B; the workers are drawn. The bike shop is invented.',h:340,mh:450,nodes,links:[...W.map(i=>['lead','w'+i]),['desk','fix']],steps:[
    {hide:handoff,hot:['w0','w1','w2'],say:{lead:'splits the job',w0:['clean window',.75],w1:['clean window',.75],w2:['clean window',.75]},send:together('lead',null,'brief')},
    {hide:handoff,hot:['lead'],say:{lead:['overlap? gaps?',.75],w0:'done',w1:'done',w2:'done'},mark:{lead:['wait',.75]},send:together(null,'lead','result')},
    {hide:split,hot:['fix'],say:{desk:['steps out',.8],fix:['carries on with the customer',.8]},send:[{a:'desk',b:'fix',t:'whole chat',from:.1,to:.75}]}
  ]})
  const watch=Kit.mix([[one,0],[team,0],[team,1],[team,2]])

  const WORK=60,TOKENS=60000,BACK=2000
  // share: 0 to 1, the part of the work that can run side by side.
  function sim({workers,share,brief,join}){
    const time=WORK*(1-share)+WORK*share/workers+join
    return{time,tokens:TOKENS+workers*(brief+BACK),one:{time:WORK,tokens:TOKENS}}
  }
  const FACTS=[['The customer’s name','Sam'],['The bike model','Trailhopper'],['A squeal from the rear brake','squeal'],['Needed by Friday','Friday']]
  const PASS={
    'summary only':'Customer’s Trailhopper has a squeal from the rear brake.',
    'full chat':'Customer: Hi, I’m Sam.\nDesk: Hello Sam. How can I help?\nCustomer: My Trailhopper has a squeal from the rear brake.\nDesk: Sorry to hear that. When do you need it back?\nCustomer: By Friday, please. I ride it to work.\nDesk: I’ll pass you to repairs.',
    'structured note':'name: Sam\nbike: Trailhopper\nproblem: squeal, rear brake\nneeded by: Friday'
  }
  const has=kind=>FACTS.map(([fact,key])=>({fact,has:PASS[kind].includes(key)}))

  function tryIt(root){
    const u=Kit.ui(root,'Simulation with made-up numbers. One agent needs 60 minutes and 60,000 tokens. Each worker’s result costs 2,000 more tokens to write and read.')
    const o={workers:3,share:.8,brief:1000,join:5}
    u.slider('Workers',{min:1,max:8,value:o.workers},v=>{o.workers=v;paint()})
    u.slider('Share of the work that can be split',{min:0,max:100,step:5,value:o.share*100,fmt:v=>v+'%'},v=>{o.share=v/100;paint()})
    u.slider('Tokens to brief each worker',{min:200,max:5000,step:200,value:o.brief,fmt:v=>v.toLocaleString('en-US')},v=>{o.brief=v;paint()})
    u.slider('Minutes to join results',{min:0,max:20,value:o.join},v=>{o.join=v;paint()})
    const out=u.live(),plot=u.div('')
    const min=v=>+v.toFixed(1)+' min',tok=v=>v.toLocaleString('en-US')
    function paint(){
      const r=sim(o),saved=r.one.time-r.time
      out.innerHTML=`<div class="k-two"><div><h3 class="k-h">Time</h3>${Kit.bar('One agent',r.one.time,80,min(r.one.time),10)}${Kit.bar('Team',r.time,80,min(r.time),saved>0?6:8)}</div>`
        +`<div><h3 class="k-h">Tokens</h3>${Kit.bar('One agent',r.one.tokens,116000,tok(r.one.tokens),10)}${Kit.bar('Team',r.tokens,116000,tok(r.tokens),7)}</div></div>`
        +`<p><strong>${saved>.05?`The team is ${min(saved)} sooner`:saved<-.05?`The team is ${min(-saved)} slower`:'The team takes the same time'}</strong> and uses ${tok(r.tokens-r.one.tokens)} more tokens. ${o.share===0?'Nothing can be split, so extra workers only add cost.':''}</p>`
      Kit.drawChart(plot,{lines:[{pts:Array.from({length:8},(_,i)=>[i+1,sim({...o,workers:i+1}).time]),c:6,t:'Team'},{pts:[[1,WORK],[8,WORK]],c:10,t:'One agent',dash:true}],
        marks:[{x:o.workers,y:r.time,c:6,t:min(r.time)}],alt:`Time against number of workers. With ${o.workers} workers the team takes ${min(r.time)}.`},{x:'Workers',y:'Minutes to finish',xmin:1,xmax:8,ymax:80,h:230,xfmt:v=>Number.isInteger(v)?v:''})
    }
    u.head('Handoff: what does the specialist get?')
    let kind='summary only'
    u.choice('Pass to the repairs agent',Object.keys(PASS).map(k=>[k,k]),kind,v=>{kind=v;pass()})
    const got=u.live()
    function pass(){
      const f=has(kind),n=f.filter(x=>x.has).length
      got.innerHTML=`<div class="k-two"><div>${Kit.card('What is passed on (invented)',PASS[kind],{c:10,mono:true})}</div><div>${f.map(x=>Kit.card('',x.fact,{c:x.has?6:8,mark:x.has?'ok':'bad'})).join('')}</div></div>`
        +`<p><strong>The specialist has ${n} of 4 facts</strong>, from ${PASS[kind].split(/\s+/).length} words. ${kind==='summary only'?'Short, but it dropped who is asking and when it’s due.':kind==='full chat'?'Nothing lost, but the specialist reads every line.':'Short and complete, as long as the note has a field for each thing that matters.'}</p>`
    }
    paint();pass();new ResizeObserver(paint).observe(out)
  }
  Kit.add('multi-agent',4,watch,tryIt);SCENES['multi-agent'].math={sim,has,PARTS}
})()
