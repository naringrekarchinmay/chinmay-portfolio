// Watching and cutting cost: find the big feature, cut in order of effect, check quality. Every number is made up.
(()=>{
  const F=[ // calls a month, tokens per call: shared start, rest of the context, answer
    {t:'Search answers',calls:200000,shared:2000,ctx:12000,out:400,easy:true,cap:250,c:2},
    {t:'Chat',calls:150000,shared:1500,ctx:1500,out:300,easy:true,cap:250,c:3},
    {t:'Ticket summaries',calls:60000,shared:500,ctx:3000,out:200,easy:true,c:6},
    {t:'Reports',calls:5000,shared:1000,ctx:20000,out:2000,batch:true,c:7}]
  const BUDGET=6000,NONE={trim:0,cache:false,route:0,cap:false,batch:false}
  // Prices per million tokens: $3 in, $15 out. A cached start costs a tenth, the small model a tenth, batch half.
  function bill(o){
    const by=F.map(f=>{
      let $=f.calls*((f.shared*(o.cache?.1:1)+f.ctx*(1-o.trim/100))*3+(o.cap&&f.cap?f.cap:f.out)*15)/1e6
      if(f.easy)$*=1-o.route/100*.9
      if(o.batch&&f.batch)$*=.5
      return $})
    const quality=96-Math.max(0,o.trim-40)*.5-Math.max(0,o.route-40)*.25
    return{by,total:by.reduce((a,b)=>a+b,0),quality:Math.round(quality)}
  }
  // Each saving alone, against the untouched bill, as a share of it.
  function separate(o){
    const start=bill(NONE).total
    return Object.keys(NONE).filter(k=>o[k]).map(k=>1-bill({...NONE,[k]:o[k]}).total/start)
  }
  const money=v=>'$'+Math.round(v).toLocaleString('en-US')

  const steps=[{...NONE},{...NONE,trim:40},{...NONE,trim:40,cache:true},{...NONE,trim:40,cache:true,route:25},{...NONE,trim:40,cache:true,route:25,cap:true}].map(o=>bill(o).total)
  const start=bill(NONE),row=(l,v,c,t)=>({l,a:0,b:v/1000,c,t:t||money(v)})
  const note='Made-up bill and prices.',unit=' '
  const bars=Kit.lanes({note:note+' Scale in thousands of dollars.',max:14,ticks:2,unit,lanes:['Last month','This month'],steps:[
    {bars:[row(0,6400,3),row(1,start.total,8)],sum:'Users: 2,000 in both months'},
    {lanes:F.map((f,i)=>`${f.t} ${money(start.by[i])}`),bars:F.map((f,i)=>row(i,start.by[i],f.c,' ')),sum:`Search answers: ${Math.round(start.by[0]/start.total*100)}% of the bill, with 14,000 tokens in every prompt`},
    {lanes:['Start','1. Shorter context','2. Cached start','3. Small model','4. Shorter answers'],bars:steps.map((v,i)=>row(i,v,i?6:8)),sum:`Each cut takes less than the one before: ${money(start.total)} down to ${money(steps[4])}`}
  ]})
  const days=(from,to,f)=>Array.from({length:to-from+1},(_,i)=>[from+i,f(from+i)])
  const alarm=Kit.chart({note,x:'Day of the month',y:'Spend a day, dollars',xmin:1,xmax:29,xfmt:Math.round,ymax:600,steps:[
    {lines:[{pts:days(1,29,d=>250),c:7,t:'Alert level',dash:true},{pts:days(1,29,d=>d<21?180+(d*7)%23:d<24?180+(d-20)*90:185+(d*7)%23),c:2,t:'Spend'}],
     marks:[{x:21,y:270,c:8,t:'Alert on day 21'}],sum:'Quality checked after each cut: 96 of 100. An agent loop starts on day 21 and the alert catches it.'}
  ]})
  const watch=Kit.mix([[bars,0],[bars,1],[bars,2],[alarm,0]])

  function tryIt(root){
    const u=Kit.ui(root,'Made-up numbers: a monthly bill, its prices and a quality score.')
    let o={...NONE}
    const change=(k,v)=>{o[k]=v;paint()},pc=v=>v+'%'
    const two=u.row('k-two'),a=u.div('',two),b=u.div('',two)
    const s=[u.slider('Trim context',{min:0,max:80,step:5,value:0,fmt:pc},v=>change('trim',v),a),
      u.slider('Route easy requests',{min:0,max:80,step:5,value:0,fmt:pc},v=>change('route',v),a)]
    const t={cache:u.toggle('Cache the shared start',false,v=>change('cache',v),b),cap:u.toggle('Cap answer length',false,v=>change('cap',v),b),batch:u.toggle('Move reports to batch',false,v=>change('batch',v),b)}
    u.button('Start again',()=>{o={...NONE};s.forEach(x=>x.set(0));Object.values(t).forEach(x=>x.set(false));paint()})
    const out=u.live()
    function paint(){
      const r=bill(o),first=bill(NONE).total,met=r.total<=BUDGET&&r.quality>=90,each=separate(o),sum=each.reduce((x,y)=>x+y,0),all=1-r.total/first
      const why=r.total>BUDGET?`${money(r.total-BUDGET)} over the budget.`:r.quality<90?'Under budget, but the answers got too poor.':'Under budget, with quality at 90 or more.'
      out.innerHTML=Kit.card(met?'Goal met':'Goal not met',`${why} Budget ${money(BUDGET)}, quality at least 90.`,{c:met?6:8,mark:met?'ok':'bad'})
        +Kit.bar('Bill this month',r.total,first,money(r.total),r.total<=BUDGET?6:8)
        +Kit.bar('Quality score',r.quality,100,`${r.quality} of 100`,r.quality>=90?6:8)
        +`<h3 class="k-h">By feature</h3>`+F.map((f,i)=>Kit.bar(f.t,r.by[i],first,money(r.by[i]),f.c)).join('')
        +(each.length>1?Kit.card(sum-all>.005?'Savings multiply':'These cuts add up',`Each cut alone would save ${each.map(x=>Math.round(x*100)+'%').join(' + ')}, which is ${Math.round(sum*100)}% added up. Together they save ${Math.round(all*100)}%`+(sum-all>.005?', because some act on the same tokens, so each only works on what the others left.':'. These act on different parts of the bill, so nothing overlaps. Add routing, which shrinks what the others save, and compare.'),{c:7}):'<p>Turn on a second cut to see how two savings combine.</p>')
    }
    paint()
  }
  Kit.add('cost-control',4,watch,tryIt);SCENES['cost-control'].math={bill,separate,NONE,BUDGET}
})()
