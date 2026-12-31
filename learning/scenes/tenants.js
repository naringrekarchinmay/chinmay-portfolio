// One customer never sees another's data. Both firms, their notes and the scores are invented.
(()=>{
  const points={
    q:{x:34,y:48,t:'Birch asks',k:'q'},
    a1:{x:45,y:36,t:'Alder discount',c:3},a2:{x:18,y:16,t:'Alder pay',c:3},a3:{x:8,y:78,t:'Alder rota',c:3},
    b1:{x:56,y:66,t:'Birch discount',c:6},b2:{x:80,y:22,t:'Birch returns',c:6},b3:{x:76,y:88,t:'Birch rota',c:6}
  }
  const note='Invented example: two firms, Alder and Birch, share one index. Closer means more alike.'
  const map=Kit.map({note,h:320,mh:300,points,steps:[
    {hide:['q'],sum:'One index, two owners.'},
    {lines:[['q','a1']],hot:['a1'],rings:[{x:34,y:48,r:17,c:8}],sum:'Closest note: Alder’s. Birch gets it.'},
    {dim:['a1','a2','a3'],lines:[['q','b1']],hot:['b1'],sum:'Owner = Birch, taken from the login.'}
  ]})
  const nodes={
    app:{at:[39,130,22],m:[29,162,42],t:'Birch login',s:'owner: Birch',c:6,k:'person'},
    cache:{at:[1,35,22],m:[2,24,42],t:'Cache',s:'',c:3},logs:{at:[77,35,22],m:[54,24,42],t:'Logs',s:'',c:10,k:'doc'},
    files:{at:[1,230,22],m:[2,310,42],t:'Files',s:'',c:7,k:'doc'},tuned:{at:[77,230,22],m:[54,310,42],t:'Tuned model',s:'',c:2}
  }
  const stores=['cache','logs','files','tuned']
  const wall=Kit.flow({note:'Invented example: the other places one firm’s words end up.',h:320,mh:410,nodes,links:stores.map(s=>['app',s]),steps:[
    {say:{cache:['owner in the key',.3],logs:['split by owner',.5],files:['owner checked',.7],tuned:['one per firm',.9]},mark:{cache:['ok',.3],logs:['ok',.5],files:['ok',.7],tuned:['ok',.9]},
     send:stores.map((b,i)=>({a:'app',b,t:'Birch only',c:6,from:i*.2,to:i*.2+.3}))}
  ]})
  const watch=Kit.mix([[map,0],[map,1],[map,2],[wall,0]])

  const NOTES=[
    {id:'A1',firm:'Alder',text:'Alder gives 8% off orders over 50 units.'},
    {id:'A2',firm:'Alder',boss:true,text:'Alder managers may go to 15% off to win a big order.'},
    {id:'A3',firm:'Alder',text:'Alder ships on Tuesdays and Fridays.'},
    {id:'A4',firm:'Alder',boss:true,text:'Alder pay review: budget is 3%.'},
    {id:'A5',firm:'Alder',text:'Alder returns are accepted for 30 days.'},
    {id:'B1',firm:'Birch',text:'Birch gives 5% off orders over 100 units.'},
    {id:'B2',firm:'Birch',boss:true,text:'Birch margin on big orders is 22%.'},
    {id:'B3',firm:'Birch',text:'Birch ships every weekday.'},
    {id:'B4',firm:'Birch',boss:true,text:'Birch pay review: budget is 4%.'},
    {id:'B5',firm:'Birch',text:'Birch returns are accepted for 14 days.'}
  ]
  // Made-up similarity scores, one per note, in the order above.
  const QS=[
    {t:'What discount do big orders get?',s:[.91,.93,.22,.18,.25,.89,.86,.20,.15,.24]},
    {t:'What is this year’s pay budget?',s:[.15,.21,.12,.94,.14,.13,.33,.11,.92,.10]}
  ]
  const WHO={as:{firm:'Alder',boss:false,t:'Alder staff'},am:{firm:'Alder',boss:true,t:'Alder manager'},bs:{firm:'Birch',boss:false,t:'Birch staff'}}
  const allowed=(n,w)=>n.firm===w.firm&&(!n.boss||w.boss)
  const top=(list,q)=>[...list].sort((a,b)=>QS[q].s[NOTES.indexOf(b)]-QS[q].s[NOTES.indexOf(a)]).slice(0,3)
  // What reaches the model. With the faulty cache, an Alder manager asked the same question a minute ago.
  // keyed: the cache key holds the firm and role, so the manager's answer is only reused for managers.
  function search(who,design,q,cache,keyed){
    const stale=!!cache&&!keyed&&who!=='am',first=stale?'am':who,w=WHO[first]
    let notes=design==='db'?top(NOTES.filter(n=>allowed(n,w)),q):top(NOTES,q)
    if(design==='after')notes=notes.filter(n=>allowed(n,w))
    return{notes,leaks:notes.filter(n=>!allowed(n,WHO[who])),cached:stale}
  }

  const WHY={none:'No filter: the closest notes win, whoever owns them.',
    ask:'The prompt says “only use your own firm’s notes”. The other notes are already in the prompt, and nothing forces the model to skip them.',
    after:'Search first, then throw out what isn’t allowed. Other firms’ notes used up places in the top 3, so you get fewer of your own.',
    db:'The database only searches notes this login may see, so all 3 places go to allowed notes.'}
  function tryIt(root){
    const u=Kit.ui(root,'Invented example: 10 notes and made-up scores. The search returns the top 3.')
    let who='bs',design='none',q=0,cache=false,keyed=false
    u.choice('Who is asking',Object.entries(WHO).map(([k,w])=>[k,w.t]),who,v=>{who=v;paint()})
    u.choice('Question',QS.map((x,i)=>[i,x.t]),0,v=>{q=v;paint()})
    u.choice('Design',[['none','No filter'],['ask','Asked nicely in the prompt'],['after','Filter after search'],['db','Filter in the database']],design,v=>{design=v;paint()})
    const row=u.row();u.toggle('Add an answer cache',false,v=>{cache=v;paint()},row)
    const kt=u.toggle('Put the owner (firm and role) in the cache key',false,v=>{keyed=v;paint()},row)
    const out=u.live()
    function paint(){
      kt.el.style.display=cache?'':'none'
      const r=search(who,design,q,cache,keyed),L=r.leaks.length
      out.innerHTML=`<p><b>${L?`Leak: ${L} note${L>1?'s':''} ${WHO[who].t} may not see.`:`No leak. ${r.notes.length} of 3 places filled.`}</b></p>`
        +(r.cached?`<p>The cache key is only the question. An Alder manager asked it a minute ago, so their answer is served to ${WHO[who].t}. No search and no filter ran.</p>`:`<p>${Kit.esc(WHY[design])}</p>`)
        +(cache&&!keyed&&who==='am'?'<p>This came from the cache, and it’s the manager’s own answer, so it looks fine. Ask as someone else.</p>':'')
        +(r.notes.length?r.notes.map(n=>Kit.card(`${n.id} · ${n.firm}${n.boss?' managers only':''}`,n.text,{c:r.leaks.includes(n)?8:6,mark:r.leaks.includes(n)?'bad':'ok'})).join(''):Kit.card('Nothing came back','The model has no notes to answer from.',{c:7}))
    }
    paint()
  }
  Kit.add('tenants',4,watch,tryIt);SCENES.tenants.math={search,NOTES}
})()
