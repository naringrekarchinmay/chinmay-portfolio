// Memory: messages sent again inside a chat, stored facts across chats. Facts and replies are recorded in data/ch7.js.
(()=>{
  const nodes={
    lena:{at:[1,30,21],m:[2,30,42],t:'Lena',s:'',c:10,k:'person'},
    prompt:{at:[38,30,23],m:[54,30,42],t:'Prompt',s:'',c:3,k:'doc'},
    model:{at:[77,30,20],m:[54,245,42],t:'Model',s:'',c:2},
    store:{at:[38,225,23],m:[2,245,42],t:'Memory store',s:'empty',c:6,k:'db'}}
  const watch=Kit.flow({note:'Lena is invented. Facts and replies recorded with Qwen3.5 9B.',h:330,mh:410,nodes,links:[['lena','prompt'],['prompt','model'],['store','prompt'],['model','store']],steps:[
    {hide:['store'],hot:['prompt'],say:{lena:'new message',prompt:['all earlier messages + the new one',.4],model:['can refer back to any of them',.85]},send:[{a:'lena',b:'prompt',t:'message',from:0,to:.4},{a:'prompt',b:'model',t:'whole chat',from:.45,to:.85}]},
    {hot:['prompt'],cut:[['store','prompt']],say:{lena:'“what tyre pressure?”',prompt:['only that question',.45],model:['long answer, assumes a car',.9]},mark:{model:['bad',.9]},send:[{a:'lena',b:'prompt',t:'new chat',from:0,to:.45},{a:'prompt',b:'model',t:'question',from:.5,to:.9}]},
    {hot:['store','model'],dim:['lena'],say:{prompt:'the finished chat',model:['keeps what’s lasting, drops the rain',.45],store:['name; Tue and Thu; short answers; metric',.95]},mark:{store:['ok',.95]},send:[{a:'prompt',b:'model',t:'pick facts',from:0,to:.45},{a:'model',b:'store',t:'4 facts',c:6,from:.55,to:.95}]},
    {ms:3000,hot:['store','prompt'],say:{model:['answers from what it was sent',.7],store:'4 facts',lena:['short, in bar. Still about a car.',.95],prompt:['4 facts + “what tyre pressure?”',.55]},mark:{lena:['wait',.95]},send:[{a:'lena',b:'prompt',t:'question',from:0,to:.25},{a:'store',b:'prompt',t:'facts',from:.3,to:.55},{a:'prompt',b:'model',t:'both',from:.55,to:.7},{a:'model',b:'prompt',t:'answer',c:2,from:.7,to:.82},{a:'prompt',b:'lena',t:'answer',c:2,from:.82,to:.95}]}
  ]})

  // What would be sent with the new question. The exact wording of the prompt wasn't recorded.
  const prompt=(facts,q)=>(facts.length?'Facts about the user:\n'+facts.map(f=>'- '+f).join('\n')+'\n\n':'')+'user: '+q
  const recorded=(M,n,all)=>n===0?M.without:n===all?M.with:null
  // Made-up conflict: an old fact meets a new one. Returns what a lookup about workshop days would give.
  const OLD={t:'User runs workshops on Tuesdays and Thursdays.',date:'4 January 2027'},NEW={t:'User runs workshops on Mondays.',date:'11 January 2027'}
  const lookup=mode=>mode==='both'?[OLD,NEW]:mode==='replace'?[NEW]:mode==='dates'?[NEW,OLD]:[]

  function tryIt(root){
    const M=CH7.memory,facts=JSON.parse(M.facts)
    const u=Kit.ui(root,'Lena’s chat is invented. The four facts and the replies were recorded from Qwen3.5 9B.')
    u.head('Her first chat')
    const chat=u.div('me-chat');chat.innerHTML=M.chat.split('\n').map(l=>{const[who,...t]=l.split(': ');return`<p class="me-${who}"><b>${who==='user'?'Lena':'Assistant'}</b>${Kit.esc(t.join(': '))}</p>`}).join('')
    u.head('Facts to store')
    const keep=facts.map(()=>true),list=u.div('me-facts')
    const boxes=facts.map((f,i)=>u.toggle(f,true,v=>{keep[i]=v;asked=false;paint()},list))
    let asked=false
    const row=u.row();u.button('Ask the new question',()=>{asked=true;paint()},row,true)
    u.button('Forget me',()=>{keep.fill(false);boxes.forEach(b=>b.set(false));asked=false;mode='';ch.set('');paint();clash()},row)
    const out=u.live()
    function paint(){
      const got=facts.filter((_,i)=>keep[i]),r=recorded(M,got.length,facts.length)
      let h=Kit.card(`What would be sent: ${got.length} of ${facts.length} facts, then the new question`,prompt(got,M.q),{c:3,mono:true})
      if(asked)h+=r===null?Kit.card('No reply recorded','We recorded replies only for no memory and for all four facts. This prompt was never sent to the model.',{c:7})
        :Kit.card(got.length?'Recorded reply, with all four facts':'Recorded reply, with no memory'+' (the recording is cut off)',r,{c:2})
          +`<p>${got.length?'Short and in bar, but it still assumes a car. She runs a bike workshop, and the stored fact only says “workshops”.':'Long, not in her units, and it assumes a car.'}</p>`
      out.innerHTML=h
    }
    u.head('Conflict test (made up)')
    u.div('k-note').textContent='A week later Lena says: “I’ve moved to Mondays.” What should the store do?'
    let mode='both'
    const ch=u.choice('Store rule',[['both','Keep both'],['replace','Replace'],['dates','Keep with dates']],mode,v=>{mode=v;clash()})
    const o=u.live()
    function clash(){
      const got=lookup(mode)
      o.innerHTML=`<p><strong>A lookup for “workshop days” returns ${got.length===0?'nothing':got.length===1?'1 fact':got.length+' facts'}.</strong></p>`
        +got.map((f,i)=>Kit.card(mode==='dates'?`${f.date}: ${i?'older, kept as history':'newest, so use this'}`:'',f.t,mode==='replace'?{c:6,mark:'ok'}:mode==='dates'?{c:i?7:6,mark:i?'':'ok'}:{c:8})).join('')
        +`<p>${{both:'Both match and nothing says which is current. The model has to guess.',replace:'The answer is clear, but the store can no longer say what the days used to be.',dates:'The date settles it, and the old days are still there if anyone asks. The dates are invented.'}[mode]||'Everything was forgotten. Pick a rule to run the test again.'}</p>`
    }
    paint();clash()
  }
  Kit.add('memory',4,watch,tryIt);SCENES.memory.math={prompt,recorded,lookup}
  document.head?.insertAdjacentHTML('beforeend',`<style>
.lesson .me-chat p{margin:0 0 6px;padding:7px 12px;border-radius:9px;border:1.4px solid var(--line);font-size:16px;line-height:1.4;max-width:88%}
.lesson .me-chat p.me-user{border-color:var(--c10);background:color-mix(in srgb,var(--c10) 10%,transparent)}
.lesson .me-chat p.me-assistant{margin-left:auto}
.me-chat b{display:block;font-size:15px;color:var(--soft)}
.me-facts{display:grid;gap:4px}
</style>`)
})()
