// Login and permission: who you are (authentication), then what you may do (authorisation).
(()=>{
  const nodes={
    user:{at:[1,32,21],m:[2,26,42],t:'Ana',s:'a person',c:10,k:'person'},
    app:{at:[39,32,22],m:[54,26,42],t:'Your app',s:'',c:3},
    login:{at:[1,225,21],m:[2,180,42],t:'Login service',s:'checks passwords',c:2},
    api:{at:[39,225,22],m:[54,180,42],t:'Your API',s:'',c:4},
    doc:{at:[77,225,20],m:[54,345,42],t:'Ben’s document',s:'owner: Ben',c:6,k:'doc'}
  }
  const watch=Kit.flow({note:'Invented example.',h:320,mh:445,nodes,links:[['user','app'],['user','login'],['app','login'],['app','api'],['api','doc']],steps:[
    {hot:['user','login'],say:{app:['never sees the password',.8]},mark:{login:['ok',.85]},send:[{a:'app',b:'user',t:'sign in there',from:0,to:.35},{a:'user',b:'login',t:'password',c:10,from:.4,to:.85}]},
    {hot:['app'],say:{app:['holds a token',.9]},send:[{a:'login',b:'app',t:'one-time code',c:2,from:0,to:.33},{a:'app',b:'login',t:'code',c:2,from:.35,to:.62},{a:'login',b:'app',t:'token',c:7,from:.65,to:.95}]},
    {hot:['api'],say:{app:'holds a token',api:['signature good, not expired: this is Ana',.75]},mark:{api:['ok',.75]},send:[{a:'app',b:'api',t:'request + token',c:7,from:.1,to:.7}]},
    {hot:['api','doc'],say:{app:'holds a token',api:['Ana is not the owner: 403',.65]},mark:{api:['bad',.65]},cut:[['api','doc']],send:[{a:'app',b:'api',t:'open Ben’s file',c:7,from:.05,to:.55},{a:'api',b:'app',t:'403',c:8,from:.7,to:1}]}
  ]})

  const SECRET='demo-secret-only-the-server-has'
  // Toy signature (FNV-1a). Fine for showing the idea, useless for security.
  function sign(payload,secret=SECRET){
    let h=2166136261
    for(const ch of JSON.stringify(payload)+'.'+secret)h=Math.imul(h^ch.charCodeAt(0),16777619)
    return(h>>>0).toString(16).padStart(8,'0')
  }
  const issue=(user,role,now)=>{const payload={user,role,exp:now+15};return{payload,sig:sign(payload)}}
  const ACTIONS={ana:'Read Ana’s file',ben:'Read Ben’s file',del:'Delete a user'}
  // The order matters: no point asking what someone may do before knowing the token is real.
  function check({payload,sig},now,action){
    if(sig!==sign(payload))return{status:401,why:'The signature doesn’t match the payload. Someone changed the token after it was signed, so none of it is believed.'}
    if(now>=payload.exp)return{status:401,why:'The token has expired. The app has to get a new one.'}
    const ok=action==='del'?payload.role==='admin':payload.user===action
    if(!ok)return{status:403,why:action==='del'?'The token is real, but only an admin may delete a user.':`The token is real, but this file belongs to someone else.`}
    return{status:200,why:'The token is real and in date, and this person may do this.'}
  }

  const b64=o=>btoa(JSON.stringify(o)).replace(/=+$/,'').replace(/\+/g,'-').replace(/\//g,'_')
  const HEAD={alg:'TOY',typ:'JWT'}

  function tryIt(root){
    const u=Kit.ui(root,'Simulation with a toy signature. Real tokens are signed with HMAC or a public and private key pair.')
    let now=0,token=issue('ana','reader',0),action='ana'
    const user=u.choice('User written in the token',[['ana','ana'],['ben','ben']],'ana',v=>{token={...token,payload:{...token.payload,user:v}};paint()})
    const role=u.choice('Role written in the token',[['reader','reader'],['admin','admin']],'reader',v=>{token={...token,payload:{...token.payload,role:v}};paint()},u.div())
    u.slider('Clock: minutes since login',{min:0,max:30,value:0,fmt:v=>v+' min'},v=>{now=v;paint()})
    u.button('Sign again with the server’s secret',()=>{token={payload:{...token.payload,exp:now+15},sig:''};token.sig=sign(token.payload);paint()})
    const view=u.div()
    u.head('Send the token with a request')
    const row=u.row()
    Object.entries(ACTIONS).forEach(([k,t])=>u.button(t,()=>{action=k;paint()},row))
    const out=u.live()
    function paint(){
      user.set(token.payload.user);role.set(token.payload.role)
      const p=token.payload,good=token.sig===sign(p)
      view.innerHTML=Kit.card('Header',JSON.stringify(HEAD),{c:2,mono:true})
        +Kit.card('Payload: anyone can read this',`${JSON.stringify(p)}\nexp: good until minute ${p.exp}`,{c:10,mono:true})
        +Kit.card(good?'Signature: matches the payload':'Signature: no longer matches the payload',token.sig,{c:good?6:8,mark:good?'ok':'bad',mono:true})
        +`<p class="k-note" style="margin-top:10px">On the wire it is one string of three parts. It is only encoded, not hidden:</p><p style="font-family:var(--mono);font-size:15px;overflow-wrap:anywhere"><span style="color:var(--c2)">${b64(HEAD)}</span>.<span style="color:var(--c10)">${b64(p)}</span>.<span style="color:var(--c6)">${token.sig}</span></p>`
      const r=check(token,now,action),names={200:'200 OK',401:'401 Unauthorized',403:'403 Forbidden'}
      out.innerHTML=Kit.card(`${ACTIONS[action]}: ${names[r.status]}`,r.why,{c:r.status===200?6:8,mark:r.status===200?'ok':'bad'})
    }
    paint()
  }
  Kit.add('auth',4,watch,tryIt);SCENES.auth.math={sign,issue,check}
})()
