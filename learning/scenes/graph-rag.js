// Graph and agentic RAG: follow hand-made links between notes, then a scripted agent search. Note texts are in data/ch5.js.
(()=>{
  // x is a column (0 to 2) and y a row, for the try panel. Links were chosen by us.
  const NODES={d12:['Sick leave',0,0],d23:['Accidents at work',1,0],d22:['Test rides',2,0],d17:['Closing the shop',0,1],d15:['Bike loan scheme',1,1],d3:['Helmet returns',2,1],d16:['Opening the shop',0,2],d18:['Theft from the shop',1,2]}
  const LINKS=[['d22','d23'],['d23','d12'],['d22','d3'],['d22','d15'],['d15','d17'],['d17','d16'],['d17','d18'],['d16','d18']]
  const NEED=['d22','d23','d12'],Q='Which staff rules apply after an accident on a test ride?'
  // Breadth-first: {id: hops from start}, up to `depth`.
  function reach(start,depth,links=LINKS){
    const seen={[start]:0};let edge=[start]
    for(let h=1;h<=depth;h++){
      const next=[]
      for(const n of edge)for(const[a,b]of links){const o=a===n?b:b===n?a:null;if(o&&!(o in seen)){seen[o]=h;next.push(o)}}
      edge=next
    }
    return seen
  }
  const SEARCHES=[
    {q:'test ride rules',id:'d22',gap:'Nothing here about an accident. Search again.'},
    {q:'what to do after an accident at work',id:'d23',gap:'What if a staff member is hurt and can’t work? Search again.'},
    {q:'sick leave after an injury',id:'d12',gap:''}
  ]
  const agent=max=>({used:SEARCHES.slice(0,max),enough:max>=SEARCHES.length})

  const small=(id,at,m,extra={})=>({at,m,t:NODES[id][0],c:NEED.includes(id)?6:1,k:'doc',...extra})
  const watch=root=>{
    // One drawing for steps 1 to 3: the question and its three notes, then the graph of all eight.
    const FIRST=['q','n22','n23','n12'],GRAPH=[...Object.keys(NODES),'sum']
    const graph=Kit.flow({note:'Invented handbook notes. We chose the links and judged which notes are needed. A real system has a model pull links out.',h:420,mh:650,
      nodes:{
        d12:small('d12',[1,40,21],[2,24,42]),d23:small('d23',[38,40,21],[54,24,42]),d22:small('d22',[75,40,21],[54,148,42]),
        d17:small('d17',[1,170,21],[2,272,42]),d15:small('d15',[38,170,21],[54,272,42]),d3:small('d3',[75,170,21],[2,148,42]),
        d16:small('d16',[1,305,21],[2,396,42]),d18:small('d18',[38,305,21],[54,396,42]),
        sum:{at:[71,290,26],m:[10,525,78],t:'Group summary',s:'“locking up, the till, theft” (written by us)',c:7},
        q:{at:[22,50,56],m:[6,40,86],t:'Question',s:`“${Q}”`,c:10,k:'person'},
        n22:small('d22',[1,270,27],[2,240,42],{s:'keep a photo ID, lend a helmet'}),
        n23:small('d23',[36,270,27],[54,240,42],{s:'first aid, accident book'}),
        n12:small('d12',[71,270,27],[28,440,44],{s:'message your manager'})},
      links:[...LINKS,['d18','sum'],['q','n22'],['q','n23'],['q','n12']],
      steps:[
        {hide:GRAPH,mark:{n22:['ok',.3],n23:['ok',.6],n12:['ok',.9]},hot:['q'],send:[{a:'q',b:'n22',t:'1 of 3'},{a:'q',b:'n23',t:'2 of 3'},{a:'q',b:'n12',t:'3 of 3'}]},
        {ms:2800,hide:['sum',...FIRST],dim:['d16','d18'],hot:['d22'],say:{d22:'start here',d23:['1 hop',.45],d15:['1 hop',.45],d3:['1 hop',.45],d12:['2 hops',.9],d17:['2 hops',.9]},mark:{d22:['ok',.1],d23:['ok',.45],d12:['ok',.9]},
          send:[{a:'d22',b:'d23',t:'hop 1',c:6,from:0,to:.45},{a:'d22',b:'d3',t:'hop 1',c:1,from:0,to:.45},{a:'d22',b:'d15',t:'hop 1',c:1,from:0,to:.45},{a:'d23',b:'d12',t:'hop 2',c:6,from:.5,to:.9},{a:'d15',b:'d17',t:'hop 2',c:1,from:.5,to:.9}]},
        {hide:FIRST,hot:['d16','d17','d18'],dim:['d12','d23','d22','d15','d3'],mark:{sum:['ok',.85]},send:[{a:'d16',b:'d18',t:'linked',c:7,from:0,to:.3},{a:'d17',b:'d18',t:'linked',c:7,from:.1,to:.45},{a:'d18',b:'sum',t:'summary',c:7,from:.5,to:.9}]}
      ]})
    const script=Kit.script({note:'Scripted example of an agent. No model ran here.',steps:[{lines:[
      {who:'Question',t:Q,c:10},
      ...SEARCHES.flatMap((s,i)=>[{who:`Search ${i+1}`,t:`“${s.q}” finds ${NODES[s.id][0]}`,c:6,mark:'ok'},...(s.gap?[{who:'Model',t:s.gap,c:2,mark:'wait'}]:[])]),
      {who:'Model',t:'I have enough to answer.',c:2,mark:'ok'}],sum:'Each search depends on what the last one found.'}]})
    return Kit.mix([[graph,0],[graph,1],[graph,2],[script,0]])(root)
  }

  function tryIt(root){
    const D=CH5,text=id=>D.docs.find(d=>d.id===id).text,words=ids=>ids.reduce((n,id)=>n+text(id).split(/\s+/).length,0)
    const u=Kit.ui(root,'8 notes from the invented handbook. The links were chosen by us, and no model runs here.')
    let start='d22',hops=1,max=4,step=0
    u.head('Walk the links')
    u.choice('Start note',Object.entries(NODES).map(([id,n])=>[id,n[0]]),start,v=>{start=v;paint()})
    u.slider('Hops to follow',{min:0,max:2,value:hops},v=>{hops=v;paint()})
    const out=u.live()
    const X=c=>16+c*34,Y=r=>34+r*96
    function paint(){
      const got=reach(start,hops),ids=Object.keys(got),all=words(Object.keys(NODES))
      out.innerHTML=`<div class="gr-map"><svg aria-hidden="true">${LINKS.map(([a,b])=>`<line class="${a in got&&b in got?'on':''}" x1="${X(NODES[a][1])}%" y1="${Y(NODES[a][2])}" x2="${X(NODES[b][1])}%" y2="${Y(NODES[b][2])}"/>`).join('')}</svg>${Object.entries(NODES).map(([id,[t,c,r]])=>`<div class="${id in got?'on':''}" style="left:${X(c)}%;top:${Y(r)}px"><b>${t}</b>${id in got?`<span>${got[id]?got[id]+' hop'+(got[id]>1?'s':''):'start'}</span>`:''}</div>`).join('')}</div>`
        +`<p><b>${ids.length} note${ids.length>1?'s':''} gathered, ${words(ids)} words of note text to send.</b> All 8 would be ${all} words.</p>`
        +Kit.bar('Words sent',words(ids),all,`${words(ids)} of ${all}`,6)
        +`<p>The accident question needs Test rides, Accidents at work and Sick leave. You have ${NEED.filter(n=>n in got).length} of 3.</p>`
        +ids.map(id=>Kit.card(NODES[id][0],text(id),{c:NEED.includes(id)?6:1})).join('')
    }
    u.head('Watch an agent search (scripted)')
    u.slider('Most searches allowed',{min:1,max:4,value:max},v=>{max=v;step=0;show()})
    const row=u.row(),next=u.button('Next search',()=>{step++;show()},row,true);u.button('Start again',()=>{step=0;show()},row)
    const log=u.live()
    function show(){
      const{used,enough}=agent(max),done=step>=used.length
      next.disabled=done
      let h=Kit.card('Question',Q,{c:10})+used.slice(0,step).map((s,i)=>Kit.card(`Search ${i+1}: “${s.q}”`,`${NODES[s.id][0]}: ${text(s.id)}`,{c:6})+(s.gap?Kit.card('Model notices a gap',s.gap,{c:2,mark:'wait'}):'')).join('')
      if(!done)h+=`<p>${step} of ${max} allowed searches used.</p>`
      else h+=enough?Kit.card('Stops: it has enough',`3 searches used. It answers from all three notes: check ID and lend a helmet on test rides, give first aid and record the accident the same day, tell the owner if anyone went to hospital, and message the manager if too ill to work.`,{c:3,mark:'ok'})
        :Kit.card('Stopped by the limit, before it had enough',`${used.length} of 3 needed searches done. An answer now would have gaps: nothing from ${SEARCHES.slice(max).map(s=>NODES[s.id][0]).join(' or ')}.`,{c:8,mark:'bad'})
      log.innerHTML=h
    }
    paint();show()
  }
  Kit.add('graph-rag',4,watch,tryIt);SCENES['graph-rag'].math={reach,agent,NODES,LINKS}
  document.head?.insertAdjacentHTML('beforeend',`<style>
.gr-map{position:relative;height:260px}
.gr-map svg{position:absolute;inset:0;width:100%;height:100%}
.gr-map line{stroke:#46507a;stroke-width:1.6}.gr-map line.on{stroke:var(--c6);stroke-width:3}
.gr-map div{position:absolute;transform:translate(-50%,-50%);width:30%;min-height:62px;display:flex;flex-direction:column;justify-content:center;text-align:center;line-height:1.2;font-size:15px;padding:4px;border-radius:9px;border:1.4px solid #46507a;background:var(--panel)}
.gr-map div.on{border-color:var(--c6);background:color-mix(in srgb,var(--c6) 24%,var(--panel))}
.gr-map span{color:var(--soft)}
</style>`)
})()
