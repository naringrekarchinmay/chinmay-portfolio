// Letting the model use tools: the model asks, your code acts. Replies are recorded in data/ch3.js.
(()=>{
  const nodes={
    user:{at:[1,30,21],m:[2,24,42],t:'Customer',s:'',c:10,k:'person'},
    app:{at:[38,30,21],m:[54,24,42],t:'Your code',s:'runs everything',c:3},
    model:{at:[75,30,21],m:[4,196,42],t:'Model',s:'only writes text',c:2},
    shop:{at:[38,235,21],m:[54,340,42],t:'Order database',s:'A1042',c:6,k:'db'},
    list:{at:[75,235,21],m:[4,340,42],t:'Tool list',s:'get_order_status, cancel_order',c:7,k:'doc'}
  }
  const links=[['user','app'],['app','model'],['app','shop'],['list','model']]
  const watch=Kit.flow({note:'Recorded with Qwen3.5 9B. The shop and the order are made up.',h:340,mh:440,nodes,links,steps:[
    {hot:['list'],say:{model:['reads the question and the tool list',.8],user:'“Where is my order A1042?”'},send:[{a:'user',b:'app',t:'question'},{a:'list',b:'model',t:'tools',c:7,from:.4,to:.8},{a:'app',b:'model',t:'question',c:10,from:.4,to:.8}]},
    {hot:['model'],say:{model:'writes a request, not an answer',app:['has not run anything yet',.7]},send:[{a:'model',b:'app',t:'tool request',c:2,from:.1,to:.8}]},
    {hot:['app','shop'],say:{model:'waiting',app:'checks, then runs it'},mark:{app:['ok',.3]},send:[{a:'app',b:'shop',t:'look up A1042',c:3,from:.2,to:.55},{a:'shop',b:'app',t:'shipped, 30 Dec',c:6,from:.6,to:1}]},
    {hot:['user'],say:{model:'now has the facts',user:['“…shipped via Northline… December 30”',.95]},send:[{a:'app',b:'model',t:'result',c:6,from:0,to:.3},{a:'model',b:'app',t:'answer',c:2,from:.35,to:.65},{a:'app',b:'user',t:'answer',c:2,from:.68,to:.95}]}
  ]})

  // The checks a program should make before running what the model asked for.
  const KNOWN={get_order_status:['order_id'],cancel_order:['order_id']},CHANGES=['cancel_order']
  function gate(call,{check,confirm}){
    if(!check)return{run:true,why:'Ran without checking anything.'}
    if(!KNOWN[call.name])return{run:false,why:`There is no tool called ${call.name}.`}
    const id=call.arguments.order_id
    if(!/^[A-Z]\d{4}$/.test(id||''))return{run:false,why:`“${id}” is not a valid order number.`}
    if(confirm&&CHANGES.includes(call.name))return{run:false,ask:true,why:'This changes something, so a person has to say yes first.'}
    return{run:true,why:'Known tool, valid order number.'}
  }

  function tryIt(root){
    const runs=CH3.tools.runs,u=Kit.ui(root,'Real decisions recorded from Qwen3.5 9B. The two invented calls are labelled.')
    const cases=[...runs.map(r=>({t:r.q,r})),
      {t:'Invented: a made-up tool',bad:{name:'refund_everything',arguments:{order_id:'A1042'}}},
      {t:'Invented: a broken order number',bad:{name:'get_order_status',arguments:{order_id:'the blue one'}}}]
    let pick=0,opt={check:true,confirm:true}
    u.choice('Customer message',cases.map((c,i)=>[i,c.t]),0,v=>{pick=v;paint()})
    const row=u.row();u.toggle('Check each request before running it',true,v=>{opt.check=v;paint()},row);u.toggle('Ask a person before changes',true,v=>{opt.confirm=v;paint()},row)
    const out=u.live()
    function paint(){
      const c=cases[pick],r=c.r,call=c.bad||r.calls[0];let h=''
      if(!call)h=Kit.card('The model answers in words, with no tool request',r.text,{c:2})+`<p>${r.q==='Where is my order?'?'It needs an order number and has none, so it asks. A good tool description makes this more likely.':'No tool fits this question. Read the reply closely: it offers to look at returns, which neither tool can do.'}</p>`
      else{
        const g=gate(call,opt)
        h=Kit.card(c.bad?'What a bad request could look like':'The model writes this request',`${call.name}(${JSON.stringify(call.arguments)})`,{c:2,mono:true})
          +Kit.card('Your code decides',g.why,{c:3,mark:g.run?(opt.check?'ok':'wait'):g.ask?'wait':'bad'})
        if(g.ask)h+=Kit.card('Paused','Nothing has been cancelled. Untick “Ask a person before changes” to see the recorded result.',{c:7})
        else if(g.run&&c.bad)h+=Kit.card('What happens','The program tries to run something that cannot work. At best it crashes.',{c:8,mark:'bad'})
        else if(g.run)h+=Kit.card('The tool returns',JSON.stringify(r.result),{c:6,mono:true})+Kit.card('The model answers from the result',r.final,{c:2})
        else h+=Kit.card('Sent back to the model',`Error: ${g.why}`,{c:7,mono:true})
      }
      out.innerHTML=h
    }
    paint()
  }
  Kit.add('tools',4,watch,tryIt);SCENES.tools.math={gate}
})()
