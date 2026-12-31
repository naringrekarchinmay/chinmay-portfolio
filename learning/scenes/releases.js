// Releasing a change safely: pin, shadow, canary, widen or roll back. The users and measures are made up.
(()=>{
  const nodes={
    user:{at:[1,34,21],m:[2,24,42],t:'Users',c:10,k:'person'},
    app:{at:[39,34,21],m:[54,24,42],t:'Your app',s:'picks the version',c:3},
    old:{at:[77,34,20],m:[4,190,42],t:'Old version',c:6},
    neu:{at:[77,210,20],m:[54,190,42],t:'New version',c:2},
    see:{at:[39,210,21],m:[29,350,42],t:'Measures',s:'errors, cost, quality',c:7,k:'doc'}
  }
  const watch=Kit.flow({note:'Invented example.',h:310,mh:450,nodes,links:[['user','app'],['app','old'],['app','neu'],['old','see'],['neu','see']],steps:[
    {hot:['app','old'],hide:['see'],say:{app:'asks for “model-v1” by name',old:['pinned: v1',.4],neu:['“latest” now means this',.6]},mark:{old:['ok',.8],neu:['bad',.8]},send:[{a:'user',b:'app',t:'question',from:0,to:.35},{a:'app',b:'old',t:'to v1',c:6,from:.4,to:.75}]},
    {hot:['neu'],say:{app:'sends a copy',neu:'answers in the shadow',see:['compares the two',.6]},send:[{a:'user',b:'app',t:'question',from:0,to:.2},{a:'app',b:'old',t:'request',c:6,from:.2,to:.45},{a:'app',b:'neu',t:'copy',c:2,from:.2,to:.45},{a:'old',b:'see',t:'answer',c:6,from:.55,to:.9},{a:'neu',b:'see',t:'answer',c:2,from:.55,to:.9},{a:'app',b:'user',t:'old answer',c:6,from:.5,to:.8}]},
    {hot:['app','neu'],say:{app:'5% new, 95% old',neu:'5% of users',see:['watches both',.6]},send:[{a:'app',b:'old',t:'95%',c:6,from:0,to:.45},{a:'app',b:'neu',t:'5%',c:2,from:.15,to:.6},{a:'old',b:'see',t:'stats',c:6,from:.6,to:1},{a:'neu',b:'see',t:'stats',c:2,from:.6,to:1}]},
    {hot:['old'],say:{see:['errors rise',.3],app:['rolls back: all old',.55],neu:['widen, or go back',.1],old:'still running'},mark:{neu:['bad',.4],old:['ok',.8]},cut:[['app','neu']],send:[{a:'neu',b:'see',t:'errors',c:8,from:0,to:.35},{a:'app',b:'old',t:'100%',c:6,from:.6,to:.95}]}
  ]})

  const RATE=1000,USERS=100000,SPANISH=.05,ALL=[0,1,5,25,100] // 0 is shadow; RATE is requests an hour
  const FAULTS=['slow','costly','spanish','none']
  const name=s=>s?s+'%':'Shadow'
  // What one stage shows. n: requests the new version answered; answers: how many of them have been judged.
  function stage(fault,share,hours){
    const n=share?share*RATE*hours/100:RATE*hours,answers=share?n:100
    const rows=[
      {m:'Wait, slowest 5%',old:1.8,bad:4.6,f:'slow',n,need:200,fmt:v=>v.toFixed(1)+' s'},
      {m:'Cost per 1,000',old:4,bad:7.5,f:'costly',n,need:200,fmt:v=>'$'+v.toFixed(2)},
      {m:'Wrong, all',old:4,bad:5,f:'spanish',n:answers,need:5000,fmt:v=>v.toFixed(0)+'%'},
      {m:'Wrong, English',old:4,bad:4,f:'spanish',n:answers*(1-SPANISH),need:800,fmt:v=>v.toFixed(0)+'%',split:true},
      {m:'Wrong, Spanish',old:4,bad:24,f:'spanish',n:answers*SPANISH,need:40,fmt:v=>v.toFixed(0)+'%',split:true}]
    return rows.map(r=>{const now=fault===r.f?r.bad:r.old,enough=r.n>=r.need
      return{...r,now,state:!enough?'few':now>r.old?'worse':'same'}})
  }
  const seen=(fault,share,hours,split)=>stage(fault,share,hours).some(r=>r.state==='worse'&&(split||!r.split))
  // Users served by the new version while watched, one per request. Shadow serves nobody.
  const served=(stages,hours)=>Math.min(USERS,stages.reduce((a,s)=>a+s*RATE*hours/100,0))
  const met=(fault,stages,hours)=>Math.round(served(stages,hours)*(fault==='none'?0:fault==='spanish'?SPANISH:1))

  function tryIt(root){
    const u=Kit.ui(root,'Simulation with made-up users: 100,000 in all, 1,000 requests an hour, each from a different user.')
    const rand=Kit.rng(5),roll=()=>FAULTS[Math.floor(rand()*4)]
    let choice='spanish',fault='spanish',hours=4,split=false,use=ALL.slice(),done=[],back=false
    u.choice('The new version’s fault',[['slow','Slow'],['costly','Costly'],['spanish','Worse answers in Spanish'],['none','None'],['random','Pick random (hidden)']],'spanish',v=>{choice=v;fault=v==='random'?roll():v;reset()})
    const row=u.row();u.head('Stages',row)
    ALL.forEach(s=>u.toggle(name(s),true,v=>{use=ALL.filter(x=>x===s?v:use.includes(x));reset()},row))
    u.slider('Hours to watch each stage',{min:1,max:24,value:4,fmt:v=>v+' h'},v=>{hours=v;reset()})
    u.toggle('Show each language separately',false,v=>{split=v;paint()})
    const acts=u.row(),go=u.button('Run next stage',()=>{done.push(use[done.length]);paint()},acts,true)
    const rb=u.button('Roll back',()=>{back=true;paint()},acts);u.button('Start again',()=>{if(choice==='random')fault=roll();reset()},acts)
    const out=u.live()
    function reset(){done=[];back=false;if(use.length)done=[use[0]];paint()}
    function paint(){
      go.disabled=back||done.length>=use.length;rb.disabled=back||!done.length
      if(!use.length){out.innerHTML='<p>Tick at least one stage. With none, the new version never runs.</p>';return}
      const s=done[done.length-1],first=done.find(x=>seen(fault,x,hours,split)),hit=met(fault,done,hours)
      const word={few:['too few',7],same:['holds',6],worse:['worse',8]}
      const rows=stage(fault,s,hours).filter(r=>split||!r.split).map(r=>[r.m,r.fmt(r.old),r.state==='few'?'?':r.fmt(r.now),{html:`<span style="white-space:nowrap">${Kit.pill(word[r.state][0],word[r.state][1])}</span>`}])
      let verdict
      if(back)verdict=Kit.card('Rolled back',`Everyone is on the old version again, and the count stops at ${hit.toLocaleString('en-US')}.`,{c:6,mark:'ok'})
      else if(first!==undefined)verdict=Kit.card(`Fault visible at the ${name(first).toLowerCase()} stage`,'A measure is worse than the old version. Roll back now.',{c:8,mark:'bad'})
      else if(done.length<use.length)verdict=Kit.card('Nothing wrong seen yet','That is not the same as nothing wrong. Check which measures have enough answers.',{c:7,mark:'wait'})
      else verdict=Kit.card('All stages done, no alarm',fault==='none'?'There was no fault, and the measures agree.':'There is a fault, and the desk never saw it. Watch longer, or look at each language.',{c:fault==='none'?6:8,mark:fault==='none'?'ok':'bad'})
      out.innerHTML=`<p>${done.map(x=>Kit.pill(name(x),seen(fault,x,hours,split)?8:3)).join('')} ${s?`${s}% of users get the new version.`:'Users see only the old version. Wait and cost come from copied requests, and 100 new answers are read by hand.'}</p>`
        +Kit.table(['Measure','Old',`New`,'Verdict'],rows)+verdict
        +Kit.bar(choice==='random'&&!back&&first===undefined&&done.length<use.length?'Users served by the new version':'Users who met the fault',choice==='random'&&!back&&first===undefined&&done.length<use.length?served(done,hours):hit,USERS,`${(choice==='random'&&!back&&first===undefined&&done.length<use.length?served(done,hours):hit).toLocaleString('en-US')} of 100,000`,8)
        +(choice==='random'&&(back||done.length>=use.length)?`<p>The hidden fault was: ${fault==='spanish'?'worse answers in Spanish':fault}.</p>`:'')
    }
    reset()
  }
  Kit.add('releases',4,watch,tryIt);SCENES.releases.math={stage,seen,served,met}
})()
