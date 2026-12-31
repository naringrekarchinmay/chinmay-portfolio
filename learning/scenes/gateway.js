// One gateway in front of every model: routing, fallbacks and one log. Providers and numbers are invented.
(()=>{
  const OLD=['a','b'],NEW=['gw','s','l','b2']
  const watch=Kit.flow({note:'An invented team. Providers A and B are made up.',h:350,mh:480,nodes:{
    chat:{at:[1,26,22],m:[1,26,27],t:'Support chat',s:'',c:10,k:'person'},
    search:{at:[1,146,22],m:[35.5,26,27],t:'Search tool',s:'',c:10,k:'person'},
    rep:{at:[1,266,22],m:[70,26,27],t:'Report writer',s:'',c:10,k:'person'},
    a:{at:[73,80,22],m:[8,340,38],t:'Provider A',s:'',c:2},
    b:{at:[73,230,22],m:[54,340,38],t:'Provider B',s:'',c:6},
    gw:{at:[37,146,24],m:[25,196,50],t:'Gateway',s:'keys, routing, one log',c:3},
    s:{at:[75,26,21],m:[1,380,27],t:'A: small',s:'cheap',c:2},
    l:{at:[75,146,21],m:[35.5,380,27],t:'A: large',s:'costly',c:2},
    b2:{at:[75,266,21],m:[70,380,27],t:'Provider B',s:'fallback',c:6}},
    links:[['chat','a'],['search','a'],['rep','a'],['rep','b'],['chat','gw'],['search','gw'],['rep','gw'],['gw','s'],['gw','l'],['gw','b2']],
    steps:[
      {hide:NEW,hot:['chat','search','rep'],say:{chat:'own key, retries, log',search:'own key, retries, log',rep:'own key, retries, log'},send:[{a:'chat',b:'a',t:'key 1',from:0,to:.6},{a:'search',b:'a',t:'key 2',from:.15,to:.75},{a:'rep',b:'b',t:'key 3',from:.3,to:.9}]},
      {hide:OLD,hot:['gw'],say:{gw:['3 lines in one log',.85]},send:[{a:'chat',b:'gw',t:'request',from:0,to:.45},{a:'search',b:'gw',t:'request',from:.2,to:.65},{a:'rep',b:'gw',t:'request',from:.4,to:.85}]},
      {hide:OLD,hot:['gw','s','l'],say:{gw:'easy or hard?',s:['gets the easy one',.5],l:['gets the hard one',.95]},send:[{a:'chat',b:'gw',t:'easy',from:0,to:.2},{a:'gw',b:'s',t:'easy',c:2,from:.22,to:.5},{a:'rep',b:'gw',t:'hard',from:.5,to:.7},{a:'gw',b:'l',t:'hard',c:2,from:.72,to:.95}]},
      {ms:3000,hide:OLD,hot:['b2'],say:{s:'down',l:'down',gw:['A failed, try B',.4],b2:['answers',.7]},mark:{s:['bad',.3],l:['bad',.3],b2:['ok',.7]},cut:[['gw','s'],['gw','l']],send:[{a:'chat',b:'gw',t:'request',from:0,to:.15},{a:'gw',b:'l',t:'request',c:2,from:.17,to:.4,fail:true},{a:'gw',b:'b2',t:'retry',c:6,from:.45,to:.65},{a:'b2',b:'gw',t:'answer',c:6,from:.67,to:.82},{a:'gw',b:'chat',t:'answer',c:6,from:.84,to:1}]}
    ]})

  // 12 invented requests: [name, type, words]
  const REQS=[['Reset my password','question',20],['Opening hours?','question',15],['Summarise a meeting','summary',900],['Check a contract clause','analysis',120],
    ['Refund status','question',30],['Summarise one email','summary',120],['Find the bug in this script','analysis',150],['Summarise a long report','summary',1500],
    ['Warranty question','question',40],['Compare two supplier offers','analysis',1400],['Delivery options','question',25],['Plan a data migration','analysis',600]]
  // Made up. wait = base + words x per (seconds); price is cents per 1,000 words.
  const MODELS={'A small':{base:.5,per:.0005,price:1},'A large':{base:1.5,per:.002,price:10},'B small':{base:.8,per:.0008,price:1.25},'B large':{base:2,per:.0035,price:12}}
  const tier=([,type,words],rule)=>rule==='big'?'large':rule==='length'?(words<200?'small':'large'):type==='analysis'?'large':'small'
  // A provider that is down hangs until the time limit. A slow one is cut off there too.
  function send(req,{rule,order,limit,down}){
    const size=tier(req,rule);let wait=0,cost=0
    for(const p of order){
      const m=MODELS[p+' '+size],took=m.base+req[2]*m.per
      if(p==='A'&&down){wait+=limit;continue}
      cost+=m.price*req[2]/1000 // a cut-off call still costs money
      if(took>limit){wait+=limit;continue}
      return{ok:true,size,by:p+' '+size,wait:wait+took,cost}
    }
    return{ok:false,size,by:null,wait,cost}
  }
  function run(o){
    const rows=REQS.map(r=>({r,...send(r,o)}))
    return{rows,cost:rows.reduce((a,x)=>a+x.cost,0),wait:rows.reduce((a,x)=>a+x.wait,0)/rows.length,failed:rows.filter(x=>!x.ok).length,
      viaB:rows.filter(x=>x.by&&x.by[0]==='B').length,hardSmall:rows.filter(x=>x.r[1]==='analysis'&&x.size==='small').length}
  }

  function tryIt(root){
    const u=Kit.ui(root,'Simulation. The 12 requests, the two providers, their prices and their waits are all made up.')
    const o={rule:'length',order:['A','B'],limit:6,down:false};let last=null,now
    const changed=()=>{stale.textContent='Settings changed. Send the 12 requests to see the effect.'}
    u.choice('Routing rule',[['length','Route by length'],['type','Route by task type'],['big','Always the big model']],'length',v=>{o.rule=v;changed()})
    u.choice('Fallback order',[['AB','A, then B'],['BA','B, then A'],['A','A only, no fallback']],'AB',v=>{o.order=v.split('');changed()})
    u.slider('Time limit for each try',{min:1,max:10,value:6,fmt:v=>v+' s'},v=>{o.limit=v;changed()})
    const row=u.row();u.toggle('Provider A is down',false,v=>{o.down=v;changed()},row);u.button('Send 12 requests',()=>{last=now;paint()},row,true)
    const stale=u.div('k-note'),out=u.live()
    function paint(){
      now=run(o);stale.textContent=''
      const was=(f)=>last?` (last run ${f(last)})`:'',c=v=>v.toFixed(v<1?2:1)+'¢'
      out.innerHTML=`<div class="k-two">${Kit.card('Failed',`${now.failed} of 12${was(l=>l.failed)}`,{c:now.failed?8:6,mark:now.failed?'bad':'ok'})}${Kit.card('Total cost',c(now.cost)+was(l=>c(l.cost)),{c:7})}${Kit.card('Average wait',now.wait.toFixed(1)+' s'+was(l=>l.wait.toFixed(1)+' s'),{c:3})}</div>`
        +`<p>${now.viaB} answered by provider B. ${now.hardSmall?`${now.hardSmall} analysis request${now.hardSmall>1?'s':''} went to a small model. Test that with evals before you trust it.`:'Every analysis request went to a large model.'}</p>`
        +(now.viaB?Kit.card('Before you rely on the fallback','Provider B may answer differently from A. It has to pass the same evals first.',{c:7}):'')
        +Kit.table(['Request','Answered by','Wait','Cost'],now.rows.map(x=>[{html:`${Kit.esc(x.r[0])}<br>${x.r[1]}, ${x.r[2]} words`},{html:`<span style="white-space:nowrap">${Kit.pill(x.ok?x.by:'failed',x.ok?(x.by[0]==='A'?2:6):8)}</span>`},x.wait.toFixed(1)+' s',c(x.cost)]))
    }
    paint()
  }
  Kit.add('gateway',4,watch,tryIt);SCENES.gateway.math={REQS,tier,send,run}
})()
