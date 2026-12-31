// Long-running agent jobs: a queue, workers that save progress, and tools that are safe to repeat. A simulation.
(()=>{
  const lanes=Kit.lanes({note:'Invented timings: a 30 second web limit and a 20 minute research job.',max:20,unit:'min',lanes:['Web request','Research agent'],steps:[
    {bars:[{l:0,a:0,b:.5,k:'bad'},{l:1,a:0,b:20,t:'20 minutes of searching and reading',c:2}],marks:[{x:.5,t:'The request times out',c:8}],sum:'The person’s page gives up long before the agent is done'}]})
  const flow=Kit.flow({note:'An invented research app.',h:340,mh:480,nodes:{
      app:{at:[1,40,22],m:[25,26,50],t:'Your app',s:'',c:10,k:'person'},
      q:{at:[38,40,22],m:[1,170,43],t:'Queue',s:'',c:7,k:'db'},
      w1:{at:[75,26,21],m:[1,370,43],t:'Worker 1',s:'',c:2},
      w2:{at:[75,220,21],m:[54,370,43],t:'Worker 2',s:'',c:2},
      st:{at:[38,224,22],m:[54,170,43],t:'Progress store',s:'',c:6,k:'db'}},
    links:[['app','q'],['q','w1'],['q','w2'],['w1','st'],['w2','st'],['st','app']],
    steps:[
      {hot:['q','w1'],say:{app:['has job 7',.3],q:'job 7',w1:['works on step 2',.6],st:['step 1 saved',.95]},send:[{a:'app',b:'q',t:'job 7',c:7,from:0,to:.25},{a:'q',b:'w1',t:'job 7',c:7,from:.3,to:.6},{a:'w1',b:'st',t:'step 1',c:6,from:.65,to:.95}]},
      {hot:['w2'],say:{w1:['stopped in step 3',.15],st:'steps 1, 2 saved',q:['job 7 is back',.25],w2:['starts at step 3',.95]},mark:{w1:['bad',.15],w2:['ok',.95]},cut:[['q','w1'],['w1','st']],send:[{a:'q',b:'w2',t:'job 7',c:7,from:.35,to:.65},{a:'st',b:'w2',t:'after step 2',c:6,from:.68,to:.95}]},
      {hot:['app'],say:{app:['“Step 3 of 4” Cancel',.35],w2:['stops',.95],st:'3 of 4 done',w1:'restarted'},mark:{w2:['ok',.95]},send:[{a:'st',b:'app',t:'3 of 4',c:6,from:0,to:.35},{a:'app',b:'q',t:'cancel',c:8,from:.45,to:.7},{a:'q',b:'w2',t:'stop',c:8,from:.72,to:.95}]}
    ]})
  const watch=Kit.mix([[lanes,0],[flow,0],[flow,1],[flow,2]])

  const STEP=5,TOTAL=20,EMAIL=12,JOBS=6 // minutes; each job emails the customer during step 3
  // Replays the reader's actions, so a switch can be flipped and the same crash compared.
  function replay(log,{saved,safe}){
    const jobs=Array.from({length:JOBS},(_,i)=>({id:i+1,pos:0,sends:0,state:'waiting'})),queue=jobs.slice(),w=[null,null]
    let lost=0,steps=0,time=0
    const fill=()=>w.forEach((j,i)=>{if(!j&&queue.length){w[i]=queue.shift();w[i].state='running'}})
    const drop=i=>{const j=w[i];if(!j)return
      const back=saved?j.pos-j.pos%STEP:0
      lost+=j.pos-back;steps+=Math.ceil((j.pos-back)/STEP);j.pos=back;j.state='waiting';w[i]=null;queue.unshift(j)}
    fill()
    for(const[a,x]of log){
      if(a==='run')for(let t=0;t<x;t++){
        fill();if(!w[0]&&!w[1])break
        time++
        w.forEach((j,i)=>{if(!j)return
          j.pos++
          if(j.pos===EMAIL&&!(safe&&j.sends))j.sends++
          if(j.pos>=TOTAL){j.state='done';w[i]=null}})
      }
      else if(a==='kill')drop(x)
      else if(a==='deploy'){drop(1);drop(0)}
      else if(a==='cancel'){const j=jobs[x-1],i=w.indexOf(j),k=queue.indexOf(j)
        if(i>=0)w[i]=null;if(k>=0)queue.splice(k,1)
        if(j.state!=='done')j.state='cancelled'}
      fill()
    }
    return{jobs,w,lost,steps,time,twice:jobs.reduce((a,j)=>a+Math.max(0,j.sends-1),0)}
  }

  const START=[['run',13],['kill',0],['run',13]]
  function tryIt(root){
    const u=Kit.ui(root,'Simulation: 6 jobs on 2 workers. Each job has 4 steps of 5 minutes, and step 3 emails the customer. The opening run already has worker 1 killed once, with both switches off.')
    const o={saved:false,safe:false};let log=START.slice(),pick=1
    const act=a=>{log.push(a);paint()}
    u.toggle('Saved progress after each step',false,v=>{o.saved=v;paint()})
    u.toggle('Safe-to-repeat tools (one email per job)',false,v=>{o.safe=v;paint()})
    const row=u.row();u.button('Run 4 minutes',()=>act(['run',4]),row,true);u.button('Kill worker 1',()=>act(['kill',0]),row);u.button('Kill worker 2',()=>act(['kill',1]),row);u.button('Deploy',()=>act(['deploy']),row)
    u.choice('Which job to cancel',Array.from({length:JOBS},(_,i)=>[i+1,'Job '+(i+1)]),1,v=>{pick=v})
    const row2=u.row();u.button('Cancel a job',()=>act(['cancel',pick]),row2);u.button('Start again',()=>{log=[];paint()},row2)
    const out=u.live()
    function paint(){
      const r=replay(log,o)
      out.innerHTML=`<div class="k-two">${Kit.card('Time lost',`${r.lost} minutes`,{c:r.lost?7:6})}${Kit.card('Steps repeated',String(r.steps),{c:r.steps?7:6})}${Kit.card('Emails sent twice',String(r.twice),{c:r.twice?8:6,mark:r.twice?'bad':'ok'})}</div>`
        +`<p>Minute ${r.time}. Killing a worker or deploying stops the job. A fresh worker picks it up ${o.saved?'from the last saved step':'from the very beginning'}.</p>`
        +r.jobs.map(j=>{const i=r.w.indexOf(j),s=j.state==='running'?`on worker ${i+1}`:j.state
          return Kit.bar(`Job ${j.id}: ${s}${j.sends?`, ${j.sends} email${j.sends>1?'s':''} sent`:''}`,j.pos,TOTAL,`${Math.floor(j.pos/STEP)} of 4 steps`,j.sends>1?8:j.state==='done'?6:j.state==='cancelled'?7:2)}).join('')
    }
    paint()
  }
  Kit.add('agent-jobs',4,watch,tryIt);SCENES['agent-jobs'].math={replay,START}
})()
