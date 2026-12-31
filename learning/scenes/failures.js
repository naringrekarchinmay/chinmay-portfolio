// When things fail: timeouts, retries with backoff and jitter, idempotency keys.
(()=>{
  const bar=(l,a,b,k='work',t='',c=3)=>({l,a,b,k,t,c})
  const same=[0,1,2].flatMap(l=>[0,3,6,9].map(t=>bar(l,t,t+.8,'bad')))
  const spread=[[0,2.2,5.4,10],[0,1.4,3.2,8],[0,2.9,6.6,8.9]].flatMap((ts,i)=>ts.map((t,j)=>bar(i+3,t,t+.8,j===3?'work':'bad','',6)))
  const watch=Kit.lanes({note:'Invented example. Each block is one call; red dashed blocks failed.',max:12,unit:'s',ticks:4,lanes:[],steps:[
    {lanes:['Call 1','Call 2','Call 3'],bars:[bar(0,0,12,'bad','no reply',8),bar(1,1,12,'wait','waiting',7),bar(2,2,12,'wait','waiting',7)],sum:'No timeout: one hung call, and everything behind it waits.'},
    {lanes:['Call 1','Call 2','Call 3'],bars:[bar(0,0,3,'bad','hung'),bar(0,3,4,'wait','',7),bar(0,4,5.5,'work','ok',6),bar(1,5.5,7,'work','ok',6),bar(2,7,8.5,'work','ok',6)],marks:[{x:3,l:0,t:'timeout: give up, pause, try again',c:7}],sum:'Giving up early lets the rest get on.'},
    {lanes:['A, same pause','B, same pause','C, same pause','A, jitter','B, jitter','C, jitter'],bars:[...same,...spread],sum:'Same pause: waves. Growing random pauses: spread out.'},
    {lanes:['Your app','Payments'],bars:[bar(0,0,2,'work','pay',3),bar(0,2,5,'wait','',7),bar(0,5,7,'work','pay',3),bar(0,9.5,12,'work','ok',6),bar(1,2,4.5,'work','charge',6),bar(1,7,9.5,'work','found',2)],marks:[{x:4.5,l:1,t:'reply lost',c:8},{x:5,l:0,t:'retry with the same key',c:7}],sum:'Same key, same result: charged once.'}
  ]})

  // 200 clients, a service that is down for 5 s and then serves 40 a second (20 per half second).
  const N=200,DOWN=5,PER=20,SLOT=.5,CAP=16
  function storm({mode,attempts},seed=3){
    const r=Kit.rng(seed),load=[],used=[];let ok=0
    let todo=Array.from({length:N},()=>({t:0,n:0,k:r()}))
    while(todo.length){
      let i=0;todo.forEach((c,j)=>{if(c.t<todo[i].t||c.t===todo[i].t&&c.k<todo[i].k)i=j})
      const c=todo[i],s=Math.floor(c.t/SLOT);load[s]=(load[s]||0)+1;c.n++
      if(c.t>=DOWN&&(used[s]||0)<PER){used[s]=(used[s]||0)+1;ok++;todo.splice(i,1);continue}
      if(c.n>=attempts){todo.splice(i,1);continue}
      const pause=Math.min(CAP,2**(c.n-1))
      c.t+=mode==='now'?1:mode==='back'?pause:r()*pause;c.k=r()
    }
    const loads=Array.from(load,v=>v||0)
    return{ok,fail:N-ok,load:loads,peak:Math.max(...loads.slice(1),0),total:loads.reduce((a,b)=>a+b,0)}
  }
  // The reply to the first payment is lost, so the app sends it again.
  function pay(key){
    const seen=new Set;let charges=0;const log=[]
    for(const go of[1,2]){
      if(key&&seen.has('pay-81'))log.push(`Send ${go}: key already seen, so the first result is returned`)
      else{charges++;seen.add('pay-81');log.push(`Send ${go}: card charged`)}
      log.push(go===1?'The reply is lost. The app cannot tell whether it worked, so it retries.':'The reply arrives.')
    }
    return{charges,log}
  }

  function tryIt(root){
    const u=Kit.ui(root,'Simulation: 200 clients call a service at once. It is down for the first 5 seconds, then it can serve 40 a second.')
    const o={mode:'now',attempts:8}
    u.choice('After a failure',[['now','Retry now'],['back','Backoff'],['jit','Backoff with jitter']],o.mode,v=>{o.mode=v;paint()})
    u.slider('Attempts per client, the first one included',{min:1,max:10,value:o.attempts},v=>{o.attempts=v;paint()})
    let cancel=()=>{},shown=1
    u.button('Play',()=>{cancel();if(Core.calm()){shown=1;return paint()}cancel=Core.tween(4000,e=>{shown=e;paint()})},null,true)
    const top=u.live(),plot=u.div('')
    function paint(){
      const r=storm(o)
      top.innerHTML=Kit.bar('Clients that succeeded',r.ok,N,`${r.ok} of ${N} succeeded`,r.ok===N?6:r.ok>N/2?7:8)
        +`<p>Calls sent in total: ${r.total}. Biggest wave after the first: ${r.peak} in half a second (the service takes ${PER}).</p>`
        +`<p>${o.attempts===1?'With one attempt there are no retries, so everyone meets the outage and gives up.':o.mode==='now'?'Everyone tries again 1 s later, together. Calls during the outage use up attempts for nothing.':o.mode==='back'?'Pauses of 1, 2, 4, 8, then 16 s reach further, but everyone still arrives together, so each wave gets only 20 through.':'Each client waits a random part of 1, 2, 4, 8, then 16 s. The crowd spreads out, so more of the service’s room gets used.'}</p>`
      const end=Math.max(10,Math.ceil(r.load.length*SLOT/5)*5),pts=Array.from({length:end/SLOT+1},(_,i)=>[i*SLOT,r.load[i]||0])
      Kit.drawChart(plot,{lines:[{pts:pts.slice(0,Math.max(2,Math.ceil(pts.length*shown))),c:3,t:'Calls arriving'},{pts:[[0,0],[DOWN,0],[DOWN,PER],[end,PER]],c:6,dash:true,t:'What the service can take'}],alt:`Calls per half second. ${r.ok} of ${N} succeeded.`},{x:'Seconds',y:'Calls per half second',xmax:end,ymax:Math.max(320,...r.load),h:250})
    }
    paint();new ResizeObserver(paint).observe(plot.parentNode)
    u.head('A payment whose reply gets lost')
    let key=false
    u.toggle('Send an idempotency key (the same one on the retry)',key,v=>{key=v;out.innerHTML=''})
    u.button('Send payment (the first reply is lost)',()=>send(),null,true)
    const out=u.live()
    function send(){const r=pay(key);out.innerHTML=r.log.map(x=>`<p>${Kit.esc(x)}</p>`).join('')+Kit.card(r.charges===1?'1 charge':'2 charges',r.charges===1?'The customer paid once, although the call was sent twice.':'The customer paid twice for one order.',{c:r.charges===1?6:8,mark:r.charges===1?'ok':'bad'})}
  }
  Kit.add('failures',4,watch,tryIt);SCENES.failures.math={storm,pay}
})()
