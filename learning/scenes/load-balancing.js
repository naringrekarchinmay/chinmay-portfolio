// Load balancing: share requests among servers, and stop sending to a broken one.
(()=>{
  if(document.head)document.head.insertAdjacentHTML('beforeend',`<style>.lb-lanes .k-bar{min-width:3px;border-radius:3px}.lb-lanes .k-lane{grid-template-columns:96px minmax(0,1fr)}
@media(max-width:600px){.lb-lanes .k-lane{grid-template-columns:minmax(0,1fr)}}</style>`)

  const nodes={
    users:{at:[1,126,20],m:[2,20,42],t:'Users',s:'many requests',c:10,k:'person'},
    lb:{at:[38,126,21],m:[2,160,42],t:'Balancer',s:'',c:3},
    s1:{at:[75,26,21],m:[54,20,42],t:'Server 1',s:'',c:2},
    s2:{at:[75,126,21],m:[54,160,42],t:'Server 2',s:'',c:4},
    s3:{at:[75,226,21],m:[54,300,42],t:'Server 3',s:'',c:5}
  }
  const links=[['users','lb'],['lb','s1'],['lb','s2'],['lb','s3']]
  const base={note:'Made-up traffic.',h:310,mh:390,nodes}
  const watch=Kit.flow({...base,nodes:{...nodes,one:{...nodes.s2,t:'The only server'}},links:[['users','one'],...links],steps:[
    {hide:['lb','s1','s2','s3'],say:{one:['40 requests waiting',.7]},mark:{one:['bad',.8]},send:[0,1,2,3,4].map(i=>({a:'users',b:'one',t:'request',c:10,from:i*.12,to:i*.12+.4}))},
    {hide:['one'],hot:['lb'],say:{lb:'in turn: 1, 2, 3, 1'},mark:{s1:['ok',.5],s2:['ok',.7],s3:['ok',.9]},send:[{a:'users',b:'lb',t:'requests',c:10,from:0,to:.25},...['s1','s2','s3'].map((s,i)=>({a:'lb',b:s,t:'request '+(i+1),c:3,from:.25+i*.2,to:.5+i*.2}))]},
    {hide:['one'],hot:['lb','s2'],say:{lb:['fewest open: picks server 2',.3],s1:'3 open, long jobs',s2:'0 open',s3:'2 open'},mark:{s2:['ok',.85]},send:[{a:'users',b:'lb',t:'request',c:10,from:0,to:.3},{a:'lb',b:'s2',t:'request',c:3,from:.45,to:.8}]},
    {hide:['one'],hot:['s1','s3'],say:{lb:['health check: server 2 fails',.3],s2:'broken'},mark:{s2:['bad',.25],s1:['ok',.75],s3:['ok',.9]},cut:[['lb','s2']],send:[{a:'lb',b:'s2',t:'OK?',c:7,from:0,to:.3,fail:true},{a:'lb',b:'s1',t:'request',c:3,from:.4,to:.7},{a:'lb',b:'s3',t:'request',c:3,from:.55,to:.85}]}]})

  const DIES=20,NOTICE=23
  // 60 requests over about 90 seconds, one in five long. Each server works on one at a time, the rest queue.
  function jobs(seed=7){const r=Kit.rng(seed);return Array.from({length:60},(_,i)=>({at:i*1.5+r(),len:r()<.2?15:1}))}
  function simulate(list,policy,{dies=false,health=true,seed=3}={}){
    const rand=Kit.rng(seed),servers=[[],[],[]],free=[0,0,0]
    let turn=0
    const done=list.map(j=>{
      const out=dies&&health&&j.at>=NOTICE,up=out?[0,2]:[0,1,2]
      const open=i=>servers[i].filter(x=>x.end>j.at&&!x.failed).length
      let s
      if(policy==='random')s=up[Math.floor(rand()*up.length)]
      else{
        const next=[...up].sort((a,b)=>(a-turn+3)%3-(b-turn+3)%3)
        s=policy==='turn'?next[0]:next.reduce((a,b)=>open(b)<open(a)?b:a)
        turn=(s+1)%3
      }
      const dead=dies&&s===1
      let start=Math.max(j.at,free[s]),end=start+j.len,failed=false
      if(dead&&(j.at>=DIES||end>DIES)){failed=true;end=Math.max(j.at,DIES);start=Math.min(start,end)}
      else free[s]=end
      const x={...j,server:s,start,end,failed};servers[s].push(x);return x
    })
    const waits=done.filter(x=>!x.failed).map(x=>x.end-x.at).sort((a,b)=>a-b)
    return{done,failed:done.length-waits.length,average:waits.reduce((a,b)=>a+b,0)/waits.length,p95:waits[Math.ceil(.95*waits.length)-1]}
  }

  function tryIt(root){
    const u=Kit.ui(root,'Simulation: 60 requests to 3 servers. Short jobs take 1 s, one in five takes 15 s. Each server does one at a time.')
    let policy='turn',dies=false,health=true
    u.choice('How the balancer picks a server',[['turn','In turn'],['random','Random'],['fewest','Fewest open requests']],policy,v=>{policy=v;paint()})
    const row=u.row();u.toggle('Server 2 dies at 20 s',dies,v=>{dies=v;paint()},row);u.toggle('Health checks',health,v=>{health=v;paint()},row)
    const out=u.live()
    function paint(){
      const list=jobs(),r=simulate(list,policy,{dies,health})
      const max=Math.ceil(Math.max(...['turn','random','fewest'].map(p=>Math.max(...simulate(list,p,{dies,health}).done.map(x=>x.end))))/20)*20,pc=x=>(x/max*100).toFixed(2)+'%'
      const lanes=[0,1,2].map(s=>{const mine=r.done.filter(x=>x.server===s),lost=mine.filter(x=>x.failed).length
        return`<div class="k-lane"><b>Server ${s+1}<br>${mine.length} sent${lost?`, ${lost} failed`:''}</b><div class="k-track">${mine.map(x=>`<i class="k-bar k-b-${x.failed?'bad':'work'}" style="--c:var(--c${x.len>1?7:3});left:${pc(x.start)};width:${pc(Math.max(0,x.end-x.start))}"></i>`).join('')}${dies&&s===1?`<u style="--c:var(--c8);left:${pc(DIES)}"></u>`:''}</div></div>`}).join('')
      const axis=`<div class="k-lane k-axis"><b></b><div class="k-track">${[0,1,2,3,4].map(i=>`<span style="left:${i*25}%">${max*i/4}${i===4?' s':''}</span>`).join('')}</div></div>`
      const say=dies&&!health?`Without health checks the balancer keeps sending to the dead server.${policy==='fewest'?' It fails requests at once, so it always looks free and draws even more of them. The waits look great only because failed requests aren’t counted in them.':''}`
        :dies?'The health check takes server 2 out after 3 s. Requests it already had are lost; the other two take the rest, with longer queues.'
        :{turn:'In turn gives each server the same count, not the same work. Short jobs get stuck behind long ones.',random:'Random ignores how busy a server is, so some queues grow while others sit empty.',fewest:'Fewest open requests steers new work away from a server that is stuck on long jobs.'}[policy]
      out.innerHTML=`<div class="lb-lanes">${lanes}${axis}</div><ul class="k-key"><li style="--c:var(--c3)">short job</li><li style="--c:var(--c7)">long job</li>${dies?'<li style="--c:var(--c8)">failed, or server 2 dies</li>':''}</ul>`
        +Kit.table(['Average wait for an answer','p95 wait','Failed requests'],[[r.average.toFixed(1)+' s',r.p95.toFixed(1)+' s',String(r.failed)]])
        +Kit.card('What happened',say,{c:r.failed?8:policy==='fewest'?6:7})
    }
    paint()
  }
  Kit.add('load-balancing',4,watch,tryIt);SCENES['load-balancing'].math={jobs,simulate}
})()
