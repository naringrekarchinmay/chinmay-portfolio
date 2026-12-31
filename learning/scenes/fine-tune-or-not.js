// Prompt, RAG or fine-tune: which one depends on what the model is missing. Cases are invented; the cut-offs are our own rule of thumb.
(()=>{
  const nodes={
    bot:{at:[37,30,26],m:[29,26,42],t:'Support bot',s:'invented bike shop',c:2},
    prompt:{at:[1,200,26],m:[2,190,42],t:'Prompt',s:'instructions',c:3},
    rag:{at:[37,200,26],m:[54,190,42],t:'RAG',s:'facts',c:6},
    tune:{at:[72,200,25],m:[29,370,42],t:'Fine-tune',s:'skill',c:7}
  }
  const links=[['prompt','bot'],['rag','bot'],['tune','bot']]
  const watch=Kit.flow({note:'An invented example.',h:310,mh:480,nodes,links,steps:[
    {hot:['bot'],say:{bot:'wrong refund rules, wrong tone',prompt:['missing instructions?',.2],rag:['missing facts?',.45],tune:['missing a skill?',.7]},mark:{bot:['bad',.1]}},
    {hot:['prompt'],dim:['rag','tune'],say:{prompt:'changes what it’s told',bot:['reads the new instructions',.7]},mark:{prompt:['ok',.85]},send:[{a:'prompt',b:'bot',t:'“be formal”',from:.1,to:.7}]},
    {hot:['rag'],dim:['prompt','tune'],say:{rag:'looks up your documents',bot:['answers and cites the rule',.75]},mark:{rag:['ok',.85]},send:[{a:'rag',b:'bot',t:'refund rule',from:.1,to:.7}]},
    {hot:['tune'],dim:['prompt','rag'],say:{tune:['good for style, poor for changing facts',.75],bot:['its numbers have changed',.7]},mark:{tune:['ok',.85]},send:[{a:'tune',b:'bot',t:'examples',from:.05,to:.4},{a:'tune',b:'bot',t:'examples',from:.35,to:.7}]}
  ]})

  const METHODS=[['prompt','Prompt'],['rag','RAG'],['tune','Fine-tune'],['mix','A mix']]
  const EXAMPLES=[0,5,20,50,100,200,500,1000,5000],CHANGE=['never','yearly','monthly','weekly','daily'],REQUESTS=[100,1000,10000,100000,1000000,10000000]
  const ENOUGH=200,OFTEN=2,HIGH=1000000 // our rule of thumb, not a measured law
  // flags: facts = needs information it doesn't have; skill = needs a steady style, format or narrow skill.
  function advise(flags,{examples,change,requests}){
    const rag=flags.facts||change>=OFTEN,high=requests>=HIGH,tune=(flags.skill||high)&&examples>=ENOUGH
    const use=[rag&&'RAG',tune&&'Fine-tune'].filter(Boolean);if(!use.length)use.push('Prompt')
    const why=[]
    if(rag)why.push(flags.facts?'It needs facts it doesn’t have, so look them up with RAG.':`The facts change ${CHANGE[change]}. Look them up with RAG, so nothing has to be retrained.`)
    if(flags.skill&&!tune)why.push(`${examples} examples are too few to train on. We’d want at least ${ENOUGH}, so put a few of them in the prompt.`)
    if(tune&&flags.skill)why.push('The style or skill stays the same and there are enough examples to train on.')
    if(high)why.push(tune?'At this volume a cheaper fine-tuned model is worth a look, but only after you measure its quality.':'At this volume a cheaper model may be worth a look, but training one needs more examples first.')
    if(!rag&&!tune&&!flags.skill)why.push('Nothing here calls for more than better instructions.')
    return{use,label:use.join(' + '),why}
  }
  // [name, flags, best, default sliders [examples index, change, requests index], reasons for prompt, rag, tune, mix]
  const CASES=[
    ['Answers must quote this week’s prices',{facts:true},'rag',[2,3,2],
      'A prompt can hold a few prices, but someone has to paste the new ones in every week.',
      'Put the price list where the model can look it up. Update the list and the answers follow.',
      'The prices change every week, so a trained model would be out of date soon after training.',
      'RAG alone already solves it. Adding training is more work with nothing to fix.'],
    ['Always reply in our legal format',{skill:true},'tune',[7,0,2],
      'A few sample replies are quick to test and may get close. If the format still slips, training is the fix.',
      'Looking up documents adds facts. The problem here is the shape of the reply.',
      'A format is a steady pattern, and with hundreds of good examples training can make it stick.',
      'There are no missing facts, so there is nothing for RAG to add.'],
    ['Doesn’t follow a two-line rule',{},'prompt',[1,0,2],
      'Write the rule clearly, say what to do, and test it. This takes minutes.',
      'The model isn’t missing facts. Two lines fit in the prompt.',
      'Far too much work for two lines, and you have hardly any examples.',
      'Try the one cheap thing first. Add more only if a test shows you need it.'],
    ['Sort 2 million tickets cheaply',{skill:true},'tune',[8,0,4],
      'It can work, but you pay for the long instructions and a big model two million times.',
      'Sorting needs a skill, not looked-up facts.',
      'A narrow, repeated task with many examples: a small trained model can be much cheaper. Measure its quality first.',
      'There are no changing facts here, so RAG adds cost to every ticket.'],
    ['Knows nothing about our products',{facts:true},'rag',[4,2,2],
      'A whole product catalogue is usually too much to paste into every request.',
      'Fetch the matching product pages for each question and let the model answer from them.',
      'Training is a poor way to teach facts, and the catalogue will change.',
      'Start with RAG alone. It covers the gap.'],
    ['Writes in a chatty tone',{},'prompt',[2,0,2],
      'Ask for a formal tone and show one sample. Tone is an instruction.',
      'Documents add facts. They don’t change how the model talks.',
      'Possible later, but try the instruction first. It costs almost nothing.',
      'One instruction is enough until a test says otherwise.'],
    ['Quote current policy, in our house style',{facts:true,skill:true},'mix',[7,2,3],
      'A prompt can describe the style, but it can’t hold every policy that changes.',
      'This gets the policy right, but the house style may still slip.',
      'This can fix the style, but policies change after training.',
      'RAG brings the current policy, and training holds the house style. They combine.'],
    ['Must cite the source of every claim',{facts:true},'rag',[2,2,2],
      'You can ask for citations, but without the documents the model may invent them.',
      'The model can point to the passage it was given, and you can check it.',
      'A trained model can’t reliably say where a fact came from.',
      'RAG alone gives sources. Training adds nothing to citing.']
  ]
  function tryIt(root){
    const u=Kit.ui(root,'Invented cases. The advice and its cut-offs are our own rule of thumb.')
    let pick=0,my=null
    u.choice('Case',CASES.map((c,i)=>[i,c[0]]),0,v=>{pick=v;my=null;mine.set('');reset();paint()})
    const mine=u.choice('What would you try?',METHODS,'',v=>{my=v;paint()})
    const out=u.live()
    u.head('Now change the situation for this case')
    const o={}
    const S=[['examples','Examples you have',EXAMPLES,v=>v.toLocaleString('en-US')],['change','How often facts change',CHANGE.map((_,i)=>i),v=>CHANGE[v]],['requests','Requests a month',REQUESTS,v=>v.toLocaleString('en-US')]]
    const sl=S.map(([k,label,list,f])=>u.slider(label,{min:0,max:list.length-1,value:0,fmt:i=>f(list[i])},i=>{o[k]=list[i];paint()}))
    const adv=u.live()
    function reset(){CASES[pick][3].forEach((i,n)=>{sl[n].set(i);o[S[n][0]]=S[n][2][i]})}
    function paint(){
      const[name,flags,best,,...why]=CASES[pick],names=Object.fromEntries(METHODS),at=m=>METHODS.findIndex(x=>x[0]===m)
      out.innerHTML=my===null?'<p>Choose one to see the reasoning.</p>'
        :Kit.card(my===best?`${names[my]}: that’s our pick`:`${names[my]}: not our first choice`,why[at(my)],{c:my===best?6:7,mark:my===best?'ok':'wait'})
          +(my===best?'':Kit.card(`We’d pick: ${names[best]}`,why[at(best)],{c:6}))
      const a=advise(flags,o),col={RAG:6,'Fine-tune':7,Prompt:3}
      adv.innerHTML=`<p>Advice for “${Kit.esc(name)}” in this situation: ${a.use.map(x=>Kit.pill(x,col[x])).join(' ')}</p>`+a.why.map(w=>`<p>${Kit.esc(w)}</p>`).join('')
    }
    reset();paint()
  }
  Kit.add('fine-tune-or-not',4,watch,tryIt);SCENES['fine-tune-or-not'].math={advise,CASES,EXAMPLES,CHANGE,REQUESTS}
})()
