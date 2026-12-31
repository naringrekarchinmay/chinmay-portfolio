// Keeping private data private: swap details for tokens before the call, put them back after. All details are invented.
(()=>{
  const KINDS={EMAIL:10,PHONE:3,CARD:8,CODE:7}
  const luhn=d=>[...d].reverse().reduce((s,c,i)=>{let n=+c*(i%2?2:1);return s+(n>9?n-9:n)},0)%10===0
  // One pass, so nothing is matched twice: email, or code such as BK-4821, or a run of digits.
  const FIND=/([\w.+-]+@[\w-]+(?:\.[\w-]+)+)|\b([A-Z]{2,}-\d{3,})\b|(?<![\w-])(\+?\(?\d(?:[ ()-]{0,2}\d)+)(?![\w-])/g
  function redact(text){
    const map={},seen={},n={}
    const token=(kind,v)=>seen[v]||(n[kind]=(n[kind]||0)+1,map[`[${kind}_${n[kind]}]`]=v,seen[v]=`[${kind}_${n[kind]}]`)
    const out=String(text).replace(FIND,(m,email,code,num)=>{
      if(email)return token('EMAIL',m)
      if(code)return token('CODE',m)
      const d=num.replace(/\D/g,'')
      if(d.length>=13&&d.length<=19)return luhn(d)?token('CARD',m):m
      return d.length>=9&&d.length<=12?token('PHONE',m):m
    })
    return{text:out,map}
  }
  const restore=(text,map)=>String(text).replace(/\[[A-Z]+_\d+\]/g,t=>Object.hasOwn(map,t)?map[t]:t)

  const leak=Kit.flow({note:'Where one customer message can end up.',h:360,mh:390,nodes:{
    msg:{at:[1,140,23],m:[22,24,56],t:'Message',s:'ana@example.com',c:10,k:'person'},
    a:{at:[40,30,21],m:[2,150,42],t:'Prompt',s:'sent to the model',c:2,k:'doc'},
    b:{at:[74,30,22],m:[54,150,42],t:'Logs',s:'kept for months',c:8,k:'doc'},
    c:{at:[40,230,21],m:[2,290,42],t:'Cache',s:'reused later',c:7,k:'db'},
    d:{at:[74,230,22],m:[54,290,42],t:'Shared index',s:'others search it',c:5,k:'db'}},
    links:[['msg','a'],['msg','b'],['msg','c'],['msg','d']],steps:[{mark:{b:['bad',.8],c:['bad',.85],d:['bad',.9]},send:['a','b','c','d'].map((b,i)=>({a:'msg',b,c:10,from:i*.1,to:.6+i*.1}))}]})
  const swap=Kit.script({note:'Invented message. The swap happens in your code, before the call.',steps:[{lines:[
    {who:'Customer wrote',t:'Email me at ana@example.com or ring 555 010 2345.',c:10},
    {who:'Your code keeps',t:'[EMAIL_1] = ana@example.com\n[PHONE_1] = 555 010 2345',c:3,mono:true},
    {who:'Model gets',t:'Email me at [EMAIL_1] or ring [PHONE_1].',c:2,mark:'ok'}],sum:'The list of real values never leaves your code.'}]})
  const back=Kit.flow({note:'The reply is a made-up example.',h:300,mh:330,nodes:{
    you:{at:[1,110,26],m:[1,30,49],t:'Customer',s:'',c:10,k:'person'},
    code:{at:[37,110,24],m:[57,30,39],t:'Your code',s:'holds the list',c:3},
    model:{at:[75,110,22],m:[28,210,44],t:'Model',s:'sees only tokens',c:2}},
    links:[['you','code'],['code','model']],steps:[{hot:['code'],say:{model:['“I’ll write to [EMAIL_1].”',.45],you:['“I’ll write to ana@example.com.”',.97]},send:[{a:'code',b:'model',t:'[EMAIL_1]',c:3,from:0,to:.4},{a:'model',b:'code',t:'[EMAIL_1]',c:2,from:.45,to:.7},{a:'code',b:'you',t:'restored',c:6,from:.72,to:.97}]}]})
  const keys=Kit.flow({note:'An API key is a password for your program.',h:360,mh:400,nodes:{
    vault:{at:[1,130,24],m:[2,30,42],t:'Secrets store',s:'swaps keys regularly',c:6,k:'db'},
    code:{at:[38,130,23],m:[54,30,42],t:'Your code',s:'reads the key when needed',c:3},
    p:{at:[75,30,22],m:[2,190,42],t:'Prompt',s:'no keys',c:8,k:'doc'},
    r:{at:[75,140,22],m:[54,190,42],t:'Source code',s:'no keys',c:8,k:'doc'},
    l:{at:[75,250,22],m:[28,310,44],t:'Log',s:'no keys',c:8,k:'doc'}},
    links:[['vault','code'],['code','p'],['code','r'],['code','l']],steps:[{hot:['vault'],cut:[['code','p'],['code','r'],['code','l']],mark:{code:['ok',.6],p:['bad',.7],r:['bad',.8],l:['bad',.9]},send:[{a:'vault',b:'code',t:'key',c:6,from:0,to:.55}]}]})
  const watch=Kit.mix([[leak,0],[swap,0],[back,0],[keys,0]])

  const css=()=>{if(!document.getElementById('pv-css')){const s=document.createElement('style');s.id='pv-css';s.textContent='.pv-tab .k-pill{white-space:nowrap}.pv-t{border:1.4px solid var(--c);background:color-mix(in srgb,var(--c) 28%,transparent);border-radius:5px;padding:0 3px;font-weight:700}';document.head.append(s)}}
  const START='Hi, I’m at ana@example.com or 555 010 2345. Booking BK-4821, card 4111 1111 1111 1111. If I’m out, ask my neighbour Ana on Mill Lane.'
  const REPLY='Thanks. Booking [CODE_1] is noted. We’ll text [PHONE_1] and send the receipt to [EMAIL_1].'
  const show=(title,text,map,c)=>{
    let h=Kit.esc(text)
    for(const[t,v] of Object.entries(map))h=h.split(Kit.esc(c==='out'?v:t)).join(`<span class="pv-t" style="--c:var(--c${KINDS[t.slice(1,t.indexOf('_'))]})">${Kit.esc(c==='out'?v:t)}</span>`)
    return`<div class="k-say" style="--c:var(--c${c==='out'?6:2})"><b>${Kit.esc(title)}</b><span>${h}</span></div>`
  }
  function tryIt(root){
    css()
    const u=Kit.ui(root,'Invented details. The patterns run in this page. The model’s reply is simulated: no model is called.')
    let msg=START,reply=REPLY
    const box=u.text('Customer message',msg,v=>{msg=v;paint()},null,true)
    box.el.lastChild.rows=4
    const row=u.row()
    const set=v=>{box.set(v);msg=v;paint()}
    u.button('Change one card digit',()=>set(msg.replace('4111 1111 1111 1111','4111 1111 1111 1112')),row)
    u.button('Reset the message',()=>{set(START);ans.set(reply=REPLY);paint()},row)
    const sent=u.live()
    const ans=u.text('Model reply (simulated, edit it)',reply,v=>{reply=v;paint()},null,true)
    const got=u.live()
    function paint(){
      const r=redact(msg),e=Object.entries(r.map),missed=/\bAna\b/.test(r.text)||/Mill Lane/.test(r.text)
      sent.innerHTML=show('The model sees',r.text||'(nothing: the message is empty)',r.map)
        +(e.length?'<div class="pv-tab">'+Kit.table(['Token','Real value, kept by your code'],e.map(([t,v])=>[{html:Kit.pill(t,KINDS[t.slice(1,t.indexOf('_'))])},v]))+'</div>':'<p>No pattern matched, so the message goes out unchanged.</p>')
        +(missed?'<p><b>Missed:</b> the name and the street went to the model. No pattern here looks for names or addresses.</p>':'<p>Read it through yourself. No pattern here looks for names or addresses, so any you typed went to the model.</p>')
        +(/4111 1111 1111 1112/.test(r.text)?'<p>The changed number fails the Luhn check, so it isn’t treated as a card and goes through. A mistyped card is still private.</p>':'')
      const left=[...new Set(reply.match(/\[[A-Z]+_\d+\]/g)||[])].filter(t=>!Object.hasOwn(r.map,t))
      got.innerHTML=show('The customer gets, with real values put back',restore(reply,r.map),r.map,'out')+(left.length?`<p>No value for ${Kit.esc(left.join(', '))}, so it stays as it is.</p>`:'')
    }
    paint()
  }
  Kit.add('privacy',4,watch,tryIt);SCENES.privacy.math={redact,restore,luhn,START}
})()
