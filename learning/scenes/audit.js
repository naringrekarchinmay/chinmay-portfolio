// Abuse and audit trails: spending caps and a hash-linked log. All users, amounts and entries are invented.
(()=>{
  // FNV-1a: short and good enough to show the idea. Real logs use SHA-256.
  const hash=s=>{let h=0x811c9dc5;for(let i=0;i<s.length;i++)h=Math.imul(h^s.charCodeAt(i),0x01000193);return(h>>>0).toString(16).padStart(8,'0')}
  const START='00000000'
  const chain=texts=>texts.reduce((log,text)=>{const prev=log.length?log[log.length-1].hash:START;log.push({text,prev,hash:hash(prev+'|'+text)});return log},[])
  // Index of the first entry that doesn't fit, or -1.
  const verify=log=>log.findIndex((e,i)=>e.prev!==(i?log[i-1].hash:START)||hash(e.prev+'|'+e.text)!==e.hash)
  const latest=log=>log.length?log[log.length-1].hash:START

  const normal=[[0,0],[2,.3],[4,.5],[6,.8],[8,1.2]],abuse=[[0,0],[2,30],[4,110],[6,230],[8,390]],capped=[[0,0],[1,50],[2,50],[4,50],[6,50],[8,50]]
  const o={note:'Made-up numbers: what each account spends overnight.',x:'hours after midnight',y:'dollars spent',xmax:8,ymax:400,fmt:v=>'$'+Math.round(v),h:280}
  const spend=Kit.chart({...o,steps:[
    {lines:[{pts:abuse,c:8,t:'one account'},{pts:normal,c:6,t:'a normal user'}],marks:[{x:8,y:390,t:'$390 by 8 am',c:8}],sum:'Nobody was watching at 3 am.'},
    {lines:[{pts:abuse,c:8,t:'with no cap',dash:true},{pts:capped,c:3,t:'capped at $50'},{pts:normal,c:6,t:'a normal user'}],marks:[{x:1,y:50,c:3}],sum:'A cap per user ends it at $50.'}
  ]})
  const TEXTS=['09:02 ana signed in','09:05 agent, for ana: read order A1042, allowed','09:06 agent, for ana: refund $40, allowed','11:30 ben signed in',
    '11:31 agent, for ben: refund $900, refused','14:10 ana exported the customer list, allowed','23:48 cal signed in','23:50 agent, for cal: delete order A1042, refused']
  const line=(t,c,mark)=>({who:t.slice(0,5),t:t.slice(6),c,mark,mono:true})
  const demo=chain(TEXTS.slice(1,5)),bad=demo.map((e,i)=>i===1?{...e,text:e.text.replace('$40','$4')}:e)
  const rec=Kit.script({note:'Invented log. Each entry: when, who, for whom, what, and the decision.',steps:[
    {lines:demo.map(e=>line(e.text,e.text.endsWith('refused')?7:6,e.text.endsWith('refused')?'bad':'ok')),sum:'You can answer “who did this?” later.'}
  ]})
  const link=Kit.script({note:'Invented log. Each entry’s fingerprint (hash) covers its text and the hash before it.',steps:[
    {lines:[...bad.map((e,i)=>({who:`Entry ${i+1}`,t:`${e.text.slice(6)}\nprev ${e.prev} → hash ${e.hash}${i===1?`\nedited: its text now gives ${hash(e.prev+'|'+e.text)}`:''}`,c:i?8:6,mark:i?'bad':'ok',mono:true}))],sum:'One quiet edit breaks the chain from there on.'}
  ]})
  const watch=Kit.mix([[spend,0],[spend,1],[rec,0],[link,0]])

  // Spend limiter. Prices in cents, so the sums stay exact.
  const PEOPLE=[['Ana',30,2],['Ben',80,2],['Cal',45,2]]
  const ABUSE={many:['Abuser',5000,2],huge:['Abuser',40,250]}
  const limit=(n,price,mode,cap)=>{const served=mode==='count'?Math.min(n,cap):mode==='cost'?Math.min(n,Math.floor(cap*100/price)):n;return{served,cents:served*price}}
  const usd=c=>'$'+(c/100).toFixed(2)

  function tryIt(root){
    const u=Kit.ui(root,'Invented log. Change or delete an entry and watch the chain. A simple hash stands in for SHA-256.')
    let log,saved
    const holder=u.div(),row=u.row()
    u.button('Recompute the rest',()=>{log=chain(log.map(e=>e.text));build();paint()},row,true)
    u.button('Start again',()=>reset(),row)
    const out=u.live()
    let rows=[]
    function build(){
      holder.innerHTML='';rows=log.map((e,i)=>{
        const w=u.div('',holder);w.style.marginTop='14px'
        u.text(`Entry ${i+1}`,e.text,v=>{e.text=v;paint()},w)
        const r=u.row();w.append(r);r.style.marginTop='6px'
        const h=u.div('',r);h.style.cssText='flex:1;min-width:200px;font:15px/1.4 var(--mono)'
        u.button(`Delete entry ${i+1}`,()=>{log.splice(i,1);build();paint()},r)
        return h})
    }
    function paint(){
      const at=verify(log),moved=latest(log)!==saved
      log.forEach((e,i)=>{const broken=at>=0&&i>=at;rows[i].innerHTML=`${Kit.pill(broken?(i===at?'✕ breaks here':'✕ not trusted'):'✓ links',broken?8:6)} ${e.prev} → ${e.hash}`})
      out.innerHTML=Kit.card('Latest hash now, and the copy kept somewhere else',`now:  ${latest(log)}\ncopy: ${saved}`,{c:10,mono:true})
        +(at>=0?Kit.card(`Chain broken at entry ${at+1}`,'Its hash or its link to the entry before no longer matches. Everything from here on is in doubt.',{c:8,mark:'bad'})
        :moved?Kit.card('The chain checks out, but the copy disagrees','Someone rebuilt or cut the chain. Only the copy kept elsewhere shows it.',{c:8,mark:'bad'})
        :Kit.card('The chain checks out','Every link matches, and so does the copy.',{c:6,mark:'ok'}))
    }
    function reset(){log=chain(TEXTS);saved=latest(log);build();paint()}
    reset()

    u.head('Stop the runaway bill')
    u.div('k-note').textContent='Made-up numbers: one day, three normal users and one abuser.'
    let style='huge',mode='count',count=100,cost=5
    u.choice('How the abuser behaves',[['huge','A few huge requests'],['many','Thousands of small requests']],style,v=>{style=v;spendPaint()})
    u.choice('Limit each user by',[['none','Nothing'],['count','Number of requests'],['cost','Cost']],mode,v=>{mode=v;spendPaint()})
    const s1=u.slider('Requests per user per day',{min:10,max:500,step:10,value:count},v=>{count=v;spendPaint()})
    const s2=u.slider('Dollars per user per day',{min:1,max:50,value:cost,fmt:v=>'$'+v},v=>{cost=v;spendPaint()})
    const res=u.live()
    function spendPaint(){
      s1.el.style.display=mode==='count'?'':'none';s2.el.style.display=mode==='cost'?'':'none'
      const all=[...PEOPLE,ABUSE[style]].map(([name,n,price])=>({name,n,price,...limit(n,price,mode,mode==='cost'?cost:count)}))
      const bad=all[3],cut=all.slice(0,3).filter(p=>p.served<p.n).map(p=>p.name)
      res.innerHTML=all.map(p=>{const stop=p.served<p.n
          return Kit.card(p.name,`Asked for ${p.n} at ${usd(p.price)} each. Let through ${p.served}, ${usd(p.cents)}. ${stop?'The limit stopped the rest.':'Limit not hit.'}`,{c:stop?7:10,mark:stop?'wait':''})}).join('')
        +`<p><b>The abuser spent ${usd(bad.cents)}.</b> ${bad.served===bad.n?(mode==='count'?'Few requests, so the count limit never triggered.':'Nothing stopped them.'):'The limit stopped them.'}${cut.length?` But it also cut off ${cut.join(', ').replace(/, ([^,]+)$/,' and $1')}, who did nothing wrong.`:''}</p>`
    }
    spendPaint()
  }
  Kit.add('audit',4,watch,tryIt);SCENES.audit.math={chain,verify,latest,limit,hash}
})()
