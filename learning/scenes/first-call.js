// Your first call: the model sees only the list of messages you send. Replies are recorded in data/ch3.js.
(()=>{
  // The list your code sends. `history` is everything said so far.
  const messages=(system,history,q)=>[...(system?[{role:'system',content:system}]:[]),...history,{role:'user',content:q}]

  const watch=root=>{
    const F=CH3.first,q=F.runs[0].q,reply=F.raw.message.content,first=reply.split('. ')[0]+'.'
    const m=(y,extra)=>({at:[1,y,46],m:[2,y,54],...extra})
    const nodes={
      sys:m(30,{t:'system',s:'the job and the café’s hours',c:3,k:'doc'}),
      usr:m(122,{t:'user',s:`“${q}”`,c:10,k:'doc'}),
      ans:m(214,{t:'assistant',s:'the reply goes here',c:2,k:'doc'}),
      nxt:m(322,{t:'user',s:'your next question',c:10,k:'doc'}),
      model:{at:[75,122,21],m:[68,122,28],t:'Model',s:'',c:2}
    }
    const all=['sys','usr','ans','nxt'],toModel=(id,from,to)=>({a:id,b:'model',t:nodes[id].t,from,to})
    return Kit.flow({note:'The left column is the list your code holds. Recorded with Qwen3.5 9B; the café is made up.',h:405,mh:430,nodes,links:all.map(id=>[id,'model']),steps:[
      {hide:['ans','nxt'],hot:['sys','usr'],dim:['model']},
      {hide:['ans','nxt'],hot:['model'],say:{model:['reads both',.85]},send:[toModel('sys',0,.75),toModel('usr',.15,.9)]},
      {hide:['nxt'],hot:['ans'],say:{model:`${F.raw.prompt_eval_count} tokens in, ${F.raw.eval_count} out`,ans:[`“${first} …”`,.85]},send:[{a:'model',b:'ans',t:'reply',from:.15,to:.85}]},
      {hot:['model'],say:{ans:`“${first} …”`,model:['keeps nothing afterwards',.85]},send:all.map((id,i)=>toModel(id,i*.08,.7+i*.08))}
    ]})(root)
  }

  const VERDICT=[
    ['It talks about itself. It has never heard of Luma Café.','It answers from the hours in the system message.'],
    ['Nothing told it to stay on topic, so it writes the poem.','It declines, as told. One flaw: it offers help with “hours and menu”, and nobody gave it a menu.'],
    ['It says it has no opening hours, then asks which business you mean.','The closing time, 15:00, comes straight from the system message.']
  ]

  function tryIt(root){
    const F=CH3.first,u=Kit.ui(root,'Replies recorded from Qwen3.5 9B at temperature 0. The café is made up.')
    let q=0,on=false
    u.choice('Customer question',F.runs.map((r,i)=>[i,r.q]),0,v=>{q=v;paint()})
    u.toggle('Send the system prompt',false,v=>{on=v;paint()})
    const two=u.div('k-two'),sent=u.div('',two),got=u.live('',two)
    function paint(){
      const r=F.runs[q],list=messages(on?F.system:'',[],r.q),raw=F.raw
      sent.innerHTML=`<h3 class="k-h">What your code sent: ${list.length} message${list.length>1?'s':''}</h3>`+list.map(x=>Kit.card(x.role,x.content,{c:x.role==='system'?3:10,mono:true})).join('')
      got.innerHTML=`<h3 class="k-h">Recorded reply</h3>`+Kit.card('assistant',on?r.sys:r.plain,{c:2,mark:on?'ok':q===1?'wait':'bad'})
        +`<p><b>${Kit.esc(VERDICT[q][+on])}</b></p>`
        +(on&&r.sys===raw.message.content?`<p>This call ended with <code>done_reason: ${Kit.esc(raw.done_reason)}</code>. ${raw.prompt_eval_count} tokens went in and ${raw.eval_count} came out.</p>`:'')
    }
    paint()
  }
  Kit.add('first-call',4,watch,tryIt);SCENES['first-call'].math={messages}
})()
