// CI and CD: every change runs the same checks, then goes out to a few users before everyone.
(()=>{
  if(document.head)document.head.insertAdjacentHTML('beforeend',`<style>.ci-line{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,150px),1fr));gap:8px}
.ci-s{border:1.4px solid var(--c);border-radius:9px;padding:9px 12px;background:color-mix(in srgb,var(--c) 14%,var(--panel));line-height:1.3;font-size:15px;min-height:74px}
.ci-s b{display:block;font-size:16px}.ci-off{border-style:dashed;background:none}
.ci-grid{display:grid;grid-template-columns:repeat(20,1fr);gap:4px;max-width:520px;margin:10px auto}
.ci-grid i{aspect-ratio:1;border-radius:3px;background:color-mix(in srgb,var(--c) 55%,transparent);border:1px solid var(--c)}</style>`)

  const nodes={
    you:{at:[1,30,22],m:[2,26,42],t:'You',s:'push a change',c:10,k:'person'},
    build:{at:[38,30,22],m:[54,26,42],t:'Build',s:'',c:3},
    check:{at:[74,30,22],m:[54,150,42],t:'Checks',s:'format, tests, prompt eval',c:2},
    test:{at:[74,210,22],m:[2,150,42],t:'Test copy',s:'',c:4},
    few:{at:[38,210,22],m:[2,290,42],t:'A few users',s:'',c:7},
    all:{at:[1,210,22],m:[54,290,42],t:'Everyone',s:'',c:6}
  }
  const later=['test','few','all']
  const watch=Kit.flow({note:'A pipeline: the same stages, in the same order, for every change.',h:300,mh:430,nodes,
    links:[['you','build'],['build','check'],['check','test'],['test','few'],['few','all']],steps:[
    {hot:['you','build'],dim:['check',...later],send:[{a:'you',b:'build',t:'change',c:10,from:.1,to:.8}]},
    {hot:['build','check'],dim:later,mark:{build:['ok',.2],check:['wait',.8]},say:{check:['running format, tests, eval',.7]},send:[{a:'build',b:'check',t:'built app',c:3,from:.2,to:.75}]},
    {hot:['check'],dim:later,mark:{build:'ok',check:['bad',.3]},say:{check:['a test failed',.3],test:'not reached',few:'not reached',all:'not reached'},cut:[['check','test']],send:[{a:'check',b:'you',t:'why it failed',c:8,from:.4,to:.9}]},
    {hot:later,mark:{build:'ok',check:'ok',test:['ok',.25],few:['ok',.55],all:['ok',.85]},say:{few:['watched closely. Trouble? Roll back',.5]},send:[{a:'check',b:'test',t:'passed',c:6,from:0,to:.25},{a:'test',b:'few',t:'5%',c:7,from:.3,to:.55},{a:'few',b:'all',t:'100%',c:6,from:.6,to:.85}]}
  ]})

  const CHANGES={
    text:{t:'Harmless text fix',by:[]},
    bug:{t:'Bug a unit test catches',by:['unit']},
    prompt:{t:'Prompt edit that lowers the eval score',by:['eval']},
    slow:{t:'Slow query that only shows with real traffic',by:[]}
  }
  const USERS=10000,FEW=500
  // Where a change is stopped, and how many users met the problem.
  function ship(change,on){
    const c=CHANGES[change],stop=c.by.find(s=>on[s])
    if(stop)return{stop,users:0}
    if(change==='text')return{stop:null,users:0}
    return on.staged?{stop:'staged',users:FEW}:{stop:null,users:USERS}
  }

  function tryIt(root){
    const u=Kit.ui(root,'Simulation with made-up users: 10,000 in all, and a staged release starts with 500.')
    let change='bug';const on={unit:true,eval:true,staged:true}
    u.choice('Your change',Object.entries(CHANGES).map(([k,c])=>[k,c.t]),change,v=>{change=v;paint()})
    const row=u.row()
    ;[['unit','Unit tests'],['eval','Prompt eval'],['staged','Staged release']].forEach(([k,t])=>u.toggle(t,true,v=>{on[k]=v;paint()},row))
    const out=u.live()
    function paint(){
      const r=ship(change,on),early=r.stop==='unit'||r.stop==='eval'
      const stage=(t,state,c,off)=>`<div class="ci-s ${off?'ci-off':''}" style="--c:var(--c${c})"><b>${t}</b>${state}</div>`
      const check=(key,t,fail)=>!on[key]?stage(t,'switched off',1,true):r.stop===key?stage(t,fail,8):r.stop==='unit'&&key==='eval'?stage(t,'not reached',1,true):stage(t,'passed',6)
      const line=check('unit','Unit tests','failed: stops here')+check('eval','Prompt eval','score 0.90 to 0.81: stops here')
        +(early?stage('Few users','not reached',1,true):!on.staged?stage('Few users','skipped',1,true):r.stop==='staged'?stage('Few users','trouble seen: roll back',8):stage('Few users','all fine',6))
        +(early||r.stop==='staged'?stage('Everyone','not reached',1,true):stage('Everyone',r.users?'gets the problem':'gets the change',r.users?8:6))
      const bad=r.users/100
      const say=change==='text'?'Nothing is wrong with this change, so it goes through every stage that is on. Checks should let good changes pass.'
        :early?`Caught by the ${r.stop==='unit'?'unit tests':'prompt eval'} before any user saw it.`
        :r.stop==='staged'?`The checks before release missed it. The staged release limits it to ${FEW} users, if someone is watching errors, speed and quality.`
        :'Nothing that was switched on could see it, so it went straight to everyone.'
      out.innerHTML=`<div class="ci-line">${line}</div><div class="ci-grid" role="img" aria-label="${r.users} of 10,000 users met the problem">${Array.from({length:100},(_,i)=>`<i style="--c:var(--c${i<bad?8:change==='text'?6:1})"></i>`).join('')}</div>`
        +Kit.card(`${r.users.toLocaleString('en-US')} of 10,000 users met the problem`,say,{c:r.users===0?6:r.users===FEW?7:8,mark:r.users===0?'ok':r.users===FEW?'wait':'bad'})
        +'<p class="k-note">Each square is 100 users.</p>'
    }
    paint()
  }
  Kit.add('ci-cd',4,watch,tryIt);SCENES['ci-cd'].math={ship}
})()
