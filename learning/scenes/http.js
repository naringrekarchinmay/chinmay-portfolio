// HTTP and API design: a request goes in, a status code and a body come back.
(()=>{
  const nodes={
    web:{at:[1,34,22],m:[2,26,42],t:'Browser',s:'',c:10,k:'person'},
    api:{at:[39,34,22],m:[54,26,42],t:'Your API',s:'',c:3},
    db:{at:[77,34,20],m:[54,186,42],t:'Database',s:'saved summaries',c:6,k:'db'}
  }
  const top=Kit.flow({note:'Invented example: an app that summarises PDFs.',h:150,mh:290,nodes,links:[['web','api'],['api','db']],steps:[
    {hot:['web'],send:[{a:'web',b:'api',t:'POST /summaries',from:.1,to:.8}]},
    {hot:['api'],say:{api:['checking, then working',.2]},mark:{api:['ok',.55]},send:[{a:'api',b:'db',t:'save',c:3,from:.55,to:.95}]},
    {hot:['web'],say:{db:'summary 17 saved'},mark:{web:['ok',.8]},send:[{a:'api',b:'web',t:'201, id 17',c:6,from:.15,to:.8}]},
    {hot:['db'],say:{db:['nothing changes',.8]},send:[{a:'web',b:'api',t:'GET it',from:0,to:.25},{a:'api',b:'db',t:'read 17',c:3,from:.25,to:.5},{a:'db',b:'api',t:'row 17',c:6,from:.5,to:.75},{a:'api',b:'web',t:'200',c:6,from:.75,to:1}]}
  ]})
  const L=(who,t,c,mark)=>({who,t,c,mark,mono:true})
  const paper=Kit.script({steps:[
    {lines:[L('Method','POST',10),L('Path','/summaries',10),L('Header','Content-Type: application/json',10),L('Body','{"title": "report.pdf"}',10)],sum:'A request: what to do, to what, and with what.'},
    {lines:[L('Check 1','Is the body valid JSON?',3,'ok'),L('Check 2','Is there a title?',3,'ok'),L('Work','Call the model, save the summary',3,'ok')],sum:'Check first, then do the work.'},
    {lines:[L('Status','201 Created',6,'ok'),L('Header','Location: /summaries/17',6),L('Body','{"id": 17, "title": "report.pdf"}',6)],sum:'A response: did it work, and what came back.'},
    {lines:[L('Request','GET /summaries/17',10),L('Status','200 OK',6,'ok'),L('Body','{"id": 17, "title": "report.pdf"}',6)],sum:'Read it as often as you like.'}
  ]})
  // Diagram on top, the actual text of the message underneath.
  const watch=root=>{
    const both=[top,paper].map(sc=>{const d=document.createElement('div');root.append(d);return sc(d)})
    return{show(s,a){both.forEach(x=>x.show(s,a))},destroy(){both.forEach(x=>x.destroy())}}
  }

  const START=()=>({next:18,items:{16:'lease.pdf',17:'report.pdf'}})
  const BODIES={good:'{"title": "notes.pdf"}',missing:'{"pages": 3}',broken:'{"title": "notes.pdf'}
  // The whole API. Returns the status, the body, why, and the list afterwards (the input is not changed).
  function handle(method,path,body,db){
    const out=(status,data,why,next=db)=>({status,data,why,db:next})
    const error=(status,why)=>out(status,{error:why},why)
    const m=/^\/summaries(?:\/(\d+))?$/.exec(path)
    if(!m)return error(404,'There is nothing at this path.')
    const id=m[1],allowed=id?['GET','DELETE']:['GET','POST']
    if(!allowed.includes(method))return error(405,`${method} is not allowed on ${path}. It accepts ${allowed.join(' and ')}.`)
    if(method==='POST'){
      let data
      try{data=JSON.parse(body)}catch(e){return error(400,'The body is not valid JSON, so the server can’t read it.')}
      if(!data||typeof data.title!=='string'||!data.title.trim())return error(422,'The JSON can be read, but it has no title, so it is not a valid summary request.')
      return out(201,{id:db.next,title:data.title},`Created. The new summary has its own address, /summaries/${db.next}.`,{next:db.next+1,items:{...db.items,[db.next]:data.title}})
    }
    if(!id)return out(200,Object.entries(db.items).map(([i,title])=>({id:+i,title})),'Here is the list. A long list would be sent one page at a time.')
    if(!(id in db.items))return error(404,`There is no summary ${id}.`)
    if(method==='GET')return out(200,{id:+id,title:db.items[id]},'Found it. Reading changes nothing.')
    const items={...db.items};delete items[id]
    return out(204,null,'Deleted. 204 means it worked and there is nothing to send back.',{next:db.next,items})
  }
  const NAMES={200:'OK',201:'Created',204:'No Content',400:'Bad Request',404:'Not Found',405:'Method Not Allowed',422:'Unprocessable Content'}

  function tryIt(root){
    const u=Kit.ui(root,'Simulation: a pretend API running in this page.')
    let db=START(),method='GET',path='/summaries',body='good',last
    u.choice('Method',[['GET','GET'],['POST','POST'],['DELETE','DELETE']],method,v=>{method=v;preview()})
    u.choice('Path',[['/summaries','/summaries'],['/summaries/17','/summaries/17'],['/summaries/99','/summaries/99']],path,v=>{path=v;preview()},u.div())
    const b=u.choice('Body to send',[['good','Good body'],['missing','Missing title'],['broken','Broken JSON']],body,v=>{body=v;preview()},u.div())
    const req=u.div(),row=u.row()
    u.button('Send request',send,row,true)
    u.button('Reset the list',()=>{db=START();last=null;paint()},row)
    const out=u.live(),list=u.div()
    function preview(){
      b.el.parentNode.style.display=method==='POST'?'':'none'
      req.innerHTML=Kit.card('Your request',`${method} ${path}${method==='POST'?'\n'+BODIES[body]:''}`,{c:10,mono:true})
    }
    function send(){
      const r=handle(method,path,BODIES[body],db),changed=r.db!==db
      const again=method==='DELETE'&&r.status===404&&last&&last.path===path&&last.method==='DELETE'&&last.r.status===204
      db=r.db;last={method,path,r,changed,again};paint()
    }
    function paint(){
      preview()
      if(!last)out.innerHTML='<p>Press “Send request”.</p>'
      else{
        const{r,changed,again}=last,good=r.status<300
        out.innerHTML=Kit.card(`${r.status} ${NAMES[r.status]}`,r.data===null?'(empty body)':Array.isArray(r.data)?r.data.map(x=>JSON.stringify(x)).join('\n'):JSON.stringify(r.data),{c:good?6:8,mark:good?'ok':'bad',mono:true})
          +`<p style="margin-top:10px"><b>Why:</b> ${Kit.esc(r.why)} ${good?'':'A 4xx code means the request is the problem.'} ${changed?'The list changed.':'The list did not change.'}${again?' Repeating the delete got a different status, but the list is in the same state as after the first one.':''}</p>`
      }
      list.innerHTML=Kit.table(['Address','Title'],Object.entries(db.items).map(([i,t])=>[`/summaries/${i}`,t]))
    }
    last={method,path,r:handle(method,path,'',db),changed:false};paint()
  }
  Kit.add('http',4,watch,tryIt);SCENES.http.math={handle,START,BODIES}
})()
