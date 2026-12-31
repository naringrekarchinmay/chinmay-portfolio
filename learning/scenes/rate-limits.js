// Rate limits: a token bucket (the tokens are permits, not text tokens) and the provider's limit.
(()=>{
  const style=()=>{if(document.getElementById('rl-css'))return;const s=document.createElement('style');s.id='rl-css';s.textContent=`
.rl-stage{display:flex;flex-wrap:wrap;gap:24px 40px;justify-content:center;align-items:flex-end;min-height:270px}
.rl-side{text-align:center;width:168px;font-size:16px;line-height:1.35}
.rl-drip{height:42px;color:var(--c3);font-weight:650}
.rl-bucket{width:130px;height:200px;margin:4px auto 8px;display:flex;flex-direction:column-reverse;align-items:center;gap:6px;padding:10px 0;border:2px solid var(--c3);border-top:0;border-radius:6px 6px 34px 34px;background:linear-gradient(100deg,color-mix(in srgb,var(--c3) 26%,transparent),color-mix(in srgb,var(--c3) 7%,transparent) 45%,color-mix(in srgb,var(--c3) 18%,transparent))}
.rl-bucket i{width:30px;height:30px;border-radius:50%;background:var(--c7);border:1.4px solid #fff8;flex:none}
.rl-bucket .rl-gone{background:none;border:1.4px dashed #6b76a8}
.rl-reqs{list-style:none;margin:0;padding:0;width:240px;max-width:100%}
.lesson .rl-reqs li{margin:0 0 6px;padding:6px 12px;border-radius:8px;border:1.4px solid var(--c);background:color-mix(in srgb,var(--c) 14%,transparent);font-size:16px;display:flex;justify-content:space-between;gap:10px;line-height:1.4}
.rl-time{display:flex;align-items:flex-end;gap:2px;margin-top:8px;border-bottom:1.4px solid var(--line)}
.rl-time div{flex:1;min-width:0;display:flex;flex-direction:column-reverse;gap:2px}
.rl-time i{height:8px;border-radius:2px;background:var(--c6)}.rl-time .rl-no{background:none;border:1.4px solid var(--c8)}
.rl-axis{display:flex;justify-content:space-between;color:var(--soft);font-size:15px}`;document.head.append(s)}

  // Requests arriving at the bucket in steps 2 and 3: [when (0-1 of the step), permits left after, answer]
  const SCRIPT=[
    {from:5,events:[[.15,4,'200 accepted'],[.3,3,'200 accepted'],[.45,2,'200 accepted']],refill:[.75,3],sum:'Each request takes one permit. One comes back every second.'},
    {from:5,events:[[.08,4,'200 accepted'],[.18,3,'200 accepted'],[.28,2,'200 accepted'],[.38,1,'200 accepted'],[.48,0,'200 accepted'],[.65,0,'429, retry after 1 s']],sum:'An empty bucket means “come back later”, and says when.'}
  ]
  const bucket=root=>{
    style()
    root.innerHTML='<div class="k-box"><p class="k-note">A token bucket for one user. These tokens are permits, not text tokens.</p><div></div></div>'
    const box=root.querySelector('.k-box').lastElementChild
    let cancel=()=>{}
    const draw=(s,k)=>{
      const S=SCRIPT[s],done=S.events.filter(e=>k>=e[0]);let left=done.length?done[done.length-1][1]:S.from
      const back=S.refill&&k>=S.refill[0];if(back)left=S.refill[1]
      box.innerHTML=`<div class="rl-stage"><div class="rl-side"><div class="rl-drip">refill: 1 a second<br>${back?'▼ +1':''}</div><div class="rl-bucket" role="img" aria-label="${left} of 5 permits left">${[0,1,2,3,4].map(i=>`<i class="${i<left?'':'rl-gone'}"></i>`).join('')}</div><b>${left} of 5 permits</b></div>
<ul class="rl-reqs">${S.events.map((e,i)=>{const no=e[2][0]==='4';return`<li class="${k>=e[0]?'':'k-ghost'}" style="--c:var(--c${no?8:6})"><span>Request ${i+1}</span><b>${e[2].split(',')[0]==='429'?'429':'200'}</b></li>`}).join('')}</ul></div><p class="k-sum ${k>=1?'':'k-ghost'}">${S.sum}</p>${s===1?`<p class="k-sum ${k>=1?'':'k-ghost'}" style="margin-top:4px;color:var(--c8)">Request 6: 429 Too Many Requests, Retry-After: 1</p>`:''}`
    }
    return{show(s,animate){cancel();if(animate)cancel=Core.tween(2600,e=>draw(s,1-Math.cbrt(1-e)));else draw(s,1)},destroy(){cancel()}}
  }
  // Steps 1 and 4 share one flow drawing, each hiding the other's blocks.
  const LIM=['app','queue','llm'],HOG=['hog','ana','api','model']
  const flow=Kit.flow({note:'Invented example. Numbers are made up.',h:320,mh:430,
    nodes:{hog:{at:[1,30,23],m:[2,24,42],t:'One busy user',s:'100 requests',c:8,k:'person'},ana:{at:[1,200,23],m:[2,190,42],t:'Ana',s:'1 request',c:10,k:'person'},
      api:{at:[41,115,21],m:[54,100,42],t:'Your app',s:'no limit',c:3},model:{at:[77,115,21],m:[54,300,42],t:'Model',s:'a few at a time',c:2},
      app:{at:[1,100,21],m:[2,40,42],t:'Your app',s:'many users',c:3},queue:{at:[38,100,21],m:[54,40,42],t:'Your queue',s:'holds the rest',c:7,k:'db'},
      llm:{at:[75,100,23],m:[29,250,44],t:'Model provider',s:'limits requests and text tokens a minute',c:2}},
    links:[['hog','api'],['ana','api'],['api','model'],['app','queue'],['queue','llm']],steps:[
    {ms:3000,hide:LIM,say:{api:['101 in line',.55],ana:['still waiting',.8]},send:[{a:'hog',b:'api',t:'request',c:8,from:0,to:.2},{a:'hog',b:'api',t:'request',c:8,from:.1,to:.3},{a:'hog',b:'api',t:'×100',c:8,from:.2,to:.45},{a:'api',b:'model',t:'the 100',c:8,from:.45,to:.8},{a:'ana',b:'api',t:'mine?',c:10,from:.5,to:.8,rest:.6}]},
    {ms:3000,hide:HOG,say:{queue:['waits, then sends slower',.75]},mark:{llm:['bad',.55],queue:['wait',.75]},send:[{a:'app',b:'queue',t:'calls',c:3,from:0,to:.25},{a:'queue',b:'llm',t:'too many',c:7,from:.28,to:.5},{a:'llm',b:'queue',t:'429',c:8,from:.55,to:.75},{a:'queue',b:'llm',t:'later',c:6,from:.8,to:1}]}]})
  const watch=Kit.mix([[flow,0],[bucket,0],[bucket,1],[flow,1]])

  const SECS=20
  // Arrival times in seconds. They do not depend on the limit, so the sliders change only the outcome.
  function arrivals(kind){
    if(kind==='steady')return Array.from({length:SECS*2},(_,i)=>i/2)
    if(kind==='burst')return Array(20).fill(2)
    const r=Kit.rng(11),a=[]
    for(const at of[1,6,7,13,17]){const n=3+Math.floor(r()*8);for(let i=0;i<n;i++)a.push(at+r()*.6)}
    return a.sort((x,y)=>x-y)
  }
  function run(cap,refill,times){
    let have=cap,last=0
    const out=times.map(t=>{have=Math.min(cap,have+(t-last)*refill);last=t;const ok=have>=1-1e-9;if(ok)have-=1;return{t,ok,have,retry:ok?0:(1-have)/refill}})
    return{out,yes:out.filter(x=>x.ok).length,no:out.filter(x=>!x.ok).length}
  }
  const LIMIT=100000,perMinute=tokens=>Math.floor(LIMIT/tokens)
  const num=v=>v.toLocaleString('en-US')

  function tryIt(root){
    style()
    const u=Kit.ui(root,'Simulation of 20 seconds. The bucket holds permits (not text tokens) and starts full. Each request takes one.')
    const o={cap:5,refill:1,kind:'burst',tok:4000}
    u.choice('Traffic',[['steady','Steady, 2 a second'],['burst','Burst of 20'],['spiky','Spiky']],o.kind,v=>{o.kind=v;paint()})
    u.slider('Bucket capacity',{min:1,max:20,value:o.cap,fmt:v=>v+(v===1?' permit':' permits')},v=>{o.cap=v;paint()})
    u.slider('Refill',{min:.5,max:10,step:.5,value:o.refill,fmt:v=>v+' a second'},v=>{o.refill=v;paint()})
    const out=u.live()
    u.head('The provider’s limit')
    u.slider('Text tokens per request (made-up limit: 100,000 a minute)',{min:500,max:20000,step:500,value:o.tok,fmt:num},v=>{o.tok=v;paint()})
    const prov=u.live()
    function paint(){
      const r=run(o.cap,o.refill,arrivals(o.kind)),cols=Array.from({length:SECS},()=>[])
      r.out.forEach(x=>cols[Math.floor(x.t)].push(x.ok))
      const tall=Math.max(...cols.map(c=>c.length)),first=r.out.find(x=>!x.ok)
      out.innerHTML=`<p><span class="k-pill" style="--c:var(--c6)">filled: ${r.yes} accepted</span><span class="k-pill" style="--c:var(--c8)">hollow: ${r.no} refused with 429</span></p>
<div class="rl-time" style="height:${Math.max(4,tall)*10}px" role="img" aria-label="${r.yes} accepted, ${r.no} refused over ${SECS} seconds">${cols.map(c=>`<div>${c.map(ok=>`<i class="${ok?'':'rl-no'}"></i>`).join('')}</div>`).join('')}</div><div class="rl-axis"><span>0 s</span><span>10 s</span><span>20 s</span></div>
<p>${first?`The first refusal came at ${first.t.toFixed(1)} s, with “Retry-After: ${Math.ceil(first.retry-1e-9)}”. A bigger bucket absorbs bursts; a faster refill raises the steady rate.`:'Nothing was refused: this traffic fits inside the limit.'}</p>`
      const n=perMinute(o.tok),mine=o.refill*60
      prov.innerHTML=Kit.card(`At most ${num(n)} requests a minute fit under the provider’s limit`,mine>n?`Your bucket lets one user send ${num(mine)} a minute, so the provider will say 429 first. Queue the extra calls and slow down.`:`Your bucket allows one user ${num(mine)} a minute, which fits. Many users together can still pass the limit.`,{c:mine>n?8:6,mark:mine>n?'bad':'ok'})
    }
    paint()
  }
  Kit.add('rate-limits',4,watch,tryIt);SCENES['rate-limits'].math={arrivals,run,perMinute}
})()
