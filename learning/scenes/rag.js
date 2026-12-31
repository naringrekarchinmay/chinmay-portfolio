// The whole RAG pipeline. Notes, scores and replies are recorded in data/ch5.js.
(()=>{
  const nodes={
    user:{at:[1,30,21],m:[2,24,42],t:'Staff member',s:'',c:10,k:'person'},
    app:{at:[38,30,21],m:[2,190,42],t:'Your code',c:3},
    model:{at:[75,30,21],m:[54,24,42],t:'Model',s:'never saw the handbook',c:2},
    book:{at:[1,240,21],m:[2,356,42],t:'Handbook',s:'invented bike shop',c:7,k:'doc'},
    embed:{at:[38,240,21],m:[54,190,42],t:'Embedding model',s:'text to numbers',c:5},
    store:{at:[75,240,21],m:[54,356,42],t:'Note store',s:'',c:6,k:'db'}
  }
  const links=[['user','app'],['app','model'],['app','embed'],['book','embed'],['embed','store'],['app','store']]
  const watch=Kit.flow({note:'The shop and its handbook are invented. The replies are recorded from Qwen3.5 9B.',h:345,mh:480,nodes,links,steps:[
    {ms:2400,hide:['book','embed','store'],hot:['model'],say:{user:'“time off after having a baby”',model:['only general advice: “depending on your location…”',.85]},mark:{model:['bad',.85]},
      send:[{a:'user',b:'app',t:'question',from:0,to:.3},{a:'app',b:'model',t:'question',c:10,from:.3,to:.6},{a:'model',b:'app',t:'a general guide',from:.62,to:.9}]},
    {ms:2400,dim:['user','model','app'],hot:['store'],say:{book:'cut into 28 short notes',store:['28 notes, each with its vector',.8]},mark:{store:['ok',.85]},
      send:[{a:'book',b:'embed',t:'28 notes',from:0,to:.45},{a:'embed',b:'store',t:'28 vectors',from:.45,to:.85}]},
    {ms:2600,dim:['model','book'],hot:['embed','store'],say:{user:'“time off after having a baby”',store:['finds the 3 closest',.75]},
      send:[{a:'user',b:'app',t:'question',from:0,to:.2},{a:'app',b:'embed',t:'question',from:.2,to:.4},{a:'embed',b:'store',t:'vector',from:.4,to:.65},{a:'store',b:'app',t:'3 notes',from:.7,to:.95}]},
    {ms:2600,dim:['book','embed','store'],hot:['model'],say:{app:'prompt = rules + 3 notes + question',model:'answers from the notes',user:['“16 weeks at full pay [1]”',.9]},mark:{model:['ok',.6]},
      send:[{a:'app',b:'model',t:'notes, question',c:6,from:0,to:.35},{a:'model',b:'app',t:'answer [1]',from:.4,to:.65},{a:'app',b:'user',t:'answer [1]',c:2,from:.65,to:.9}]}
  ]})

  const SYS='Answer using only the numbered notes. After each fact put its note number in square brackets, such as [2]. If the notes do not answer the question, say so. At most two sentences.'
  const doc=(D,id)=>D.docs.find(d=>d.id===id)
  // Exactly the text that was recorded: the system message, then the notes and the question.
  const prompt=(D,r)=>`${SYS}\n\n${r.ids.map((id,i)=>{const d=doc(D,id);return`[${i+1}] ${d.title} (${d.year}): ${d.text}`}).join('\n')}\n\nQuestion: ${r.q}`
  const LABEL=['Bring a bike back? (first set, 2023 policy left out)','Time off after having a baby?','Bring a bike back? (second set, top 3 by similarity)','Do you sell electric scooters?','Ridden 80 km, and a lost gift card?']
  const SAY=['We left the 2023 policy out of this set, though it scored highest. One of the three notes was about borrowing demo bikes. It isn’t about customer returns, yet the answer opens with it. A near miss can pull an answer off course.',
    'Without notes the model starts a general guide about laws in other places. With notes it gives this shop’s rule.',
    'This time the old 2023 policy came along. The reply gives both rules and doesn’t say which is current.',
    'The notes don’t cover scooters, and the reply says so. The instruction asked for that, though a model won’t always obey.',
    'Two facts from two notes, each with its number, so you can check them.']

  function tryIt(root){
    const D=CH5,u=Kit.ui(root,'Real notes, prompt and replies, recorded from Qwen3.5 9B. The shop and handbook are invented.')
    let at=1,stage=1
    u.choice('Question',LABEL.map((t,i)=>[i,t]),at,v=>{at=v;stage=1;paint()})
    const row=u.row()
    const btns=['1. Find notes','2. Build the prompt','3. Ask'].map((t,i)=>u.button(t,()=>{stage=i+1;paint()},row,i===2))
    const out=u.live()
    function paint(){
      const r=D.rag[at],q=D.qs.find(x=>x.q===r.q)
      btns.forEach((b,i)=>b.setAttribute('aria-pressed',String(stage===i+1)))
      let h=`<h3 class="k-h">Notes found for “${Kit.esc(r.q)}”</h3>`+r.ids.map((id,i)=>{const d=doc(D,id),score=q?` · similarity ${q.cos[D.docs.indexOf(d)].toFixed(3)}`:''
        return Kit.card(`[${i+1}] ${d.title} (${d.year})${score}`,d.text,{c:6})}).join('')
      if(stage>1)h+=`<h3 class="k-h">The prompt that was sent</h3>`+Kit.card('Rules, then the notes, then the question',prompt(D,r),{c:3,mono:true})
      if(stage>2)h+=`<h3 class="k-h">The two recorded replies</h3><div class="k-two">${Kit.card('No notes (limited to 110 tokens)',r.plain.replace(/\*\*|###? /g,'')+(/[.?!]$/.test(r.plain.trim())?'':' …'),{c:8})}${Kit.card('With the notes',r.a,{c:2})}</div><p><b>What to notice:</b> ${Kit.esc(SAY[at])}</p>`
      out.innerHTML=h
    }
    paint()
  }
  Kit.add('rag',4,watch,tryIt);SCENES.rag.math={prompt}
})()
