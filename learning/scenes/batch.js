// Batch inference: hand over a big file, collect results later, match them by id. Prices are made up.
(()=>{
  const flow=Kit.flow({note:'An invented labelling job.',h:290,mh:300,nodes:{
      me:{at:[1,40,23],m:[2,26,42],t:'Your documents',s:'',c:10,k:'doc'},
      job:{at:[38,190,23],m:[27,200,46],t:'Batch service',s:'',c:3},
      res:{at:[76,40,21],m:[54,26,42],t:'Results file',s:'',c:6,k:'doc'}},
    links:[['me','job'],['job','res'],['res','me']],
    steps:[
      {hot:['me'],say:{me:'1,000,000 to label',job:'idle'},mark:{me:['wait',.5]}},
      {hot:['job'],say:{me:'files, an id on each line',job:['runs when it has room',.7]},send:[{a:'me',b:'job',t:'files',c:10,from:.1,to:.7}]},
      {hot:['res'],say:{job:'finished, hours later',res:['ids 3, 1, 2: any order',.9]},mark:{res:['ok',.9]},send:[{a:'job',b:'res',t:'doc-3',c:6,from:0,to:.3},{a:'job',b:'res',t:'doc-1',c:6,from:.3,to:.6},{a:'job',b:'res',t:'doc-2',c:6,from:.6,to:.9}]},
      {hot:['me','res'],say:{res:['doc-2 failed',.3],me:['send doc-2 only',.45],job:['runs doc-2',.95]},mark:{res:['bad',.3]},send:[{a:'res',b:'me',t:'doc-2 failed',c:8,from:.05,to:.5},{a:'me',b:'job',t:'doc-2',c:10,from:.55,to:.9}]}
    ]})

  function plan({items,each,hours,price,discount,tpm}){
    const tokens=items*each,liveCost=tokens/1e6*price,liveHours=tokens/tpm/60
    return{tokens,liveCost,liveHours,batchCost:liveCost*(1-discount),liveFits:liveHours<=hours,batchFits:hours>=24}
  }
  const LABELS=['invoice','complaint','order','spam','complaint','invoice','spam','order']
  const INPUTS=LABELS.map((truth,i)=>({id:'doc-'+(i+1),truth}))
  const ORDERS=[[3,0,6,4,1,7,2,5],[6,7,0,2,5,4,3,1],[4,2,3,5,0,1,7,6]],FAILED=['doc-2','doc-6']
  const results=(again,n=0)=>ORDERS[n%3].map(i=>INPUTS[i]).filter(d=>again||!FAILED.includes(d.id)).map(d=>({id:d.id,label:d.truth}))
  function join(res,by){
    const got=new Map(res.map(r=>[r.id,r.label]))
    return INPUTS.map((d,i)=>{const label=by==='id'?got.get(d.id):res[i]&&res[i].label
      return{...d,label:label??null,ok:label===d.truth}})
  }

  const SIZES=[1000,10000,100000,1000000]
  const num=v=>Math.round(v).toLocaleString('en-US'),money=v=>'$'+(v<100?v.toFixed(2):num(v))
  const hrs=h=>h<1?Math.max(1,Math.round(h*60))+' minutes':h<48?h.toFixed(1)+' hours':(h/24).toFixed(1)+' days'

  function tryIt(root){
    const u=Kit.ui(root,'A planner with made-up prices and limits. The half price and 24 hour figures are what OpenAI and Anthropic advertise at the time of writing (December 2026).')
    const o={items:100000,each:1000,hours:48,price:2,discount:.5,tpm:200000}
    u.choice('Items to label',SIZES.map(v=>[v,num(v)]),o.items,v=>{o.items=v;paint()})
    u.slider('Tokens for each item',{min:200,max:4000,step:100,value:o.each,fmt:num},v=>{o.each=v;paint()})
    u.slider('You need it within',{min:1,max:72,value:o.hours,fmt:v=>v+' hours'},v=>{o.hours=v;paint()})
    u.slider('Price per million tokens (made up)',{min:.5,max:10,step:.5,value:o.price,fmt:money},v=>{o.price=v;paint()})
    u.slider('Batch discount',{min:0,max:70,step:5,value:50,fmt:v=>v+'%'},v=>{o.discount=v/100;paint()})
    u.slider('Live rate limit, tokens a minute (made up)',{min:20000,max:2000000,step:20000,value:o.tpm,fmt:num},v=>{o.tpm=v;paint()})
    const out=u.live()
    u.head('Match the results to the documents')
    let by='position',again=false,n=0
    u.choice('How to match',[['position','Match by position'],['id','Match by id']],by,v=>{by=v;match()})
    const row=u.row();u.button('Shuffle the results file',()=>{n++;match()},row);u.button('Send the 2 failed ones again',()=>{again=true;match()},row)
    const out2=u.live()
    function paint(){
      const p=plan(o)
      const verdict=!p.batchFits?`<strong>Batch does not fit.</strong> Results aren’t promised before 24 hours, and you need them in ${o.hours}. ${p.liveFits?'Run it live.':'Live is too slow too at this rate limit. Ask for a higher limit, or do less.'}`
        :`<strong>Batch fits.</strong> It saves ${money(p.liveCost-p.batchCost)}. ${p.liveFits?'Live would be done sooner, so you pay the extra only for speed.':'Live can’t even make the deadline at this rate limit.'}`
      out.innerHTML=`<p>${num(p.tokens)} tokens in all.</p><div class="k-two">${Kit.card('Live, one call each',`${money(p.liveCost)}\n${hrs(p.liveHours)} at the rate limit`,{c:2,mark:p.liveFits?'ok':'bad'})}${Kit.card('Batch',`${money(p.batchCost)}\nwithin 24 hours, often sooner`,{c:6,mark:p.batchFits?'ok':'bad'})}</div><p>${verdict}</p>`
    }
    function match(){
      const res=results(again,n),rows=join(res,by),right=rows.filter(r=>r.ok).length,wrong=rows.filter(r=>!r.ok&&r.label).length,none=rows.filter(r=>!r.label).length
      out2.innerHTML=`<p>The file came back shuffled: ${res.map(r=>Kit.pill(r.id,6)).join('')}${again?'':' Two failed: '+FAILED.map(i=>Kit.pill(i,8)).join('')}</p>`
        +Kit.card(`${right} right, ${wrong} wrong label${wrong===1?'':'s'}, ${none} missing`,by==='position'?'Position means nothing here. Most documents get another document’s label, and no error is raised.':none?'Every label is on the right document. The two gaps are the failed ones: send only those again.':'All 8 are labelled and correct.',{c:wrong?8:6,mark:wrong?'bad':'ok'})
        +Kit.table(['Document','Really is','Got'],rows.map(r=>[r.id,r.truth,{html:r.label?Kit.pill(r.label,r.ok?6:8):Kit.pill('no result',7)}]))
    }
    paint();match()
  }
  Kit.add('batch',4,flow,tryIt);SCENES.batch.math={plan,join,results,INPUTS}
})()
