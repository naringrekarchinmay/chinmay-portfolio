// Scaling copies with traffic: a simulated day. The traffic curve, the speeds and the price are all made up.
(()=>{
  const DAY=86400,DT=5,SLOTS=4,SERVE=20,PRICE=2 // seconds, seconds, requests at once per copy, seconds per request, per copy-hour
  // Requests a second at each hour: a quiet night, a busy noon and afternoon.
  const rate=h=>.002+.6*Math.exp(-(((h-11.5)/2)**2))+.45*Math.exp(-(((h-15.5)/1.8)**2))
  let arrivals=null
  function requests(){
    if(arrivals)return arrivals
    const R=Kit.rng(5),a=[]
    for(let t=0;t<DAY;t+=DT){let p=Math.exp(-rate(t/3600)*DT),k=0,q=R();let sum=p;while(q>sum&&k<50){k++;p*=rate(t/3600)*DT/k;sum+=p}for(let i=0;i<k;i++)a.push(t)}
    return arrivals=a
  }
  // o: {min,max copies, cold: seconds to start one, trigger: requests waiting per copy, keep: seconds of spare room before removing one}
  function simulate(o){
    const A=requests(),max=Math.max(1,o.max),min=Math.min(o.min,max),waits=[],samples=[]
    let ready=min,starting=[],running=[],head=0,tail=0,spare=null,copySeconds=0,starts=0,worstNow=0,most=ready
    for(let t=0;t<DAY;t+=DT){
      const n=starting.length;starting=starting.filter(x=>x>t);ready+=n-starting.length
      running=running.filter(x=>x>t)
      while(tail<A.length&&A[tail]<=t)tail++
      while(head<tail&&running.length<ready*SLOTS){const w=t-A[head++];waits.push(w);worstNow=Math.max(worstNow,w);running.push(t+SERVE)}
      const queue=tail-head,copies=ready+starting.length
      // Scale up: check every 15 s. With no copy at all, any waiting request starts one.
      if(queue&&copies<max&&(copies===0||t%15===0&&queue>o.trigger*copies)){starting.push(t+o.cold);starts++}
      // Scale down: one copy at a time, after the others have had room for its work long enough.
      if(!queue&&!starting.length&&ready>min&&running.length<=(ready-1)*SLOTS){if(spare===null)spare=t;if(t-spare>=o.keep){ready--;spare=null}}else spare=null
      copySeconds+=(ready+starting.length)*DT;most=Math.max(most,ready)
      if((t+DT)%600===0){for(let i=head;i<tail;i++)worstNow=Math.max(worstNow,t-A[i]);samples.push({h:(t+DT)/3600,ready,worst:worstNow});worstNow=0}
    }
    for(let i=head;i<A.length;i++)waits.push(DAY-A[i])
    waits.sort((a,b)=>a-b)
    const cost=copySeconds/3600*PRICE,always=most*24*PRICE // always-on: the day's peak number of copies, all day
    return{n:waits.length,worst:waits[waits.length-1]||0,p95:waits[Math.max(0,Math.ceil(waits.length*.95)-1)]||0,waited:waits.filter(w=>w>0).length,cost,always,starts,samples,min,max,most,left:A.length-head}
  }
  const secs=s=>s<600?Math.round(s)+' s':(s/60).toFixed(1)+' min'
  const need=Array.from({length:97},(_,i)=>[i/4,rate(i/4)*SERVE/SLOTS])

  const watch=(()=>{
    const o={x:'Hour of the day',y:'Copies',xmin:0,xmax:24,ymax:4,xfmt:v=>Math.round(v),fmt:v=>+v.toFixed(2)}
    const auto=simulate({min:1,max:4,cold:120,trigger:4,keep:300}).samples.map(s=>[s.h,s.ready])
    const demand={pts:need,c:7,t:'Copies the traffic needs'}
    const chart=Kit.chart({note:'A simulation with a made-up traffic curve.',h:280,steps:[
      {...o,lines:[demand,{pts:[[0,1],[24,1]],c:2,t:'One card'}],marks:[{x:11.5,y:need[46][1],c:8,t:'Too few at noon'},{x:2,y:1,c:8,t:'Wasted'}],sum:'One card is wrong for most of the day.'},
      {...o,lines:[demand,{pts:auto,c:3,t:'Copies running'}],sum:'Copies go up as the queue grows, and come down when it eases.'}
    ]})
    const parts=[['Get a machine',0,60,2],['Download image',60,90,3],['Load weights',90,110,5],['Warm up',110,120,7]]
    const names=parts.map(([n,a,b])=>`${n}: ${b-a}\u00a0s`),bars=parts.map(([,a,b,c],l)=>({l,a,b,c}))
    const lanes=Kit.lanes({note:'Invented timings.',max:140,unit:'s',lanes:[...names,'First person'],steps:[
      {lanes:names,max:120,bars,sum:'120 seconds before the new copy can answer anyone.'},
      {bars:[...bars,{l:4,a:0,b:120,c:8,k:'wait',t:'waiting'},{l:4,a:120,b:140,c:6}],sum:'With no copy running, the first person waits through every part, then gets the answer.'}
    ]})
    return Kit.mix([[chart,0],[chart,1],[lanes,0],[lanes,1]])
  })()

  function tryIt(root){
    const u=Kit.ui(root,`A simulation. The traffic curve, the speeds and the price are made up. Each copy answers ${SLOTS} requests at once, ${SERVE} seconds each, and costs ${PRICE}.00 an hour.`)
    const o={min:0,max:4,cold:120,trigger:4,keep:300},grid=u.div('k-two'),left=u.div('',grid),right=u.div('',grid)
    const s=(to,k,label,min,max,step,fmt=String)=>u.slider(label,{min,max,step,value:o[k],fmt},v=>{o[k]=v;paint(label)},to)
    s(left,'min','Fewest copies',0,4,1);s(left,'max','Most copies',1,10,1);s(left,'cold','Cold start',5,300,5,v=>v+' s')
    s(right,'trigger','Scale-up trigger: requests waiting per copy',1,20,1);s(right,'keep','Wait before removing a copy',0,3600,60,v=>v/60+' min')
    const out=u.live(),plot=u.div(''),plot2=u.div('')
    let last=null,before=null,changed=''
    function paint(label){
      const r=simulate(o)
      if(label&&label!==changed){before=last;changed=label}
      last=r
      const saved=1-r.cost/r.always
      out.innerHTML=`<div class="k-two">${Kit.card('Worst wait',secs(r.worst),{c:8})}${Kit.card('p95 wait (95 in 100 waited this or less)',secs(r.p95),{c:7})}${Kit.card('Cost for the day',r.cost.toFixed(0),{c:3})}${Kit.card(`Always-on: the peak of ${r.most} ${r.most===1?'copy':'copies'}, all day`,r.always.toFixed(0),{c:2})}</div>`
        +`<p>${saved>.005?`That’s ${Math.round(saved*100)}% cheaper than always-on.`:'No cheaper than always-on.'} ${r.waited.toLocaleString('en-US')} of ${r.n.toLocaleString('en-US')} requests had to wait, and ${r.starts} copies were started.${o.min>r.max?` Fewest is above most, so it’s held at ${r.max}.`:''}${r.left?` ${r.left.toLocaleString('en-US')} were still waiting at midnight: too few copies.`:''}</p>`
        +(before?Kit.card(`What changing “${changed.toLowerCase()}” did`,`Worst wait ${secs(before.worst)} → ${secs(r.worst)}. p95 ${secs(before.p95)} → ${secs(r.p95)}. Cost ${before.cost.toFixed(0)} → ${r.cost.toFixed(0)}.`,{c:6}):'<p>Change one setting at a time, and this line shows what it did.</p>')
      Kit.drawChart(plot,{lines:[{pts:need,c:7,t:'Copies the traffic needs'},{pts:r.samples.map(x=>[x.h,x.ready]),c:3,t:'Copies running'}],alt:'Copies over the day'},{x:'Hour of the day',y:'Copies',xmin:0,xmax:24,ymax:Math.ceil(Math.max(4,r.max)/4)*4,xfmt:v=>Math.round(v),fmt:v=>+v.toFixed(2),h:250})
      const top=Math.max(60,Math.ceil(r.worst/60)*60)
      Kit.drawChart(plot2,{lines:[{pts:r.samples.map(x=>[x.h,x.worst]),c:8,t:'Longest wait in each 10 minutes'}],alt:'Longest wait over the day'},{x:'Hour of the day',y:'Seconds waited',xmin:0,xmax:24,ymax:top,xfmt:v=>Math.round(v),fmt:v=>Math.round(v),h:200})
    }
    paint();new ResizeObserver(()=>paint()).observe(plot.parentNode)
  }
  Kit.add('scaling',4,watch,tryIt);SCENES.scaling.math={rate,requests,simulate}
})()
