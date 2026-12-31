// Webhooks: the other service calls you. Check the signature and age, ignore repeats.
(()=>{
  const nodes={
    pay:{at:[1,30,21],m:[2,24,42],t:'Payment service',s:'',c:6},
    api:{at:[38,30,21],m:[54,24,42],t:'Your API',s:'a public URL',c:3},
    queue:{at:[75,30,21],m:[54,220,42],t:'Queue',s:'',c:7,k:'db'},
    bad:{at:[38,230,21],m:[2,220,42],t:'Stranger',s:'knows your URL',c:8,k:'person'}
  }
  const watch=Kit.flow({note:'An invented shop taking a payment.',h:340,mh:390,nodes,links:[['pay','api'],['api','queue'],['bad','api']],steps:[
    {ms:3000,hide:['queue','bad'],say:{api:['3 calls, no news yet',.9]},send:[{a:'api',b:'pay',t:'paid yet?',from:0,to:.15},{a:'pay',b:'api',t:'no',from:.17,to:.32},{a:'api',b:'pay',t:'paid yet?',from:.34,to:.49},{a:'pay',b:'api',t:'no',from:.51,to:.66},{a:'api',b:'pay',t:'paid yet?',from:.68,to:.83},{a:'pay',b:'api',t:'no',from:.85,to:1}]},
    {hide:['queue','bad'],hot:['pay'],say:{pay:'payment happens',api:['told at once',.8]},mark:{api:['ok',.8]},send:[{a:'pay',b:'api',t:'evt_1: paid',c:6,from:.2,to:.8}]},
    {hide:['queue'],say:{api:['checks each signature',.2]},mark:{bad:['bad',.5],pay:['ok',.95]},send:[{a:'bad',b:'api',t:'fake “paid”',c:8,from:0,to:.45,fail:true},{a:'pay',b:'api',t:'signed event',c:6,from:.55,to:.95}]},
    {ms:3000,dim:['bad'],say:{queue:['add the credit',.28],api:['evt_1 seen: skip',.95]},mark:{queue:['ok',.28]},send:[{a:'api',b:'queue',t:'job',c:7,from:0,to:.25},{a:'api',b:'pay',t:'200, thanks',c:3,from:.3,to:.55},{a:'pay',b:'api',t:'evt_1 again',c:6,from:.65,to:.92}]}
  ]})

  const SECRET='demo-secret',OLD=300
  // A toy signature so the page works from a file. Real senders use HMAC.
  const sign=(text,secret)=>{let h=2166136261;for(const ch of secret+'|'+text)h=Math.imul(h^ch.charCodeAt(0),16777619);return(h>>>0).toString(16).padStart(8,'0')}
  const make=(id,ts,secret=SECRET)=>{const body=`{"id":"${id}","type":"payment.succeeded"}`;return{id,ts,body,sig:sign(ts+'.'+body,secret)}}
  const NOW=10000
  const CREDITS=50
  function fresh(){return{seen:new Set,added:0,want:0,n:0,last:null,log:[]}}
  function receive(st,d,o,now=NOW){
    if(o.sig&&d.sig!==sign(d.ts+'.'+d.body,SECRET))return{code:401,ok:false,why:'Refused: the signature does not match.'}
    if(o.age&&Math.abs(now-d.ts)>OLD)return{code:400,ok:false,why:'Refused: it was signed more than 5 minutes ago.'}
    if(o.ids&&st.seen.has(d.id))return{code:200,ok:false,why:'Recognised this event id, so it is ignored.'}
    st.seen.add(d.id);st.added++
    return{code:200,ok:true,why:`Accepted: ${CREDITS} credits added.`}
  }
  // Each bad kind is stopped by exactly one of the three checks.
  function send(st,kind,o){
    if(kind==='again'&&!st.last)return st
    const d=kind==='again'?st.last:make('evt_'+ ++st.n,kind==='old'?NOW-600:NOW,kind==='forged'?'a-guess':SECRET)
    if(kind==='good'){st.want++;st.last=d}
    const r=receive(st,d,o)
    if(kind==='old'&&r.ok)r.why+=' That is wrong: someone recorded it and sent it again, and its id is no longer stored.'
    st.log.unshift({name:{good:'Genuine event',again:'The same event again',forged:'Forged event',old:'Recorded copy of a real event, 10 minutes old'}[kind],id:d.id,...r,right:r.ok===(kind==='good')})
    return st
  }

  function tryIt(root){
    const u=Kit.ui(root,`Simulation. The signature here is a toy one; real senders use HMAC. Each real payment is worth ${CREDITS} credits.`)
    const o={sig:true,age:true,ids:true};let st=fresh()
    u.toggle('Check signature',true,v=>{o.sig=v});u.toggle('Check age (5 minutes)',true,v=>{o.age=v});u.toggle('Remember event ids',true,v=>{o.ids=v})
    const row=u.row()
    for(const[k,t]of[['good','Send a genuine event'],['again','Send the same event again'],['forged','Send a forged event'],['old','Send an old event']])u.button(t,()=>{send(st,k,o);paint(k)},row)
    u.button('Clear the inbox',()=>{st=fresh();paint()},row)
    const out=u.live()
    function paint(k){
      const bad=st.added!==st.want,got=st.added*CREDITS
      out.innerHTML=Kit.card(`${got} credits, added ${st.added} ${st.added===1?'time':'times'}`,k==='again'&&!st.last?'Send a genuine event first.':!st.log.length?'The inbox is empty. Send an event.':bad?`It should be ${st.want*CREDITS}. Something got through that should not have.`:`That is right for ${st.want} real ${st.want===1?'payment':'payments'}.`,{c:!st.log.length?3:bad?8:6,mark:!st.log.length?'':bad?'bad':'ok'})
        +st.log.slice(0,6).map(e=>Kit.card(`${e.name} (${e.id}) → ${e.code}`,e.why,{c:e.right?(e.ok?6:3):8,mark:e.right?'ok':'bad'})).join('')
        +(st.log.length>6?`<p>${st.log.length-6} older deliveries are not shown.</p>`:'')
    }
    paint()
  }
  Kit.add('webhooks',4,watch,tryIt);SCENES.webhooks.math={sign,make,fresh,receive,send,CREDITS}
})()
