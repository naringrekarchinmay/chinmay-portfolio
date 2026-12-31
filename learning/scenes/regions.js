// Running in several regions: distance sets a floor, copies cut it, failover needs spare room.
(()=>{
  const nodes={
    va:{at:[1,34,23],m:[2,24,42],t:'Virginia',s:'',c:3,k:'db'},
    eu:{at:[39,34,22],m:[54,210,42],t:'Europe users',c:10,k:'person'},
    fra:{at:[76,34,21],m:[54,24,42],t:'Frankfurt',s:'',c:7,k:'db'},
    syd:{at:[1,230,23],m:[54,400,42],t:'Sydney users',c:2,k:'person'},
    au:{at:[39,230,22],m:[2,400,42],t:'Sydney copy',s:'',c:6,k:'db'}
  }
  const watch=Kit.flow({note:'Invented setup. 157 ms is the least a round trip to Virginia can take.',h:320,mh:490,nodes,links:[['syd','va'],['syd','au'],['va','au'],['eu','fra']],steps:[
    {hide:['au','eu','fra'],hot:['syd'],say:{va:'the only copy',syd:['waits at least 157 ms',.85]},send:[{a:'syd',b:'va',t:'request',c:2,from:0,to:.45},{a:'va',b:'syd',t:'answer',c:3,from:.5,to:.95}]},
    {hot:['au'],say:{au:'nearby',syd:['short trip',.8]},mark:{syd:['ok',.85]},send:[{a:'syd',b:'au',t:'request',c:2,from:0,to:.4},{a:'au',b:'syd',t:'answer',c:6,from:.45,to:.85}]},
    {hot:['va','au'],say:{va:'new price: $12',au:'still says $10'},mark:{au:['wait',.6]},send:[{a:'va',b:'au',t:'copy',c:3,rest:.55,from:0,to:.8}]},
    {hot:['va'],say:{au:['down',.15],va:['takes over, if it has room',.5],fra:'EU data stays here'},mark:{au:['bad',.15],va:['wait',.8]},cut:[['syd','au'],['va','au']],send:[{a:'syd',b:'va',t:'request',c:2,from:.3,to:.8},{a:'eu',b:'fra',t:'request',c:10,from:.3,to:.8}]}
  ]})

  const REG={va:{t:'Virginia',ll:[39.04,-77.49],cost:4000},fra:{t:'Frankfurt',ll:[50.11,8.68],cost:4400,eu:true},sin:{t:'Singapore',ll:[1.35,103.82],cost:4600},syd:{t:'Sydney',ll:[-33.87,151.21],cost:4800}}
  const CITY=[{t:'New York',ll:[40.71,-74.01],load:30},{t:'São Paulo',ll:[-23.55,-46.63],load:10},{t:'Paris',ll:[48.86,2.35],load:30,eu:true},{t:'Tokyo',ll:[35.68,139.69],load:20},{t:'Sydney',ll:[-33.87,151.21],load:10}]
  function km(a,b){
    const r=x=>x*Math.PI/180,h=Math.sin(r(b[0]-a[0])/2)**2+Math.cos(r(a[0]))*Math.cos(r(b[0]))*Math.sin(r(b[1]-a[1])/2)**2
    return 2*6371*Math.asin(Math.sqrt(h))
  }
  const rtt=d=>2*d/200000*1000
  const nearest=(c,ids,rule)=>ids.filter(i=>!(rule&&c.eu&&!REG[i].eu)).sort((a,b)=>km(c.ll,REG[a].ll)-km(c.ll,REG[b].ll))[0]
  // Each region is sized for its own normal traffic plus `spare` percent. `down` is the region knocked out.
  function plan(run,{rule=false,down='',spare=30}={}){
    const up=run.filter(i=>i!==down),normal={},load={}
    CITY.forEach(c=>{const i=nearest(c,run,rule);if(i)normal[i]=(normal[i]||0)+c.load})
    const cities=CITY.map(c=>{const at=nearest(c,up,rule),was=nearest(c,run,rule);if(at)load[at]=(load[at]||0)+c.load
      return{t:c.t,at,was,moved:at!==was,km:at?km(c.ll,REG[at].ll):null,ms:at?rtt(km(c.ll,REG[at].ll)):null}})
    const regions=up.map(i=>{const room=(normal[i]||0)*(1+spare/100),l=load[i]||0
      // A region nobody used before is sized like a fifth of all traffic.
      return{id:i,load:l,room:room||20*(1+spare/100)}})
    return{cities,regions,cost:run.reduce((a,i)=>a+REG[i].cost,0)}
  }

  function tryIt(root){
    const u=Kit.ui(root,'Distances are worked out from coordinates. Costs, traffic and capacity are made up.')
    let run=['va'],rule=false,down='',spare=30,calls=1
    const row=u.row();u.head('Run in',row)
    Object.keys(REG).forEach(i=>u.toggle(REG[i].t,i==='va',v=>{run=Object.keys(REG).filter(x=>x===i?v:run.includes(x));paint()},row))
    u.toggle('European users’ data stays in Europe',false,v=>{rule=v;paint()})
    u.choice('Knock out a region',[['','None'],...Object.keys(REG).map(i=>[i,'Lose '+REG[i].t])],'',v=>{down=v;paint()})
    const two=u.row('k-two'),a=u.div('',two),b=u.div('',two)
    u.slider('Spare room in each region',{min:0,max:200,step:10,value:30,fmt:v=>v+'%'},v=>{spare=v;paint()},a)
    u.slider('Model calls, one after another, per task',{min:1,max:30,value:1},v=>{calls=v;paint()},b)
    const out=u.live()
    function paint(){
      if(!run.length){out.innerHTML=Kit.card('No region is running','Tick at least one region. Right now nobody gets an answer.',{c:8,mark:'bad'});return}
      const p=plan(run,{rule,down,spare}),ms=v=>Math.round(v)+' ms'
      const rows=p.cities.map(c=>[c.t,{html:c.at?Kit.esc(REG[c.at].t)+(c.moved?' '+Kit.pill('moved',7):''):Kit.pill(rule&&CITY.find(x=>x.t===c.t).eu?'refused by the rule':'no region',8)},c.at?ms(c.ms):'none',c.at?`${((2000+c.ms)*calls/1000).toFixed(1)} s`:'none'])
      let h=Kit.table(['Users in','Served by','Least round trip',calls>1?`${calls} calls`:'With a 2 s model'],rows)
      const hit=down&&run.includes(down)?p.cities.filter(c=>c.moved):[]
      if(down&&!run.includes(down))h+=Kit.card(`${REG[down].t} was not running`,'Losing it changes nothing.',{c:3})
      else if(down)h+=Kit.card(`${REG[down].t} is down`,hit.length?`Affected: ${hit.map(c=>c.t).join(', ')}. ${hit.every(c=>!c.at)?'They get no answer.':'Their traffic has to move or be refused.'}`:'No users were being served there.',{c:8,mark:'bad'})
      h+=p.regions.filter(r=>r.load).map(r=>{const over=r.load>r.room+1e-9
        return Kit.bar(`${REG[r.id].t}: ${over?`over capacity, ${Math.round((1-r.room/r.load)*100)}% of requests slowed or refused`:'has room'}`,r.load,Math.max(r.load,r.room),`${Math.round(r.load)} of ${Math.round(r.room)}`,over?8:6)}).join('')
      if(rule&&p.cities.some(c=>c.t==='Paris'&&!c.at))h+=Kit.card('The rule blocks Paris','No region in Europe is up, and their data may not go elsewhere.',{c:7})
      const worst=Math.max(0,...p.cities.map(c=>c.ms||0))
      h+=`<p>Monthly cost: <b>$${p.cost.toLocaleString('en-US')}</b> (made up).</p><p>${calls>1?`At ${calls} calls, the worst round trip adds ${(worst*calls/1000).toFixed(1)} s before anyone counts the model.`:`One call: the worst round trip, ${ms(worst)}, is small beside a model that takes 2 s. Move the calls slider to see it add up.`}</p>`
      out.innerHTML=h
    }
    paint()
  }
  Kit.add('regions',4,watch,tryIt);SCENES.regions.math={km,rtt,plan,REG}
})()
