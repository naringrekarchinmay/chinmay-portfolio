// Choosing a framework, or none. The chooser's rules are our own rule of thumb.
(()=>{
  const nodes={
    model:{at:[1,150,22],m:[2,135,42],t:'Model',s:'asks for a tool',c:2},
    code:{at:[39,150,22],m:[54,135,42],t:'Your code',s:'runs the loop',c:3},
    tool:{at:[77,150,20],m:[54,250,42],t:'Tool',s:'does the work',c:6},
    state:{at:[1,30,22],m:[2,26,42],t:'Saved state',c:5},
    retry:{at:[39,30,22],m:[54,26,42],t:'Retries',c:5},
    stream:{at:[77,30,20],m:[2,250,42],t:'Streaming',c:5},
    trace:{at:[18,270,24],m:[2,350,42],t:'Tracing',c:5},
    pause:{at:[60,270,24],m:[54,350,42],t:'Approval pause',c:5},
    hidden:{at:[1,30,22],m:[2,26,42],t:'Hidden prompt',s:'what is it told?',c:8},
    update:{at:[39,30,22],m:[54,26,42],t:'Updates',s:'change behaviour',c:8},
    learn:{at:[77,30,20],m:[2,250,42],t:'More to learn',s:'before you debug',c:8}
  }
  const EXTRA=['state','retry','stream','trace','pause'],COST=['hidden','update','learn']
  const links=[['model','code'],['code','tool'],['state','code'],['retry','code'],['stream','code'],['trace','code'],['pause','code'],['hidden','code'],['update','code'],['learn','code']]
  const loop=[{a:'model',b:'code',t:'tool request',c:2,from:0,to:.33},{a:'code',b:'tool',t:'run it',c:3,from:.33,to:.66},{a:'code',b:'model',t:'result',c:6,from:.66,to:1}]
  const watch=Kit.flow({note:'The loop, then what a framework puts around it.',h:350,mh:430,nodes,links,steps:[
    {hot:['code'],hide:[...EXTRA,...COST],send:loop},
    {hot:EXTRA,hide:COST,say:{code:'the same loop inside'}},
    {hot:COST,hide:EXTRA,say:{code:'the same loop inside'}},
    {hot:['code','state'],hide:[...COST,'retry','stream','trace','pause'],say:{code:'start with a plain loop',state:['added: the job must survive a crash',.5]},send:loop}
  ]})

  const NEEDS={
    few:['One or two tools','plain','A short loop handles one or two tools.'],
    long:['Long jobs that must survive crashes','flow','Progress has to be saved and resumed after a crash. A workflow engine is built for that.'],
    approval:['Human approval','graph','Waiting for a person means saving the state and carrying on later. A graph framework can pause at a step.'],
    agents:['Several agents','sdk','Our rule: when agents pass work to each other, start with an agent SDK.'],
    tracing:['A team that needs shared tracing','sdk','Our rule: when a team reads the same traces, start with an agent SDK.'],
    prompt:['Full control of the prompt','plain','In a plain loop you write every message yourself.'],
    quick:['Quick experiment','plain','A plain loop is the shortest way to try an idea.']
  }
  const OPTS={
    plain:['Plain loop with the model’s SDK','Set a limit on rounds, so a stuck loop stops.'],
    sdk:['An agent SDK','Read the prompt it sends to the model, and check it again after each update.'],
    graph:['A graph framework','Keep your tools as plain functions, so they still work if you leave the graph.'],
    flow:['A workflow engine','A step may run again after a crash, so payments and emails must be safe to repeat.']
  }
  const RANK=['plain','sdk','graph','flow'] // the most demanding need ticked wins
  function choose(needs){
    const pick=needs.reduce((p,n)=>RANK.indexOf(NEEDS[n][1])>RANK.indexOf(p)?NEEDS[n][1]:p,'plain')
    const why=needs.map(n=>({need:NEEDS[n][0],text:NEEDS[n][2],points:NEEDS[n][1],decided:NEEDS[n][1]===pick}))
    let watch=OPTS[pick][1]
    if(pick!=='plain'&&needs.includes('prompt'))watch='You want full control of the prompt, so read what this option sends to the model before you commit.'
    return{pick,name:OPTS[pick][0],why,watch}
  }

  function tryIt(root){
    if(document.head)document.head.insertAdjacentHTML('beforeend',`<style>.fw-ladder{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:8px;align-items:end}
.fw-ladder div{border:1.4px solid var(--line);border-radius:9px;padding:10px;font-size:16px;line-height:1.3;min-height:72px;opacity:.5}
.fw-ladder div:nth-child(2){min-height:92px}.fw-ladder div:nth-child(3){min-height:112px}.fw-ladder div:nth-child(4){min-height:132px}
.fw-ladder .fw-on{opacity:1;border-color:var(--act);background:rgba(255,196,107,.16);font-weight:700}
@media(max-width:600px){.fw-ladder{grid-template-columns:minmax(0,1fr)}.fw-ladder div{min-height:0!important;padding:8px 12px}}</style>`)
    const u=Kit.ui(root,'A rule of thumb. The rules are ours, not a ranking of products.'),on=new Set
    const row=u.row()
    Object.entries(NEEDS).forEach(([id,n])=>u.toggle(n[0],false,v=>{v?on.add(id):on.delete(id);paint()},row))
    const out=u.live()
    function paint(){
      const r=choose(Object.keys(NEEDS).filter(n=>on.has(n)))
      out.innerHTML=`<div class="fw-ladder">${RANK.map(o=>`<div class="${o===r.pick?'fw-on':''}">${Kit.esc(OPTS[o][0])}</div>`).join('')}</div><p><b>Start with: ${Kit.esc(r.name.replace(/^A/,'a').replace(/^P/,'p'))}.</b></p>`
        +(r.why.length?r.why.map(w=>Kit.card(w.need+(w.decided?' (decided it)':w.points==='plain'?' (a stronger need wins)':' (covered, but a stronger need wins)'),w.text,{c:w.decided?7:10})).join(''):Kit.card('Nothing ticked','With no special needs, the loop you already know is enough.',{c:7}))
        +Kit.card('One thing to watch',r.watch,{c:8})
    }
    paint()
  }
  Kit.add('frameworks',4,watch,tryIt);SCENES.frameworks.math={choose}
})()
