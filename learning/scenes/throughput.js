// Fast for one, fast for many. The laptop numbers are real (data/ch9.js); the queue is a simulation.
(()=>{
  const SLOTS=8,HOLD=2,START=.4,CAP=SLOTS/HOLD
  // Nearest rank: the smallest value with at least p% of the values at or below it.
  const percentile=(a,p)=>{const s=[...a].sort((x,y)=>x-y);return s[Math.max(0,Math.ceil(p/100*s.length)-1)]}
  // Requests arrive at random, `load` a second, and hold one of 8 slots for about 2 s. The wait is until the first words.
  const memo=new Map
  function simulate(load,n=6000){
    const key=load+':'+n;if(memo.has(key))return memo.get(key)
    const R=Kit.rng(12),free=Array(SLOTS).fill(0),waits=[],exp=mean=>-mean*Math.log(1-R())
    let t=0
    for(let i=0;i<n;i++){t+=exp(1/load);const s=free.indexOf(Math.min(...free)),go=Math.max(t,free[s]);free[s]=go+exp(HOLD);waits.push(go-t+START)}
    const out={p50:percentile(waits,50),p95:percentile(waits,95),mean:waits.reduce((a,b)=>a+b,0)/n}
    memo.set(key,out);return out
  }
  const LOADS=Array.from({length:39},(_,i)=>(i+2)/10) // 0.2 to 4.0
  const most=target=>{let best=0;for(const l of LOADS){if(simulate(l).p95>target)break;best=l}return best}

  const P=()=>CH9.parallel,r=Math.round
  const secs=v=>v.toFixed(v<10?1:0)+' s'
  const curve=(target,extra=[])=>({
    lines:[{pts:LOADS.map(l=>[l,simulate(l).p95]),c:7,t:'95 in 100 wait less than this (p95)'},{pts:LOADS.map(l=>[l,simulate(l).p50]),c:1,t:'Half wait less than this (p50)'},{pts:[[0,target],[CAP,target]],c:8,t:'Target',dash:1}],
    marks:extra})

  const lanes=Kit.lanes({max:5,unit:'s',ticks:5,lanes:['1 request','2 at once','4 at once','8 at once','16 at once'],steps:[
    {max:6,lanes:['Ana','Ben','Cat'],bars:[{l:0,a:0,b:2,t:'100 tokens',c:1},{l:1,a:0,b:2,t:'waits',c:2,k:'wait'},{l:1,a:2,b:4,t:'100 tokens',c:2},{l:2,a:0,b:4,t:'waits',c:3,k:'wait'},{l:2,a:4,b:6,t:'100 tokens',c:3}],marks:[],sum:'Invented example. Latency: Cat waits 6 s. Throughput: 300 tokens in 6 s, so 50 a second.'},
    {lanes:['1 request'],bars:[{l:0,a:0,b:1.32,t:'1.32 s',c:6}],marks:[],sum:'Measured: done in 1.32 s, writing 107.8 tokens a second.'}
  ]})
  const chart=Kit.chart({steps:[
    {x:'Requests answered at once',y:'Tokens a second (measured, one run each)',xmax:16,ymax:500,
      lines:[{pts:[[1,90.8],[2,171.8],[4,241.4],[8,378],[16,437.6]],c:6,t:'Everyone together'},{pts:[[1,107.8],[2,90.9],[4,69.4],[8,51.8],[16,29.5]],c:7,t:'Each person'}],
      marks:[{x:16,y:437.6,t:'437.6 in total',c:6},{x:16,y:29.5,t:'29.5 each',c:7},{x:1,y:107.8,t:'107.8',c:7}],sum:'16 at once took 4.39 s: 4.8 times the work of 1, at about a quarter of the speed each.'}
  ]})
  // Step 4 gets its lines from the simulation when it's first shown.
  const last={x:'Requests arriving each second',y:'Simulation: seconds until the first words (8 made-up slots, top is 4 or more)',xmax:4,ymax:4}
  const queue=Kit.chart({steps:[last]})
  const mixed=Kit.mix([[lanes,0],[lanes,1],[chart,0],[queue,0]])
  function watch(root){
    const api=mixed(root)
    return{show(s,an){if(s===3){const best=most(1);Object.assign(last,curve(1,[{x:best,y:simulate(best).p95,t:`${best.toFixed(1)} a second`,c:6}]),{sum:`Target: 95 in 100 within 1 s. This server can take ${best.toFixed(1)} a second.`})}api.show(s,an)},destroy:api.destroy}
  }

  function tryIt(root){
    const u=Kit.ui(root)
    u.head('A. Measured on this laptop')
    u.div('k-note').textContent='Qwen3.5 0.8B (Q4) under llama.cpp, 120 tokens for each request. One run each on a busy laptop, so treat it as rough.'
    let n=1
    u.choice('n: requests answered at once',P().map(p=>[p.n,String(p.n)]),1,v=>{n=v;real()})
    const a=u.live(),pa=u.div('')
    function real(){
      const p=P().find(x=>x.n===n),one=P()[0]
      a.innerHTML=Kit.bar('Total tokens a second',p.total_tps,450,String(r(p.total_tps)),6)+Kit.bar('Tokens a second for each person',p.each_tps,450,String(r(p.each_tps)),7)
        +`<p>All done after <b>${p.wall.toFixed(1)} s</b>. ${n===1?'The total is below the person’s own speed because it also counts the time spent reading the prompt.':`That is <b>${(p.total_tps/one.total_tps).toFixed(1)} times</b> the work of 1 request, while each person writes at <b>${r(p.each_tps/one.each_tps*100)}%</b> of the speed.`}</p>`
      Kit.drawChart(pa,{lines:[{pts:P().map(x=>[x.n,x.total_tps]),c:6,t:'Everyone together'},{pts:P().map(x=>[x.n,x.each_tps]),c:7,t:'Each person'}],marks:[{x:n,y:p.total_tps,c:6},{x:n,y:p.each_tps,c:7}],alt:'Total and per person speed against requests at once'},{x:'Requests at once',y:'Tokens a second',xmax:16,ymax:500,h:240})
    }
    real()
    u.head('B. Find the most load that meets a target')
    u.div('k-note').textContent=`Simulation: a made-up server with ${SLOTS} slots, each request holding one for about ${HOLD} s, so it can finish about ${CAP} a second. Requests arrive at random times.`
    let load=2,target=1
    u.slider('Requests per second',{min:.2,max:4,step:.1,value:load,fmt:v=>v.toFixed(1)},v=>{load=v;sim()})
    u.slider('Target: 95 in 100 first words within',{min:.5,max:4,step:.5,value:target,fmt:v=>v+' s'},v=>{target=v;sim()})
    const b=u.live(),pb=u.div('')
    function sim(){
      const s=simulate(load),best=most(target),met=s.p95<=target
      b.innerHTML=`<div class="k-say" data-mark="${met?'ok':'bad'}" style="--c:var(--c${met?6:8})"><b>${met?'Target met':'Target missed'}</b><span>p50 ${secs(s.p50)}, p95 ${secs(s.p95)}, average ${secs(s.mean)}. The server is about ${r(load/CAP*100)}% busy.</span><em>${met?'✓':'✕'}</em></div>`
        +`<p>${best?`Most load that meets the target: <b>${best.toFixed(1)} a second</b>, about ${r(best/CAP*100)}% of what the server can finish.`:'No load meets this target.'}${load>=CAP?' At this load requests arrive as fast as they can be finished, or faster, so the line keeps growing for as long as it lasts.':''}</p>`
      Kit.drawChart(pb,{...curve(target,[{x:load,y:s.p50,c:1},{x:load,y:s.p95,c:7}]),alt:'Wait against load'},{x:'Requests a second',y:'Seconds until the first words (top of chart: 6 or more)',xmax:CAP,ymax:6,h:260})
    }
    sim()
  }
  Kit.add('throughput',4,watch,tryIt);SCENES.throughput.math={percentile,simulate,most,CAP}
})()
