// Learning from real users: signals, an A/B test, and failures going back into the test set. All simulated.
(()=>{
  const nodes={
    users:{at:[1,125,20],m:[29,350,42],t:'Real users',s:'',c:10,k:'person'},
    a:{at:[38,30,22],m:[2,190,42],t:'Version A',s:'the assistant',c:2},
    b:{at:[38,220,22],m:[54,190,42],t:'Version B',s:'a new prompt',c:3},
    set:{at:[76,30,20],m:[2,24,42],t:'Test set',s:'20 questions',c:6,k:'db'},
    sig:{at:[76,220,20],m:[54,24,42],t:'Signals',s:'what users did',c:7}
  }
  const watch=Kit.flow({note:'Invented example. The questions and reactions are made up.',h:330,mh:450,nodes,
    links:[['set','a'],['users','a'],['users','b'],['a','sig'],['b','sig'],['sig','set']],steps:[
    {hide:['b','sig'],say:{set:'questions we thought of',users:['ask things we didn’t',.55]},send:[{a:'set',b:'a',t:'our questions',c:6,from:0,to:.4},{a:'users',b:'a',t:'“Lost my key”',c:8,from:.5,to:1}]},
    {hide:['b'],say:{sig:['thumbs, edits, repeats, giving up',.8]},send:[{a:'a',b:'users',t:'answer',c:2,from:0,to:.3},{a:'users',b:'a',t:'asks again',c:8,from:.35,to:.65},{a:'a',b:'sig',t:'repeat',c:7,from:.7,to:1}]},
    {hot:['a','b'],say:{users:'split at random',a:'half the people',b:'the other half',sig:['compare A and B',.85]},send:[{a:'users',b:'a',t:'50%',c:2,from:0,to:.45},{a:'users',b:'b',t:'50%',c:3,from:0,to:.45},{a:'a',b:'sig',t:'results',c:2,from:.5,to:1},{a:'b',b:'sig',t:'results',c:3,from:.5,to:1}]},
    {hot:['set'],say:{set:['21 questions',.8],sig:'one real failure'},mark:{set:['ok',.85]},send:[{a:'sig',b:'set',t:'failure',c:8,from:.1,to:.75}]}
  ]})

  // Each person succeeds with the version's true rate. Seeded, so a run can be repeated.
  function simulate(pA,pB,n,seed){
    const r=Kit.rng(seed);let a=0,b=0
    for(let i=0;i<n;i++){if(r()<pA)a++;if(r()<pB)b++}
    return{a,b,n,...test(a,b,n)}
  }
  // 95% interval for one measured rate (normal approximation).
  const interval=(x,n)=>{const p=x/n,h=1.96*Math.sqrt(p*(1-p)/n);return[Math.max(0,p-h),Math.min(1,p+h)]}
  const erf=x=>{const s=Math.sign(x),z=Math.abs(x),t=1/(1+.3275911*z);return s*(1-((((1.061405429*t-1.453152027)*t+1.421413741)*t-.284496736)*t+.254829592)*t*Math.exp(-z*z))}
  // Two-proportion z-test.
  function test(a,b,n){
    const p=(a+b)/(2*n),se=Math.sqrt(p*(1-p)*2/n),z=se?(b-a)/n/se:0,pv=1-erf(Math.abs(z)/Math.SQRT2)
    return{diff:(b-a)/n,p:Math.min(1,pv),tell:pv<.05}
  }
  function many(pA,pB,n,seed,times=200){
    let worse=0,tie=0,tell=0,right=0
    const sign=Math.sign(pB-pA)
    for(let i=0;i<times;i++){
      const s=simulate(pA,pB,n,seed*1000+i)
      if(s.tell)tell++
      if(!sign)continue
      if(!s.diff)tie++;else if(Math.sign(s.diff)!==sign)worse++;else if(s.tell)right++
    }
    return{worse,tie,tell,right,times}
  }

  const CSS=`.ol-row{margin-top:12px;font-size:16px}
.ol-track{position:relative;height:30px;margin-top:4px;background:rgba(255,255,255,.04);border-radius:7px}
.ol-track i{position:absolute;top:10px;height:10px;border-radius:5px;background:color-mix(in srgb,var(--c) 45%,transparent);border:1.4px solid var(--c)}
.ol-track u{position:absolute;top:4px;bottom:4px;width:4px;margin-left:-2px;background:var(--c);border-radius:2px}
.ol-axis{display:flex;justify-content:space-between;font-size:15px;color:var(--soft)}`
  const style=()=>{if(!document.getElementById('ol-css')){const s=document.createElement('style');s.id='ol-css';s.textContent=CSS;document.head.append(s)}}

  function tryIt(root){
    style()
    const u=Kit.ui(root,'Simulation. You set how good each version really is. A real team can’t see those two numbers.')
    let pA=70,pB=75,n=100,batch=false,stale=false
    const seed=1 // fixed, so the same settings always give the same result
    const pc=v=>v+'%',set=()=>{batch=false;stale=true;paint()}
    u.slider('True success rate of A',{min:40,max:90,value:pA,fmt:pc},v=>{pA=v;set()})
    u.slider('True success rate of B',{min:40,max:90,value:pB,fmt:pc},v=>{pB=v;set()})
    u.slider('People in each group',{min:20,max:5000,step:20,value:n},v=>{n=v;set()})
    const row=u.row()
    u.button('Run it',()=>{batch=false;stale=false;paint()},row,true)
    u.button('Run 200 times',()=>{batch=true;stale=false;paint()},row)
    const out=u.live(),lots=u.live()
    const pct=x=>(x*100).toFixed(1)+'%'
    function paint(){
      if(stale){out.innerHTML='<p>Settings changed. Choose “Run it” to test them.</p>';lots.innerHTML='';return}
      const s=simulate(pA/100,pB/100,n,seed)
      const ints=[interval(s.a,n),interval(s.b,n)],lo=Math.floor(Math.min(...ints.map(i=>i[0]))*10)/10,hi=Math.max(lo+.1,Math.ceil(Math.max(...ints.map(i=>i[1]))*10)/10)
      const at=x=>((x-lo)/(hi-lo)*100).toFixed(2)
      const bars=['A','B'].map((name,j)=>{const x=j?s.b:s.a,[l,h]=ints[j]
        return`<div class="ol-row" style="--c:var(--c${j?3:2})"><b>${name} measured ${pct(x/n)}</b> (95% interval ${pct(l)} to ${pct(h)})<div class="ol-track"><i style="left:${at(l)}%;width:${(at(h)-at(l)).toFixed(2)}%"></i><u style="left:${at(x/n)}%"></u></div></div>`}).join('')
      let say,mark='wait'
      const lead=s.diff>0?'B':'A'
      if(!s.tell)say=`You can’t tell. A gap this size turns up often by luck (p = ${s.p.toFixed(2)}).`
      else if(pA===pB){say=`False alarm: it looks like ${lead} wins (p = ${s.p.toFixed(3)}), but the two are identical.`;mark='bad'}
      else{const right=(pB>pA)===(s.diff>0);say=`You’d call it: ${lead} is better (p = ${s.p.toFixed(3)}).${right?'':' That’s the wrong one.'}`;mark=right?'ok':'bad'}
      out.innerHTML=bars+`<div class="ol-axis"><span>${Math.round(lo*100)}%</span><span>${Math.round(hi*100)}%</span></div>`
        +Kit.card('Can you tell?',say,{c:mark==='ok'?6:mark==='bad'?8:7,mark})+'<p>We call a difference real when a two-proportion z-test gives p below 0.05.</p>'
      if(!batch){lots.innerHTML='';return}
      const m=many(pA/100,pB/100,n,seed),name=pB>pA?'B':'A'
      lots.innerHTML=pA===pB
        ?Kit.card('200 tests of two identical versions',`${m.tell} of 200 still declared a winner. There is no better version, so each of those is a false alarm.`,{c:7})
        :Kit.card(`200 tests. ${name} really is better`,`The better version looked worse ${m.worse} times${m.tie?` and level ${m.tie} times`:''}.`,{c:m.worse?8:6})
          +Kit.bar('Correctly called the winner',m.right,200,`${m.right} of 200`,6)
    }
    paint()
  }
  Kit.add('online-evals',4,watch,tryIt);SCENES['online-evals'].math={simulate,test,interval,many}
})()
