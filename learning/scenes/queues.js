// Slow work in the background: API answers at once, a worker does the job later.
(()=>{
  const nodes={
    web:{at:[1,30,21],m:[2,24,42],t:'Browser',s:'',c:10,k:'person'},
    api:{at:[38,30,21],m:[54,24,42],t:'Your API',s:'',c:3},
    queue:{at:[75,30,21],m:[54,215,42],t:'Queue',s:'jobs waiting',c:7,k:'db'},
    worker:{at:[75,230,21],m:[54,405,42],t:'Worker',s:'free',c:2},
    store:{at:[38,230,21],m:[2,215,42],t:'Results',s:'saved summaries',c:6,k:'db'}
  }
  const watch=Kit.flow({note:'An invented app. One summary takes about 40 seconds.',h:350,mh:500,nodes,links:[['web','api'],['api','queue'],['queue','worker'],['worker','store'],['api','store']],steps:[
    {hide:['queue','worker','store'],say:{api:['busy for 40 s',.3],web:['waiting… may give up',.6]},mark:{web:['wait',.6]},send:[{a:'web',b:'api',t:'summarise',from:0,to:.35}]},
    {hot:['api','queue'],say:{web:['has job 17',.9],queue:['job 17',.5]},mark:{web:['ok',.9]},send:[{a:'web',b:'api',t:'summarise',from:0,to:.25},{a:'api',b:'queue',t:'job 17',c:7,from:.3,to:.55},{a:'api',b:'web',t:'202, job 17',c:6,from:.6,to:.9}]},
    {hot:['worker'],say:{queue:['empty',.4],worker:['40 s on job 17',.4],store:['job 17 saved',.9]},mark:{store:['ok',.9]},send:[{a:'queue',b:'worker',t:'job 17',c:7,from:.05,to:.4},{a:'worker',b:'store',t:'summary',c:2,from:.55,to:.9}]},
    {ms:3000,say:{web:['shows the summary',.55],worker:['died on job 18',.65],queue:['job 18 is back',.95]},mark:{web:['ok',.55],worker:['bad',.65]},send:[{a:'web',b:'api',t:'17 done?',from:0,to:.2},{a:'store',b:'api',t:'yes',c:6,from:.22,to:.36},{a:'api',b:'web',t:'summary',c:6,from:.38,to:.55},{a:'worker',b:'queue',t:'job 18',c:8,from:.7,to:.95}]}
  ]})

  const MIN=30
  // Unit-rate random gaps, fixed by the seed. A higher rate squeezes the same pattern closer together.
  function sim({rate,secs,workers},seed=5){
    const r=Kit.rng(seed),jobs=[],end=MIN*60
    for(let t=0;;){t+=-Math.log(1-r())*60/rate;if(t>end)break;jobs.push({a:t})}
    const free=Array(workers).fill(0)
    for(const j of jobs){const i=free.indexOf(Math.min(...free));j.s=Math.max(j.a,free[i]);free[i]=j.s+secs}
    const len=[];for(let t=0;t<=end;t+=15)len.push([t/60,jobs.filter(j=>j.a<=t&&j.s>t).length])
    const waits=jobs.map(j=>j.s-j.a)
    return{n:jobs.length,len,avg:jobs.length?waits.reduce((a,b)=>a+b,0)/jobs.length:0,worst:Math.max(0,...waits),use:rate*secs/60/workers,left:len[len.length-1][1]}
  }
  const time=s=>s<60?Math.round(s)+' s':(s/60).toFixed(1)+' min'

  function tryIt(root){
    const u=Kit.ui(root,'Simulation of 30 minutes. Jobs arrive at random moments (same random pattern every run), and each takes the same time.')
    const o={rate:3,secs:20,workers:2}
    u.slider('Jobs arriving per minute',{min:1,max:30,value:o.rate},v=>{o.rate=v;paint()})
    u.slider('Seconds per job',{min:5,max:60,value:o.secs,fmt:v=>v+' s'},v=>{o.secs=v;paint()})
    u.slider('Workers',{min:1,max:10,value:o.workers},v=>{o.workers=v;paint()})
    const top=u.live(),plot=u.div('')
    function paint(){
      const r=sim(o),pct=Math.round(r.use*100),full=r.use>=1-1e-9,c=full?8:r.use>.8?7:6
      top.innerHTML=Kit.bar('Worker use (arrivals × time ÷ workers)',r.use,1,pct+'%',c)
        +`<div class="k-two">${Kit.card('Average wait to start',time(r.avg),{c})}${Kit.card('Worst wait',time(r.worst),{c})}</div>`
        +`<p>${full?`<strong>The workers can’t keep up.</strong> Jobs arrive at least as fast as they can be done, so the line keeps growing: ${r.left} were still waiting at minute 30. Add workers or make jobs shorter.`:r.use>.8?'Keeping up, but only just. A small burst leaves a line that takes a long time to clear.':'The workers keep up. Lines form in busy moments and clear again.'}</p>`
      const top2=Math.max(4,Math.ceil(Math.max(...r.len.map(p=>p[1]))/4)*4)
      Kit.drawChart(plot,{lines:[{pts:r.len,c}],alt:`Queue length over 30 minutes, ${r.left} waiting at the end`},{x:'Minute',y:'Jobs waiting in the queue',xmax:MIN,ymax:top2,h:240})
    }
    paint();new ResizeObserver(paint).observe(plot.parentNode)
  }
  Kit.add('queues',4,watch,tryIt);SCENES.queues.math={sim}
})()
