// Caching with Redis: miss, hit, stale, delete on change. The try panel is a seeded simulation.
(()=>{
  const nodes={
    doc:{at:[1,30,21],m:[2,215,42],t:'The PDF',s:'version 1',c:10,k:'doc'},
    app:{at:[38,30,21],m:[29,24,42],t:'Your app',s:'',c:3},
    cache:{at:[75,30,21],m:[56,215,42],t:'Redis cache',s:'empty',c:6,k:'db'},
    model:{at:[38,225,21],m:[29,405,42],t:'Model',s:'slow and costly',c:2}
  }
  const watch=Kit.flow({note:'An invented app that summarises PDFs. Times are made up.',h:340,mh:500,nodes,links:[['doc','app'],['app','cache'],['app','model']],steps:[
    {ms:3000,hide:[],say:{app:['miss: do the slow work',.3],cache:['summary of v1, keep 10 min',.95]},mark:{cache:['ok',.95]},send:[{a:'app',b:'cache',t:'got it?',from:0,to:.15},{a:'cache',b:'app',t:'no',c:8,from:.18,to:.3},{a:'app',b:'model',t:'summarise',from:.34,to:.55},{a:'model',b:'app',t:'900 ms later',c:2,from:.58,to:.76},{a:'app',b:'cache',t:'store it',from:.8,to:.95}]},
    {hot:['cache'],dim:['model'],say:{app:['hit: answered in 2 ms',.7],cache:'summary of v1'},mark:{app:['ok',.8]},send:[{a:'app',b:'cache',t:'got it?',from:0,to:.4},{a:'cache',b:'app',t:'summary of v1',c:6,from:.45,to:.85}]},
    {hot:['doc','cache'],dim:['model'],say:{doc:['now version 2',.2],cache:'summary of v1',app:['shows an old summary',.9]},mark:{app:['bad',.9]},send:[{a:'app',b:'cache',t:'got it?',from:.25,to:.55},{a:'cache',b:'app',t:'summary of v1',c:8,from:.6,to:.9}]},
    {hot:['app'],dim:['model'],say:{doc:'now version 2',cache:['deleted: next ask is a miss',.85],app:'deletes on change'},mark:{cache:['ok',.85]},send:[{a:'doc',b:'app',t:'I changed',c:10,from:.05,to:.4},{a:'app',b:'cache',t:'delete key',c:3,from:.45,to:.82}]}
  ]})

  // 60 minutes of requests for 20 documents, popular ones first (weight 1/rank), plus some edits. Fixed by the seed.
  const DOCS=20,HIT=2,MISS=900
  function traffic(seed=7){
    const r=Kit.rng(seed),w=Array.from({length:DOCS},(_,i)=>1/(i+1)),sum=w.reduce((a,b)=>a+b)
    const pick=()=>{let x=r()*sum,i=0;while(i<DOCS-1&&(x-=w[i])>0)i++;return i}
    const ev=Array.from({length:360},()=>({t:r()*60,d:pick()}))
    for(let i=0;i<24;i++)ev.push({t:r()*60,d:pick(),edit:true})
    return ev.sort((a,b)=>a.t-b.t)
  }
  // Least recently used cache with a time limit in minutes.
  function sim({ttl,size,del},ev=traffic()){
    const ver=Array(DOCS).fill(1),cache=new Map,log=[];let hit=0,miss=0,stale=0,edits=0
    for(const e of ev){
      if(e.edit){edits++;ver[e.d]++;if(del)cache.delete(e.d);continue}
      let c=cache.get(e.d)
      if(c&&e.t-c.at>=ttl){cache.delete(e.d);c=null}
      if(c){hit++;cache.delete(e.d);cache.set(e.d,c);const old=c.ver!==ver[e.d];if(old)stale++;log.push(old?'stale':'hit')}
      else{miss++;log.push('miss')
        if(ttl>0&&size>0){cache.set(e.d,{ver:ver[e.d],at:e.t});if(cache.size>size)cache.delete(cache.keys().next().value)}}
    }
    const n=hit+miss
    return{n,hit,miss,stale,edits,rate:n?hit/n:0,wait:n?(hit*HIT+miss*MISS)/n:0,log}
  }

  const style=()=>{if(document.getElementById('rd-css'))return;const s=document.createElement('style');s.id='rd-css';s.textContent=`
.rd-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(12px,1fr));gap:3px;margin-top:8px}
.rd-grid i{aspect-ratio:1;border-radius:2px;background:var(--c6)}.rd-grid .rd-miss{background:none;border:1.4px solid #6b76a8}.rd-grid .rd-stale{background:var(--c8);border-radius:50%}`;document.head.append(s)}

  function tryIt(root){
    style()
    const u=Kit.ui(root,'Simulation: 360 requests over 60 minutes for 20 PDFs, some far more popular than others, with 24 edits along the way. A hit takes 2 ms and a miss 900 ms (made-up times).')
    const o={ttl:10,size:8,del:true},ev=traffic()
    u.slider('Time limit for each key',{min:0,max:60,value:o.ttl,fmt:v=>v?v+' min':'0 min (keeps nothing)'},v=>{o.ttl=v;paint()})
    u.slider('Cache size',{min:0,max:20,value:o.size,fmt:v=>v+(v===1?' key':' keys')},v=>{o.size=v;paint()})
    u.toggle('Delete on change (drop the key when its PDF is edited)',o.del,v=>{o.del=v;paint()})
    const out=u.live()
    function paint(){
      const r=sim(o,ev)
      out.innerHTML=Kit.bar('Hit rate',r.rate,1,`${Math.round(r.rate*100)}% (${r.hit} of ${r.n})`,6)
        +Kit.bar('Average wait',r.wait,MISS,`${Math.round(r.wait)} ms (no cache: ${MISS} ms)`,3)
        +Kit.bar('Old summaries served',r.stale,60,`${r.stale} stale`,8)
        +`<p>${!r.hit?'Nothing is ever found in the cache, so every request waits for the model.':r.stale?`${r.stale} people got a summary of an older version. ${o.del?'':'Try “delete on change”, or a shorter time limit.'}`:o.del?'No stale answers: every edit removes the old key. The time limit is still there for edits you miss.':'No stale answers in this run. A short time limit protects you, at the cost of more misses.'}</p>`
        +`<p>Every request in order. <span class="k-pill" style="--c:var(--c6)">filled square: hit</span><span class="k-pill">hollow: miss</span><span class="k-pill" style="--c:var(--c8)">red circle: stale</span></p><div class="rd-grid" role="img" aria-label="${r.hit-r.stale} fresh hits, ${r.miss} misses, ${r.stale} stale">${r.log.map(k=>`<i class="rd-${k}"></i>`).join('')}</div>`
    }
    paint()
  }
  Kit.add('redis',4,watch,tryIt);SCENES.redis.math={traffic,sim,HIT,MISS}
})()
