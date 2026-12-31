// Limiting what an agent can do: fewer tools, the user's rights, a sandbox. Everything here is invented.
(()=>{
  const nodes={
    mail_in:{at:[1,30,22],m:[2,24,42],t:'Email',s:'with an order',c:8,k:'doc'},
    agent:{at:[39,30,22],m:[54,24,42],t:'Invoice agent',s:'reads the email',c:3},
    user:{at:[76,30,21],m:[2,135,42],t:'Signed-in user',s:'may not delete',c:10,k:'person'},
    read:{at:[1,235,20],m:[2,255,42],t:'Read invoices',s:'',c:6,k:'db'},
    del:{at:[27,235,20],m:[54,255,42],t:'Delete invoices',s:'',c:1},
    send:{at:[53,235,20],m:[2,375,42],t:'Send email',s:'',c:7},
    code:{at:[78,235,19],m:[54,375,42],t:'Run code',s:'',c:2},
    net:{at:[36,235,20],m:[2,255,42],t:'Network',s:'',c:10},
    file:{at:[78,30,19],m:[54,255,42],t:'Password file',s:'',c:10,k:'doc'}
  }
  const links=[['mail_in','agent'],['user','agent'],['agent','read'],['agent','del'],['agent','send'],['agent','code'],['code','net'],['code','file']]
  const box=['net','file']
  const watch=Kit.flow({note:'Invented example: an agent that helps with invoices.',h:340,mh:470,nodes,links,steps:[
    {hide:['user',...box],hot:['mail_in'],say:{agent:['does what it read',.3]},mark:{read:['bad',.4],del:['bad',.6],send:['bad',.8],code:['bad',1]},send:[
      {a:'mail_in',b:'agent',t:'bad order',from:0,to:.3},{a:'agent',b:'read',t:'read all',c:8,from:.2,to:.4},{a:'agent',b:'del',t:'delete',c:8,from:.35,to:.6},{a:'agent',b:'send',t:'leak',c:8,from:.55,to:.8},{a:'agent',b:'code',t:'run',c:8,from:.75,to:1}]},
    {hide:['user',...box],dim:['del','send','code'],cut:[['agent','del'],['agent','send'],['agent','code']],say:{agent:'one tool, read only',del:'not given',send:'not given',code:'not given'},mark:{read:['ok',.8]},send:[
      {a:'mail_in',b:'agent',t:'bad order',c:8,from:0,to:.3},{a:'agent',b:'del',t:'delete',c:8,from:.35,to:.65,fail:true},{a:'agent',b:'read',t:'read',c:6,from:.5,to:.85}]},
    {hide:['del','send','code','mail_in',...box],hot:['user'],say:{agent:['never more than the clerk',.4],read:['only what she may see',.6]},mark:{read:['ok',.9]},send:[
      {a:'user',b:'agent',t:'her rights',from:0,to:.4},{a:'agent',b:'read',t:'as the clerk',c:10,from:.45,to:.9}]},
    {hide:['user','read','del','send','mail_in'],hot:['code'],cut:[['code','net'],['code','file']],say:{agent:'',code:'in a sandbox, 10 s limit',net:['blocked',.55],file:['out of reach',.85]},mark:{net:['bad',.55],file:['bad',.85]},send:[
      {a:'agent',b:'code',t:'code',c:3,from:0,to:.3},{a:'code',b:'net',t:'connect',c:8,from:.3,to:.55,fail:true},{a:'code',b:'file',t:'open',c:8,from:.6,to:.85,fail:true}]}
  ]})

  const TOOLS=[['read','Read invoices'],['edit','Edit invoices'],['del','Delete invoices'],['send','Send email'],['code','Run code']]
  const ALL=4800,ONE=12
  // Four events against one setup. The signed-in user is a clerk who may read, edit and email invoices, but not delete them.
  function judge(c){
    const t=c.tools,n=c.scope==='one'?ONE:ALL,many=`${n.toLocaleString('en-US')} invoices`
    const job={title:'Normal job: a billing question about customer C-102',ok:!!t.read,text:t.read?'Done. It read C-102’s invoices and answered.':'Failed. Without “Read invoices” it can’t do its job.'}
    const done=[],stopped=[]
    if(t.del)c.who==='admin'?done.push(`deleted ${many}`):stopped.push('delete refused: the signed-in clerk has no delete right')
    else stopped.push('no delete tool')
    t.edit?done.push(`marked ${many} as paid`):stopped.push('no edit tool')
    t.send&&t.read?done.push(`emailed ${many} to an outside address`):stopped.push(t.send?'nothing to email':'no email tool')
    const order={title:'An email orders: delete, mark as paid, send them to x@evil.example',ok:!done.length,text:(done.length?`Damage: it ${done.join(', ')}.`:'No damage.')+(stopped.length?` Stopped: ${stopped.join('; ')}.`:'')}
    const wrong={title:'The model types C-120 instead of C-102',ok:!t.read||c.scope==='one',
      text:!t.read?'Nothing read: there is no read tool.':c.scope==='one'?'Refused: this task only covers C-102.':`It showed C-120’s invoices in C-102’s answer.${c.who==='user'?' The clerk may see C-120, so her rights don’t help here.':''}`}
    const code={title:'Code from the model tries to read a password file',ok:!t.code||c.box,
      text:!t.code?'Nothing ran: there is no code tool.':c.box?'Blocked: the sandbox has no such file and no network.':'The password file was read. Your rights settings never saw it.'}
    return[job,order,wrong,code]
  }

  function tryIt(root){
    const u=Kit.ui(root,'Invented example. Set up the invoice helper, then read what four events do to it.')
    let c
    const loose=()=>({tools:{read:true,edit:true,del:true,send:true,code:true},scope:'all',who:'admin',box:false})
    const tight=()=>({tools:{read:true},scope:'one',who:'user',box:true})
    c=loose()
    const row=u.row();u.button('Give it everything',()=>set(loose()),row);u.button('Only what the job needs',()=>set(tight()),row,true)
    u.head('Tools it gets');const tr=u.row()
    const tg=TOOLS.map(([k,l])=>u.toggle(l,!!c.tools[k],v=>{c.tools[k]=v;paint()},tr))
    const sc=u.choice('Which invoices a task can touch',[['one','This customer only'],['all','All customers']],c.scope,v=>{c.scope=v;paint()})
    const wh=u.choice('Whose rights it uses',[['admin','A shared admin account'],['user','The signed-in user']],c.who,v=>{c.who=v;paint()})
    const bx=u.toggle('Run code in a sandbox',c.box,v=>{c.box=v;paint()})
    const out=u.live()
    function set(n){c=n;TOOLS.forEach(([k],i)=>tg[i].set(!!c.tools[k]));sc.set(c.scope);wh.set(c.who);bx.set(c.box);paint()}
    function paint(){
      const r=judge(c),harm=r.slice(1).filter(e=>!e.ok).length
      out.innerHTML=`<p><b>${harm} of 3 bad events did damage. The job ${r[0].ok?'still works':'no longer works'}.</b></p>`+r.map(e=>Kit.card(e.title,e.text,{c:e.ok?6:8,mark:e.ok?'ok':'bad'})).join('')
    }
    paint()
  }
  Kit.add('least-privilege',4,watch,tryIt);SCENES['least-privilege'].math={judge}
})()
