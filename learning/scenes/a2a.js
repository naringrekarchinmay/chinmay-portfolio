// Agents talking to agents: a task moves through A2A states. The hotel agent and its messages are invented.
(()=>{
  const nodes={
    you:{at:[1,40,23],m:[2,40,42],t:'Your agent',s:'travel',c:3},
    hotel:{at:[76,40,21],m:[54,40,42],t:'Hotel agent',s:'someone else’s',c:2},
    card:{at:[38,30,24],m:[2,210,42],t:'Agent card',s:'what it can do, how to sign in',c:7,k:'doc'},
    task:{at:[38,210,24],m:[54,210,42],t:'Task',s:'not open yet',c:6}
  }
  const links=[['you','hotel'],['card','hotel'],['card','you'],['task','hotel']]
  const flow=Kit.flow({note:'Invented hotel agent. Card path and task states from A2A 1.0.',h:310,mh:330,nodes,links,steps:[
    {hot:['you','hotel'],hide:['card','task'],say:{you:'needs a room for 2 nights',hotel:'you can’t see inside'},send:[{a:'you',b:'hotel',t:'a room?',from:.1,to:.9}]},
    {hot:['card'],hide:['task'],say:{card:'/.well-known/ agent-card.json',you:['now knows how to ask',.9]},send:[{a:'card',b:'you',t:'read the card',c:7,from:.1,to:.85}]},
    {hot:['task'],say:{task:['submitted',.6]},send:[{a:'you',b:'hotel',t:'message',c:3,from:0,to:.45},{a:'hotel',b:'task',t:'opens a task',c:2,from:.5,to:.9}]}
  ]})
  const life=Kit.script({note:'The same task, hours later. Invented messages.',steps:[{sum:'The result of a finished task is called an artifact.',lines:[
    {who:'Task state',t:'working',c:6},
    {who:'Hotel agent',t:'input required: “Which dates?”',c:2,mark:'wait'},
    {who:'Your agent',t:'“12 to 14 January.”',c:3},
    {who:'Task state',t:'working',c:6},
    {who:'Task state',t:'completed, with an artifact: the booking',c:6,mark:'ok'},
    {who:'Or instead',t:'failed, cancelled or rejected',c:8}
  ]}]})
  const watch=Kit.mix([[flow,0],[flow,1],[flow,2],[life,0]])

  const ALLOWED={
    TASK_STATE_SUBMITTED:['TASK_STATE_WORKING','TASK_STATE_REJECTED','TASK_STATE_CANCELED'],
    TASK_STATE_WORKING:['TASK_STATE_INPUT_REQUIRED','TASK_STATE_COMPLETED','TASK_STATE_FAILED','TASK_STATE_CANCELED'],
    TASK_STATE_INPUT_REQUIRED:['TASK_STATE_WORKING','TASK_STATE_CANCELED']
  }
  // id: [button, from, to, who, message]
  const MOVES={
    start:['Start the task','SUBMITTED','WORKING','Hotel agent','I’m looking for a room.'],
    reject:['Reject it','SUBMITTED','REJECTED','Hotel agent','We don’t take requests like this.'],
    ask:['Ask for dates','WORKING','INPUT_REQUIRED','Hotel agent','Which dates do you want?'],
    dates:['Send the dates (you)','INPUT_REQUIRED','WORKING','Your agent','12 to 14 January.'],
    complete:['Complete it','WORKING','COMPLETED','Hotel agent','Done. The artifact is your booking confirmation.'],
    fail:['Fail it','WORKING','FAILED','Hotel agent','Our booking system returned an error.'],
    cancel:['Cancel it (you)',null,'CANCELED','Your agent','Please cancel this task.']
  }
  const full=s=>'TASK_STATE_'+s,can=(state,to)=>!!state&&(ALLOWED[full(state)]||[]).includes(full(to))
  const valid=(state,id)=>{const m=MOVES[id];return(!m[1]||m[1]===state)&&can(state,m[2])}
  const BOXES=['SUBMITTED','WORKING','COMPLETED','REJECTED','INPUT_REQUIRED','FAILED','CANCELED']
  const words=s=>s.toLowerCase().replace('_',' ').replace('canceled','cancelled') // TASK_STATE_CANCELED stays the code name

  function tryIt(root){
    if(document.head)document.head.insertAdjacentHTML('beforeend',`<style>.a2-map{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:10px}
.a2-map div{border:1.4px solid var(--line);border-radius:9px;padding:8px;text-align:center;font-size:16px;line-height:1.3;color:var(--soft);min-height:62px;display:flex;flex-direction:column;justify-content:center}
.a2-map div:nth-child(7){grid-column:2}
.a2-map small{font-size:15px}
.a2-map .a2-been{color:var(--text);border-color:var(--c6)}
.a2-map .a2-next{border:2px dashed var(--act);color:var(--text)}
.a2-map .a2-now{color:var(--act-ink);background:var(--act);border-color:var(--act);font-weight:700}
@media(max-width:600px){.a2-map{grid-template-columns:repeat(2,minmax(0,1fr))}.a2-map div:nth-child(7){grid-column:auto}}</style>`)
    const u=Kit.ui(root,'Simulation with an invented hotel agent. The allowed moves follow this lesson’s table.')
    let state=null,log=[]
    const map=u.div('a2-map')
    const top=u.row(),send=u.button('Send “Book a room for 2 nights”',()=>{state='SUBMITTED';log=[['Your agent','Book a room for 2 nights.','SUBMITTED']];paint()},top,true)
    u.button('New task',()=>{state=null;log=[];paint()},top)
    u.head('What happens next?')
    const row=u.row(),buttons=Object.entries(MOVES).map(([id,m])=>[id,u.button(m[0],()=>{if(!valid(state,id))return;state=m[2];log.push([m[3],m[4],state]);paint()},row)])
    const out=u.live()
    function paint(){
      const been=log.map(l=>l[2])
      map.innerHTML=BOXES.map(s=>{const now=s===state,next=state?can(state,s):s==='SUBMITTED'
        return`<div class="${now?'a2-now':next?'a2-next':been.includes(s)?'a2-been':''}">${words(s)}<small>${now?'now':next?'can come next':''}</small></div>`}).join('')
      send.disabled=!!state;buttons.forEach(([id,b])=>b.disabled=!valid(state,id))
      const ended=state&&!ALLOWED[full(state)]
      out.innerHTML=(state?`<p>${ended?`<b>The task is ${words(state)}. It has ended and takes no more messages.</b>`:`State: <b>${words(state)}</b>`}</p>`:'<p>No task yet. Send the request to open one.</p>')
        +log.map(([who,text,s])=>Kit.card(who+' · '+full(s),text,{c:who==='Your agent'?3:2})).reverse().join('')
    }
    paint()
  }
  Kit.add('a2a',4,watch,tryIt);SCENES.a2a.math={ALLOWED,can,valid}
})()
