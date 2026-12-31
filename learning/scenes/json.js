// Getting reliable JSON: what a program can and can't read. Replies are recorded in data/ch3.js.
(()=>{
  const unfence=t=>t.trim().replace(/^```[a-z]*[ \t]*\n?/i,'').replace(/\n?```$/,'')
  // Plain words for why the text won't parse. `error` keeps the browser's own message.
  function parse(text){
    try{return{ok:true,value:JSON.parse(text)}}catch(e){
      const t=text.trim(),bare=t.replace(/"(\\.|[^"\\])*"/g,'""')
      const why=!t?'There is no text at all.':t.startsWith('```')?'It starts with ```, a Markdown code fence. JSON can’t start like that.'
        :/,\s*[}\]]/.test(bare)?'There is a comma just before a closing bracket. JSON doesn’t allow that.'
        :!/^[[{"\-\d]|^(true|false|null)/.test(t)?'It starts with something that isn’t JSON.'
        :'Something is missing, extra or misspelled, such as a quote, comma or bracket.'
      return{ok:false,why,error:e.message.replace(/\s+/g,' ')}
    }
  }
  const kind=v=>v===null?'null':Array.isArray(v)?'array':Number.isInteger(v)?'integer':typeof v
  // Checks required fields and types, which is all this schema uses.
  function check(v,s,path=''){
    const types=[].concat(s.type),name=path||'the whole reply'
    if(!types.includes(kind(v)))return[`${name} should be ${types.join(' or ')}, but it is ${kind(v)}`]
    if(kind(v)==='object')return(s.required||[]).filter(k=>!Object.hasOwn(v,k)).map(k=>`${path?path+'.':''}${k} is missing`)
      .concat(Object.entries(s.properties||{}).flatMap(([k,p])=>Object.hasOwn(v,k)?check(v[k],p,(path?path+'.':'')+k):[]))
    if(kind(v)==='array'&&s.items)return v.flatMap((x,i)=>check(x,s.items,`${path}[${i}]`))
    return[]
  }
  // The shop's own rule, which a schema like this one doesn't cover.
  const unusable=v=>!v.items.length?['there are no items']:v.items.filter(i=>!(i.quantity>=1&&i.quantity<=100)).map(i=>i.quantity===null?`the quantity of “${i.product}” is unknown`:`${i.quantity} is not a quantity from 1 to 100`)

  const watch=root=>{
    const J=CH3.json,priya=J.runs[0],sam=J.runs[2],v=JSON.parse(sam.schema)
    const flow=Kit.flow({note:'The shop and the email are made up.',h:200,mh:310,
      nodes:{mail:{at:[1,50,24],m:[2,30,42],t:'Email',s:'“3 of the blue mugs… Leeds… Priya”',c:10,k:'doc'},
        model:{at:[39,50,21],m:[54,30,42],t:'Model',s:'writes text',c:2},
        app:{at:[75,50,21],m:[28,190,44],t:'Your program',s:'needs fields: customer, city, items, deadline',c:3}},
      links:[['mail','model'],['model','app']],
      steps:[{hot:['app'],send:[{a:'mail',b:'model',t:'email',from:.05,to:.45},{a:'model',b:'app',t:'text',from:.5,to:.95}]}]})
    const script=Kit.script({note:'Steps 2 and 4 show recorded replies from Qwen3.5 9B, shortened. Step 3 is an illustration.',steps:[
      {lines:[
        {who:'prompt',t:'Extract the order from this email as JSON.',c:10},
        {who:'reply',t:priya.plain.split('\n')[0],c:8,mono:true,mark:'bad'},
        {who:'',t:'{ "items": […],\n  "delivery_address": "Leeds",\n  "deadline": "Friday" }',c:2,mono:true},
        {who:'',t:'```',c:8,mono:true,mark:'bad'},
        {who:'your code',t:'json.loads fails on the fence. Strip it and there is still no customer name.',c:3,mark:'bad'}],
        sum:'It looks like JSON. The program still can’t use it.'},
      {lines:[
        {who:'illustration',t:'So far the model has written:  "quantity": ',c:2,mono:true},
        {who:'may be next',t:'3',c:6,mono:true,mark:'ok'},
        {who:'may be next',t:'null',c:6,mono:true,mark:'ok'},
        {who:'blocked',t:'"three"',c:8,mono:true,mark:'bad',out:true},
        {who:'blocked',t:'a few',c:8,mono:true,mark:'bad',out:true},
        {who:'blocked',t:'```',c:8,mono:true,mark:'bad',out:true}],
        sum:'The schema says integer or null. Nothing else can be picked.'},
      {lines:[
        {who:'email',t:sam.mail,c:10},
        {who:'reply',t:`"customer": "${v.customer}", "city": null,\n"items": [{ "product": "${v.items[0].product}", "quantity": null }]`,c:2,mono:true},
        {who:'shape',t:'Parses, with every field of the right type.',c:6,mark:'ok'},
        {who:'your code',t:'How many mugs? Ask the customer before ordering.',c:3,mark:'wait'}],
        sum:'Right shape doesn’t mean ready to use.'}
    ]})
    return Kit.mix([[flow,0],[script,0],[script,1],[script,2]])(root)
  }

  function tryIt(root){
    const J=CH3.json,u=Kit.ui(root,'Replies recorded from Qwen3.5 9B at temperature 0. The emails are made up. The checks run here with your browser’s JSON parser, on whatever is in the box.')
    let who=0,mode='plain'
    u.choice('Email',[[0,'Priya'],[1,'Tom'],[2,'Sam']],0,v=>{who=v;load()})
    u.choice('How we asked',[['plain','Just ask'],['schema','With a schema']],'plain',v=>{mode=v;load()})
    const info=u.div(),two=u.div('k-two'),left=u.div('jn-ed',two),out=u.live('',two)
    const box=u.text('The reply (edit it to break or fix it)','',()=>paint(),left,true);box.el.lastChild.rows=16
    u.button('Put the recorded reply back',()=>load(),left)
    const tally=u.div()
    const good=m=>J.runs.filter(r=>parse(r[m]).ok).length
    tally.innerHTML=`<p>Across all three emails, the raw reply parses ${good('plain')} of 3 times with “just ask” and ${good('schema')} of 3 with a schema.</p>`
    function load(){
      const r=J.runs[who],ask='Extract the order from this email as JSON.'
      info.innerHTML=Kit.card('The email',r.mail,{c:10})+Kit.card(mode==='plain'?'Prompt':'Prompt, sent with the schema',mode==='plain'?ask:ask+' Use null for anything the email does not say.',{c:3})
        +(mode==='schema'?`<details class="jn-sc"><summary>See the schema</summary><pre><code>${Kit.esc(JSON.stringify(J.schema,null,1))}</code></pre></details>`:'')
      box.set(r[mode]);paint()
    }
    function paint(){
      const raw=parse(box.value),fixed=raw.ok?raw:parse(unfence(box.value)),row=(t,text,ok)=>Kit.card(t,text,{c:ok?6:8,mark:ok?'ok':'bad'})
      let h=row('1. Parse the text as it came',raw.ok?'It parses.':`Fails. ${raw.why}\n${raw.error}`,raw.ok),verdict
      if(!raw.ok)h+=row('2. Try again with any code fence removed',fixed.ok?'Now it parses.':`Still fails. ${fixed.why}\n${fixed.error}`,fixed.ok)
      if(!fixed.ok)verdict='Your program gets nothing from this reply.'
      else{
        const bad=check(fixed.value,J.schema)
        h+=row(`${raw.ok?2:3}. Fields and types in the schema`,bad.length?bad.join('\n'):'All there, all the right type.',!bad.length)
        if(bad.length)verdict='It parses, but it isn’t the shape your program expects.'
        else{
          const why=unusable(fixed.value)
          h+=Kit.card('Then your shop’s own rule: quantity from 1 to 100',why.length?`Ask the customer: ${why.join('; ')}.`:'Every quantity is usable.',{c:why.length?7:6,mark:why.length?'wait':'ok'})
          verdict=why.length?'The shape checks pass, but don’t place the order yet.':raw.ok?'Passes every check.':'Passes once the fence is removed.'
        }
      }
      out.innerHTML=h+`<p><b>${verdict}</b></p>`
    }
    load()
  }
  Kit.add('json',4,watch,tryIt);SCENES.json.math={unfence,parse,check,unusable}
  document.head?.insertAdjacentHTML('beforeend',`<style>.jn-ed textarea{font:15px/1.4 var(--mono);white-space:pre}.jn-ed button{margin-top:10px}.jn-sc summary{min-height:44px;line-height:44px;cursor:pointer;font-size:16px}.jn-sc pre{font:15px/1.4 var(--mono);overflow-x:auto;margin:0}</style>`)
})()
