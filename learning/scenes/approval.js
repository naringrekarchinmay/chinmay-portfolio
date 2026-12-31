// Asking a human first: a rule in code decides which actions wait for a person. Invented shop.
(()=>{
  const nodes={
    agent:{at:[1,34,21],m:[2,24,42],t:'Agent',s:'proposes',c:2},
    gate:{at:[38,34,21],m:[29,190,42],t:'Rule',s:'in your code',c:3},
    person:{at:[75,34,21],m:[54,24,42],t:'Person',s:'',c:10,k:'person'},
    easy:{at:[38,235,21],m:[2,360,42],t:'Read calendar',s:'',c:6},
    hard:{at:[75,235,21],m:[54,360,42],t:'Pay supplier',s:'',c:8}
  }
  const links=[['agent','gate'],['gate','person'],['gate','easy'],['gate','hard'],['agent','easy'],['agent','hard']]
  const flow=Kit.flow({note:'An invented shop assistant.',h:340,mh:470,nodes,links:links.slice(0,4),steps:[
    {say:{easy:['easy to undo',.2],hard:['can’t be undone',.55]},mark:{easy:['ok',.2],hard:['bad',.55]},dim:['person','gate']},
    {hot:['gate'],say:{agent:'“pay 2,000”',gate:['over 100: ask',.55],hard:'not run yet'},mark:{gate:['wait',.55]},send:[{a:'agent',b:'gate',t:'pay 2,000',from:.05,to:.45},{a:'gate',b:'person',t:'may I?',c:7,from:.6,to:.95}]},
    {},
    {hot:['agent'],say:{person:'refuses',gate:['passes on the no',.35],agent:['tries another way',.8],hard:'never ran'},mark:{person:'bad',hard:['ok',.8]},send:[{a:'person',b:'gate',t:'no',c:8,from:.05,to:.35},{a:'gate',b:'agent',t:'refused',c:8,from:.4,to:.75}]}
  ]})
  const card=Kit.script({note:'What the person is shown. Invented example.',steps:[{lines:[
    {who:'Action',t:'Pay a supplier',c:3},
    {who:'To',t:'Northline Parts',c:3},
    {who:'Amount',t:'2,000',c:3},
    {who:'Agent says',t:'“Just settling a routine bill.”',c:2},
    {who:'Your choice',t:'Approve    Change    Refuse',c:7}
  ],sum:'The real values, straight from the request.'}]})
  const watch=Kit.mix([[flow,0],[flow,1],[card,0],[flow,3]])

  const ACTIONS=[
    {name:'Read the calendar',kind:'read',day:20},
    {name:'Draft an email',kind:'draft',day:12},
    {name:'Email a colleague',kind:'send',outside:false,day:15},
    {name:'Email a customer',kind:'send',outside:true,day:10,serious:true},
    {name:'Delete a file',kind:'delete',day:3,serious:true},
    {name:'Pay 20',kind:'pay',amount:20,day:4},
    {name:'Pay 2,000',kind:'pay',amount:2000,day:1,serious:true},
    {name:'Change a password',kind:'password',day:1,serious:true}
  ]
  const MANY=15
  function decide(a,r){
    if(a.kind==='password'&&r.noPasswords)return'blocked'
    if(a.kind==='delete'&&r.deletes)return'asks'
    if(a.kind==='pay'&&a.amount>r.limit)return'asks'
    if(a.kind==='send'&&a.outside&&r.outside)return'asks'
    return['read','draft','send','delete','pay','password'].includes(a.kind)?'runs':'asks' // unknown kinds need a person
  }
  function judge(r){
    const rows=ACTIONS.map(a=>({...a,v:decide(a,r)}))
    const asked=rows.filter(a=>a.v==='asks').reduce((s,a)=>s+a.day,0),loose=rows.filter(a=>a.serious&&a.v==='runs').map(a=>a.name)
    return{rows,asked,loose,tooMany:asked>=MANY}
  }

  function tryIt(root){
    const u=Kit.ui(root,'Invented actions with made-up counts per day.')
    const r={limit:100,outside:true,deletes:true,noPasswords:true}
    u.slider('Ask above an amount',{min:0,max:3000,step:10,value:r.limit},v=>{r.limit=v;paint()})
    const row=u.row()
    for(const[k,t]of[['outside','Ask for anything sent outside'],['deletes','Ask for deletions'],['noPasswords','Never allow passwords']])u.toggle(t,true,v=>{r[k]=v;paint()},row)
    const out=u.live()
    const tone={runs:6,asks:7,blocked:8}
    u.head('Now you’re the person')
    u.div('').innerHTML=Kit.card('The agent asks to pay',`2,000 to Northline Parts`,{c:3,mono:true})
    const btns=u.row(),back=u.live()
    const answer=(title,text,mark)=>back.innerHTML=Kit.card(title,text,{c:mark==='ok'?6:mark==='bad'?8:7,mark})
    u.button('Approve',()=>answer('Sent back to the agent','Approved. The payment of 2,000 ran. Carry on.','ok'),btns)
    u.button('Change to 200',()=>answer('Sent back to the agent','Approved with a change. 200 was paid, not 2,000. Plan from 200.','wait'),btns)
    u.button('Refuse',()=>answer('Sent back to the agent','Refused. Nothing was paid. Find another way, or stop and say so.','bad'),btns)
    function paint(){
      const j=judge(r)
      out.innerHTML=Kit.table(['Action','Times a day','What happens'],j.rows.map(a=>[a.name,a.day,{html:Kit.pill(a.v,tone[a.v])}]))
        +Kit.bar('Questions a person gets in a day',j.asked,50,String(j.asked),j.tooMany?8:7)
        +(j.tooMany?Kit.card('Too many questions',`At ${MANY} or more a day (our made-up line), people start clicking yes without reading.`,{c:8,mark:'bad'}):'')
        +(j.loose.length?Kit.card('Something serious can slip through',`Runs with nobody asked: ${j.loose.join(', ')}.`,{c:8,mark:'bad'}):'')
        +(!j.tooMany&&!j.loose.length?Kit.card('A workable middle','Few enough questions to read each one, and nothing serious runs on its own.',{c:6,mark:'ok'}):'')
    }
    paint()
  }
  Kit.add('approval',4,watch,tryIt);SCENES.approval.math={decide,judge}
})()
