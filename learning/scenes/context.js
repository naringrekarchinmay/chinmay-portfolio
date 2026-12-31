// Choosing what the model sees: eight shop notes, one question. Replies and token counts are recorded in CH3.context.
(()=>{
  const OLD=0,NOW=1,ALL=[0,1,2,3,4,5,6,7]
  // The five recorded set-ups, in the order of CH3.context.runs. Single notes were sent with titles.
  const SETUPS=[{notes:ALL,titles:false,mark:'bad',why:'Wrong. It says yes, although 20 days is past the 14 day limit.'},
    {notes:ALL,titles:true,mark:'ok',why:'Right: no refund, and no shipping back.'},
    {notes:[NOW],titles:true,mark:'ok',why:'Right, with far fewer tokens.'},
    {notes:[OLD],titles:true,mark:'bad',why:'Wrong. It trusted the only policy it was given, and that one is out of date.'},
    {notes:[],titles:null,mark:'wait',why:'It happens to say no, but it never saw a policy. This one was asked without the “use only the notes” instruction.'}]
  const match=(notes,titles)=>SETUPS.findIndex(s=>String(s.notes)===String(notes)&&(!notes.length||s.titles===titles))
  function warnings(notes,titles){
    const w=[],old=notes.includes(OLD),now=notes.includes(NOW),pad=notes.filter(i=>i>NOW).length
    if(old&&now)w.push([titles?'Two refund policies disagree. Only the dates say which one counts.':'Two refund policies disagree, and without dates nothing says which one counts.',titles?7:8])
    if(!now)w.push([old?'The current policy is missing and the old one is in. The model has a stale fact.':'No refund policy is in, so the model can only guess.',8])
    if(pad)w.push([`${pad} ${pad===1?'note has':'notes have'} nothing to do with this refund. You pay to send ${pad===1?'it':'them'}.`,7])
    return w
  }
  // Rough count: about four characters to a token, plus the instruction and message wrappers.
  const estimate=(docs,q,notes,titles)=>Math.round(notes.reduce((n,i)=>n+(docs[i][1]+(titles?`[${docs[i][0]}] `:'')).length+1,q.length+(notes.length?90:60))/4)+(notes.length?15:10)

  let spec
  const watch=root=>{
    const {docs,q,runs}=CH3.context,note=(i,titles,x={})=>({who:'Note',t:(titles?`[${docs[i][0]}] `:'')+docs[i][1],c:!titles?9:i===OLD?8:i===NOW?6:9,...x})
    const rest=x=>({who:'6 more',t:'Glaze care, warehouse rota, wholesale terms and so on',c:9,...x})
    const reply=(r,mark)=>({who:'Model',t:runs[r].a,c:2,mark})
    spec=spec||Kit.script({note:'Replies recorded from Qwen3.5 9B. The shop and its notes are made up.',steps:[
      {lines:[{who:'8 notes',t:docs.map(d=>d[0]).join('\n'),c:9},{who:'Customer',t:q,c:10}],sum:'Which of these should the model see?'},
      {lines:[note(OLD,false),note(NOW,false),rest(),reply(0,'bad')],sum:`Everything, no titles: ${runs[0].tokens} tokens, wrong answer.`},
      {lines:[note(OLD,true),note(NOW,true),rest(),reply(1,'ok')],sum:`Titles and dates added: ${runs[1].tokens} tokens, right answer.`},
      {keep:0,lines:[note(OLD,true,{out:true}),note(NOW,true),rest({out:true}),reply(2,'ok')],sum:`Only the note that matters: ${runs[2].tokens} tokens, still right.`}
    ]})
    return spec(root)
  }

  function tryIt(root){
    const {docs,q,runs}=CH3.context,u=Kit.ui(root,'A made-up shop. Replies are shown only for the five set-ups recorded from Qwen3.5 9B.')
    u.div('').innerHTML=Kit.card('The customer asks',q,{c:10})
    u.head('Notes to send')
    const grid=u.div('k-two'),picks=new Set(ALL);let titles=false
    const boxes=docs.map((d,i)=>{const cell=u.div('',grid);const t=u.toggle(d[0],true,v=>{v?picks.add(i):picks.delete(i);paint()},cell)
      if(i<=NOW)u.div('k-note',cell).textContent=d[1];return t})
    const tt=u.toggle('Send titles and dates with the notes',titles,v=>{titles=v;paint()})
    u.head('Recorded set-ups')
    const row=u.row()
    SETUPS.forEach((s,r)=>u.button(runs[r].name[0].toUpperCase()+runs[r].name.slice(1),()=>{picks.clear();s.notes.forEach(i=>picks.add(i));boxes.forEach((b,i)=>b.set(picks.has(i)));if(s.titles!==null)tt.set(titles=s.titles);paint()},row))
    const out=u.live()
    function paint(){
      const notes=ALL.filter(i=>picks.has(i)),r=match(notes,titles),run=runs[r],S=SETUPS[r]
      const near=!run&&SETUPS.findIndex(s=>s.titles!==null&&String(s.notes)===String(notes))
      const facts=[[notes.includes(NOW),'14 day limit, from delivery'],[notes.includes(NOW),'Shipping is not refunded'],[notes.includes(OLD),'Old rule: 30 days, shipping refunded']]
      out.innerHTML=(run?Kit.card('Recorded reply',run.a,{c:2,mark:S.mark})+`<p>${Kit.esc(S.why)}</p>`
          :Kit.card('Not recorded',near!==false&&near>=0?`These notes were recorded with titles ${SETUPS[near].titles?'on':'off'}. Switch “Send titles and dates with the notes” to see the reply.`:'Nobody ran the model with exactly this choice, so there is no reply to show. Try a recorded set-up.',{c:9}))
        +`<p><strong>Facts the model would have:</strong><br>${facts.filter(f=>f[0]).map(f=>Kit.pill(f[1],f[1].startsWith('Old')?8:6)).join('')||Kit.pill('nothing about refunds',8)}</p>`
        +warnings(notes,titles).map(([t,c])=>Kit.card('',t,{c,mark:c===8?'bad':'wait'})).join('')
        +Kit.bar(run?'Tokens in (recorded)':'Tokens in (rough estimate)',run?run.tokens:estimate(docs,q,notes,titles),runs[1].tokens,(run?'':'about ')+(run?run.tokens:estimate(docs,q,notes,titles)),3)
    }
    paint()
  }
  Kit.add('context',4,watch,tryIt);SCENES.context.math={match,warnings,estimate}
})()
