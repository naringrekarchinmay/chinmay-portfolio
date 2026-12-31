// Logs and metrics: a number over time shows that something is wrong, the log lines say why.
(()=>{
  if(document.head)document.head.insertAdjacentHTML('beforeend',`<style>.lm-stats{display:grid;grid-template-columns:repeat(auto-fit,minmax(120px,1fr));gap:10px}
.lm-stats div{border:1.4px solid var(--c);border-radius:9px;padding:8px 12px;background:color-mix(in srgb,var(--c) 14%,var(--panel));font-size:15px;line-height:1.3}
.lm-stats b{display:block;font-size:24px;font-variant-numeric:tabular-nums}
.lm-list{display:flex;flex-wrap:wrap;gap:8px}.lm-list [aria-pressed=true]{border-color:var(--act);background:rgba(255,196,107,.16)}
.lm-log{font-family:var(--mono);font-size:15px;white-space:pre-wrap;overflow-wrap:anywhere;border:1.4px solid var(--c3);background:rgba(255,255,255,.04);border-radius:9px;padding:10px 14px;margin:0}</style>`)

  const MODELS=['model-a','model-b','model-c'],COL={'model-a':3,'model-b':7,'model-c':10}
  const clock=sec=>{const t=13*3600+30*60+sec;return[t/3600,t/60%60,t%60].map(n=>String(Math.floor(n)).padStart(2,'0')).join(':')}
  // 60 made-up requests from 13:30 to 14:30. From 14:00 to 14:10 the calls to model-b are slow.
  function requests(){
    const r=Kit.rng(12)
    return Array.from({length:60},(_,i)=>{
      const at=Math.floor(i*60+r()*55),model=MODELS[i>=30&&i<40?(i%2?1:r()<.5?0:2):Math.floor(r()*3)],slow=model==='model-b'&&at>=1800&&at<2400
      const ms=Math.round(slow?8000+r()*7000:600+r()*r()*1800)
      return{time:clock(at),at,request_id:'req-'+(4096+Math.floor(r()*61000)).toString(16),model,input_tokens:Math.round(800+r()*3000),output_tokens:Math.round(150+r()*250),ms,status:ms>13000?'timeout':'ok'}
    })
  }
  // Nearest rank: the smallest value with at least p% of the values at or below it.
  const percentile=(values,p)=>{if(!values.length)return null;const s=[...values].sort((a,b)=>a-b);return s[Math.max(0,Math.ceil(p/100*s.length)-1)]}
  const average=v=>v.length?v.reduce((a,b)=>a+b,0)/v.length:null
  const TIMES={all:[0,3600],before:[0,1800],two:[1800,2400],after:[2400,3600]}
  const filter=(rows,{model='all',status='all',time='all'})=>rows.filter(x=>(model==='all'||x.model===model)&&(status==='all'||x.status===status)&&x.at>=TIMES[time][0]&&x.at<TIMES[time][1])
  const sec=ms=>ms===null?'none':(ms/1000).toFixed(1)+' s'
  const DATA=requests(),xfmt=m=>clock(m*60).slice(0,5)

  const worst=filter(DATA,{time:'two'}).reduce((a,b)=>b.ms>a.ms?b:a)
  const line=x=>JSON.stringify({time:x.time,request_id:x.request_id,model:x.model,input_tokens:x.input_tokens,output_tokens:x.output_tokens,ms:x.ms,status:x.status})
  const buckets=Array.from({length:12},(_,i)=>[i*5+2.5,percentile(DATA.filter(x=>Math.floor(x.at/300)===i).map(x=>x.ms),95)/1000])
  const talk=Kit.script({note:'Invented example.',steps:[
    {lines:[{who:'User',t:'“It was slow at two o’clock.”',c:10},{who:'You',t:'Which requests? How slow? Which model? Was it only you?',c:3},{who:'Records',t:'none',c:8,mark:'bad',late:true}],sum:'Without records, all you can do is guess.'},
    {lines:[{who:'Log line',t:'one event, with its details',c:3},...[['time',worst.time],['request_id',worst.request_id],['model',worst.model],['tokens',`${worst.input_tokens} in, ${worst.output_tokens} out`],['ms',String(worst.ms)]].map(([a,b])=>({who:a,t:b,c:2,mono:true}))],sum:'Written once for every request.'}]})
  const graph=Kit.chart({note:'Made-up requests. Each point: the p95 latency of 5 minutes.',x:'time of day',y:'seconds',xmin:0,xmax:60,ymax:16,xfmt,steps:[
    {lines:[{pts:buckets,c:7}],marks:[{x:32.5,y:buckets[6][1],t:'trouble',c:8}],sum:'A metric: one number, followed over time.'}]})
  const trace=Kit.script({note:'From the number to the cause.',steps:[
    {lines:[{who:'Metric',t:'p95 latency jumps just after 14:00',c:7},{who:'Search',t:'slowest requests from 14:00 to 14:10',c:3},{who:'Id',t:worst.request_id,c:2,mono:true},{who:'Log',t:line(worst),c:6,mono:true}],sum:`This log line names the model: ${worst.model}.`}]})
  const watch=Kit.mix([[talk,0],[talk,1],[graph,0],[trace,0]])

  function tryIt(root){
    const u=Kit.ui(root,'Simulation: 60 made-up requests to an app that summarises PDFs, 13:30 to 14:30. Someone says it was slow at two o’clock.')
    const f={model:'all',status:'all',time:'all'};let open=null
    const pick=(k,label,opts)=>u.choice(label,opts,'all',v=>{f[k]=v;paint()})
    pick('model','Model',[['all','All'],...MODELS.map(m=>[m,m])])
    pick('status','Status',[['all','All'],['ok','ok'],['timeout','timeout']])
    pick('time','Time',[['all','Whole hour'],['before','13:30 to 14:00'],['two','14:00 to 14:10'],['after','14:10 to 14:30']])
    const stats=u.live(),chart=u.div(),head=u.head('Slowest matching requests. Press one to read its log line.'),list=u.div('lm-list'),log=u.div()
    u.choice('Which model caused the slow spell?',MODELS.map(m=>[m,'It was '+m]),null,v=>{
      const n=filter(DATA,{time:'two',model:v}),p=percentile(n.map(x=>x.ms),50)
      answer.innerHTML=v==='model-b'?Kit.card('Yes, model-b',`From 14:00 to 14:10 its median was ${sec(p)}. The other models stayed normal.`,{c:6,mark:'ok'})
        :Kit.card('Not that one',`From 14:00 to 14:10 the median for ${v} was ${sec(p)}, which is normal. Set the time to 14:00 to 14:10 and compare the models.`,{c:7,mark:'bad'})
    })
    const answer=u.live()
    function paint(){
      const rows=filter(DATA,f),ms=rows.map(x=>x.ms)
      stats.innerHTML=`<p>${rows.length} requests match.</p><div class="lm-stats">${[['average',average(ms),1],['p50 (median)',percentile(ms,50),6],['p95',percentile(ms,95),7],['p99',percentile(ms,99),8]].map(([t,v,c])=>`<div style="--c:var(--c${c})">${t}<b>${sec(v)}</b></div>`).join('')}</div>
        <p class="k-note">p95 means 95 of every 100 requests were this fast or faster.${rows.length&&rows.length<100?' With fewer than 100 requests, p99 is just the slowest one.':''}</p>`
      Kit.drawChart(chart,{marks:rows.map(x=>({x:x.at/60,y:x.ms/1000,c:COL[x.model]})),alt:'Latency of each matching request over time'},{x:'time of day',y:'seconds per request',xmin:0,xmax:60,ymax:16,xfmt})
      chart.insertAdjacentHTML('beforeend',`<ul class="k-key">${MODELS.map(m=>`<li style="--c:var(--c${COL[m]})">${m}</li>`).join('')}</ul>`)
      const top=[...rows].sort((a,b)=>b.ms-a.ms).slice(0,6)
      head.hidden=!top.length;list.innerHTML='';log.innerHTML=''
      top.forEach(x=>{const b=u.button(`${x.time.slice(0,5)}, ${sec(x.ms)}, ${x.request_id}`,()=>{open=x.request_id;show()},list);b.dataset.id=x.request_id})
      function show(){
        const x=top.find(t=>t.request_id===open)
        list.querySelectorAll('button').forEach(b=>b.setAttribute('aria-pressed',b.dataset.id===open))
        log.innerHTML=x?`<pre class="lm-log">${Kit.esc(line(x))}</pre>`:''
      }
      show()
    }
    paint()
    addEventListener('resize',()=>{if(chart.isConnected)paint()})
  }
  Kit.add('logs-metrics',4,watch,tryIt);SCENES['logs-metrics'].math={requests,percentile,average,filter}
})()
