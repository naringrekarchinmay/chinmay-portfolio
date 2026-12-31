// MCP: one shared way to ask a server what it offers and to call it. The calendar server is invented.
(()=>{
  const APPS=['App A','App B','App C'],SYS=['Calendar','Shop data','Files','Bookings']
  const ends=(p,s,a)=>{const o={}
    APPS.forEach((t,i)=>o[p+'a'+i]={at:[2,40+i*100,23],m:[2,40+i*120,31],t,s:a,c:10})
    SYS.forEach((t,i)=>o[p+'s'+i]={at:[72,22+i*84,23],m:[64,24+i*96,32],t,s,c:6,k:s?undefined:'db'})
    return o}
  // One flow holds all three pictures; each step hides the other two.
  const nodes={...ends('d','',''),...ends('h','server','client'),
    mcp:{at:[41,150,17],m:[38,170,21],t:'MCP',s:'one shared format',c:3,k:'plain'},
    model:{at:[1,34,21],m:[2,24,42],t:'Model',s:'',c:2},
    client:{at:[38,34,21],m:[54,24,42],t:'Client',s:'inside the app',c:10},
    server:{at:[75,34,21],m:[54,240,42],t:'Server',s:'',c:3},
    system:{at:[75,235,21],m:[2,240,42],t:'Calendar',s:'the real system',c:6,k:'db'}
  }
  const ids=Object.keys(nodes),only=test=>ids.filter(id=>!test(id))
  const isDirect=id=>/^d[as]\d/.test(id),isShared=id=>/^h[as]\d/.test(id)||id==='mcp',isPath=id=>['model','client','server','system'].includes(id)
  const watch=Kit.flow({note:'Three apps, four systems, all invented.',h:360,mh:420,nodes,
    links:[...APPS.flatMap((_,a)=>SYS.map((_,s)=>['da'+a,'ds'+s])),...APPS.map((_,i)=>['ha'+i,'mcp']),...SYS.map((_,i)=>['mcp','hs'+i]),['model','client'],['client','server'],['server','system']],
    steps:[
    {hide:only(isDirect)},
    {hide:only(isShared)},
    {hide:only(isPath),hot:['client','server'],say:{model:['sees 1 tool: list_events',.85],server:'calendar tools'},send:[{a:'client',b:'server',t:'tools/list',from:0,to:.3},{a:'server',b:'client',t:'tool list',c:3,from:.33,to:.63},{a:'client',b:'model',t:'descriptions',c:3,from:.66,to:.95}]},
    {hide:only(isPath),ms:3000,hot:['server','system'],say:{model:['has the events',.95],server:['runs list_events',.45]},mark:{system:['ok',.6]},send:[{a:'model',b:'client',t:'list_events',c:2,from:0,to:.15},{a:'client',b:'server',t:'tools/call',from:.17,to:.34},{a:'server',b:'system',t:'look up',c:3,from:.37,to:.5},{a:'system',b:'server',t:'2 events',c:6,from:.53,to:.66},{a:'server',b:'client',t:'result',c:6,from:.69,to:.83},{a:'client',b:'model',t:'result',c:6,from:.85,to:1}]}
  ]})

  const TOOL={name:'list_events',description:"List one person's events on a date.",inputSchema:{type:'object',properties:{person:{type:'string'},date:{type:'string'}},required:['person','date']}}
  const EVENTS={'Priya 2027-01-14':'09:30 to 11:00 Design; 14:00 to 15:00 Client call'}
  const KINDS={
    list:{t:'List tools',method:'tools/list',params:{},say:'The reply lists each tool: a name, a description for the model to read, and an inputSchema saying which arguments it takes.'},
    call:{t:'Call a tool',method:'tools/call',params:{name:'list_events',arguments:{person:'Priya',date:'2027-01-14'}},say:'The tool ran, so isError is false. Nothing here says the tool is safe. Your app still has to decide whether to allow the call.'},
    missing:{t:'Call with a missing argument',method:'tools/call',params:{name:'list_events',arguments:{person:'Priya'}},say:'Still a result, with isError set to true and a message in words. The model can read it, add the date and try again.'},
    unknown:{t:'Ask for an unknown tool',method:'tools/call',params:{name:'delete_everything',arguments:{}},say:'No result at all, only an error with code -32602. There is no such tool, so the request itself was wrong.'},
    discover:{t:'Discover',method:'server/discover',params:{},say:'server/discover asks what the server supports. A client may use it, but doesn’t have to before other requests.'}
  }
  function server(req){
    const{id,method,params}=req,ok=r=>({jsonrpc:'2.0',id,result:{resultType:'complete',...r}}),err=(code,message)=>({jsonrpc:'2.0',id,error:{code,message}})
    if(method==='server/discover')return ok({supportedVersions:['2026-07-28'],capabilities:{tools:{}},_meta:{'io.modelcontextprotocol/serverInfo':{name:'ToyCalendar',version:'1.0.0'}},ttlMs:3600000,cacheScope:'public'})
    if(method==='tools/list')return ok({tools:[TOOL],ttlMs:300000,cacheScope:'public'})
    if(method!=='tools/call')return err(-32601,'Method not found')
    if(params.name!==TOOL.name)return err(-32602,`Unknown tool: ${params.name}`)
    const a=params.arguments||{},gone=TOOL.inputSchema.required.filter(k=>!a[k]),text=gone.length?`missing argument: ${gone.join(', ')}`:EVENTS[`${a.person} ${a.date}`]||'no events'
    return ok({content:[{type:'text',text}],isError:!!gone.length})
  }
  const request=(k,id=1)=>({jsonrpc:'2.0',id,method:KINDS[k].method,params:{...KINDS[k].params,_meta:'…'}})
  const counts=(a,s)=>({without:a*s,with:a+s})
  // Short objects on one line, so the two messages stay readable side by side.
  const json=(v,pad='')=>{
    const flat=JSON.stringify(v)
    if(typeof v!=='object'||flat.length<=60)return flat
    const inner=pad+' ',rows=Array.isArray(v)?v.map(x=>inner+json(x,inner)):Object.entries(v).map(([k,x])=>`${inner}${JSON.stringify(k)}: ${json(x,inner)}`)
    return(Array.isArray(v)?'[':'{')+'\n'+rows.join(',\n')+'\n'+pad+(Array.isArray(v)?']':'}')
  }

  function tryIt(root){
    const u=Kit.ui(root,'An invented calendar server. _meta is shortened to {…}: it carries the protocol version and what the client can do.')
    const row=u.row(),btns={},out=u.live()
    let n=0
    function send(k){
      Object.entries(btns).forEach(([x,b])=>{b.classList.toggle('k-main',x===k);b.setAttribute('aria-pressed',x===k)})
      const req=request(k,++n),res=server(req),bad=res.error||res.result.isError
      out.innerHTML=`<div class="k-two"><div>${Kit.card('Request: client to server',json(req).replace('"_meta": "…"','"_meta": {…}').replace('"_meta":"…"','"_meta":{…}'),{c:10,mono:true})}</div><div>${Kit.card('Reply: server to client',json(res),{c:res.error?8:bad?7:6,mono:true,mark:bad?'bad':'ok'})}</div></div><p>${Kit.esc(KINDS[k].say)}</p>`
    }
    for(const k in KINDS)btns[k]=u.button(KINDS[k].t,()=>send(k),row)
    send('list')
    u.head('How many connections?')
    let apps=3,sys=4
    u.slider('Apps',{min:1,max:8,value:apps},v=>{apps=v;paint()});u.slider('Systems',{min:1,max:8,value:sys},v=>{sys=v;paint()})
    const tally=u.live()
    function paint(){
      const c=counts(apps,sys)
      tally.innerHTML=Kit.bar('Without MCP: apps × systems',c.without,64,String(c.without),8)+Kit.bar('With MCP: apps + systems',c.with,64,String(c.with),6)
        +`<p>${c.with<c.without?`MCP means ${c.without-c.with} fewer pieces to build. The gap widens as both numbers grow.`:'At this size MCP saves no pieces. It pays off when several apps share several systems.'}</p>`
    }
    paint()
  }
  Kit.add('mcp',4,watch,tryIt);SCENES.mcp.math={server,request,counts}
})()
