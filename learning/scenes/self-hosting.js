// Rent or run it yourself: an API bills by the token, a card bills by the hour, and memory decides what fits. All prices are made up.
(()=>{
  const HOURS=730,WORK=2e9,BYTES=2 // hours in a month, made-up working space, bytes per KV value
  const CARDS=[['16 GB card',16],['24 GB, such as the L4',24],['48 GB card',48],['80 GB, such as the H100',80],['141 GB, such as the H200',141]]
  // o: {api: per million tokens, hourly, speed: tokens/s, use: 0..1, hours: people-hours a month, rate: per person-hour}
  function costs(o){
    const fixed=o.hourly*HOURS+o.hours*o.rate,cap=o.speed*3600*HOURS,tokens=cap*o.use,self=tokens?fixed/tokens*1e6:Infinity
    const cross=o.api?fixed/o.api*1e6:Infinity,need=cross/(HOURS*3600)
    return{fixed,cap,tokens,self,cross,need,tooFast:need>o.speed,cheaper:self<o.api?'card':'api'}
  }
  // KV bytes = 2 × layers × KV values per layer × tokens × bytes, for every user at once.
  function memory(o){
    const weights=o.params*1e9*o.bits/8,kv=2*o.layers*(o.heads*o.head)*o.context*BYTES*o.users
    return{weights,kv,work:WORK,total:weights+kv+WORK}
  }
  const num=v=>Math.round(v).toLocaleString('en-US')
  const tok=v=>v>=1e9?+(v/1e9).toPrecision(3)+' billion':+(v/1e6).toPrecision(3)+' million'
  const money=v=>!isFinite(v)?'no limit':v<100?v.toFixed(2):num(v)
  const gb=v=>(v/1e9).toFixed(v<1e10?2:1)+' GB'

  // Watch: one invented month. API 2.00 per million, card 1.20 an hour.
  const BASE={api:2,hourly:1.2,speed:500,use:1,hours:0,rate:60}
  const watch=(()=>{
    const c=costs(BASE),xmax=c.cap/1e6,flat=c.fixed,api=m=>BASE.api*m
    const line=(pts,col,t)=>({pts,c:col,t}),A=line([[0,0],[xmax/2,api(xmax/2)],[xmax,api(xmax)]],2,'API: 2.00 per million tokens'),C=line([[0,flat],[xmax/2,flat],[xmax,flat]],7,'Card: 1.20 an hour')
    const o={x:'Tokens a month (millions)',y:'Cost a month',xmin:0,xmax,ymax:2800,fmt:num,xfmt:v=>num(v)}
    const chart=Kit.chart({note:'Made-up prices.',h:300,steps:[
      {...o,lines:[A],marks:[{x:0,y:0,c:2,t:'No use, no cost'}],sum:'The bill grows with every token.'},
      {...o,lines:[A,C],marks:[{x:0,y:flat,c:7,t:`${num(flat)} even when idle`}],sum:'The card costs the same busy or idle.'},
      {...o,lines:[A,C],marks:[{x:c.cross/1e6,y:flat,c:6,t:'They cross'}],sum:`Past ${tok(c.cross)} tokens a month, the card is cheaper. That is ${Math.round(c.cross/c.cap*100)}% of what it could make.`}
    ]})
    const bars=Kit.lanes({note:'Invented example: an 8 billion parameter model at 16 bits, 4 users at once.',max:24,unit:'GB',lanes:['Model needs','24 GB card'],steps:[
      {bars:[{l:0,a:0,b:16,t:'Weights 16',c:2},{l:0,a:16,b:20,t:'KV 4',c:3},{l:0,a:20,b:22,c:5},{l:1,a:0,b:24,t:'Memory 24',c:6}],sum:'Weights 16, KV cache 4 and working space 2 make 22 GB. It fits. If it didn’t, it would run far slower or not at all.'}
    ]})
    return Kit.mix([[chart,0],[chart,1],[chart,2],[bars,0]])
  })()

  function tryIt(root){
    const u=Kit.ui(root,'Every price and speed here is made up. Change them to match a real offer.')
    u.head('1. Price a card')
    const o={...BASE,hours:5},grid=u.div('k-two'),left=u.div('',grid),right=u.div('',grid)
    const s=(to,k,label,min,max,step,fmt)=>u.slider(label,{min,max,step,value:o[k],fmt},v=>{o[k]=v;price()},to)
    s(left,'api','API price per million tokens',.1,20,.1,v=>v.toFixed(2))
    s(left,'hourly','Card price per hour',.2,12,.1,v=>v.toFixed(2))
    s(left,'speed','Card speed for your model (tokens a second)',20,3000,20,num)
    u.slider('Use: share of the time the card is busy',{min:1,max:100,value:100,fmt:v=>v+'%'},v=>{o.use=v/100;price()},right)
    s(right,'hours','People-hours a month',0,160,1,num)
    s(right,'rate','Cost of one person-hour',10,200,5,num)
    const res=u.live(),plot=u.div('')
    function price(){
      const c=costs(o)
      res.innerHTML=`<div class="k-two">${Kit.card('API, per million tokens',money(o.api),{c:2,mark:c.cheaper==='api'?'ok':''})}${Kit.card('Your card, per million tokens',money(c.self),{c:7,mark:c.cheaper==='card'?'ok':''})}${Kit.card('Card and people, per month',num(c.fixed),{c:3})}</div>`
        +`<p>You’d serve ${tok(c.tokens)} tokens a month. ${c.cheaper==='card'?'At this volume the card is cheaper.':'At this volume the API is cheaper.'} The two cost the same at ${tok(c.cross)} tokens a month.</p>`
        +(c.tooFast?Kit.card('One card isn’t enough to break even',`You’d need ${num(c.need)} tokens a second around the clock, and this card gives ${num(o.speed)}. A second card adds its own bill.`,{c:8,mark:'bad'}):`<p>That is ${Math.round(c.cross/c.cap*100)}% use of this card.</p>`)
      const xmax=Math.max(c.cap,Math.min(c.cross*1.3,c.cap*3))/1e6,ymax=Math.max(c.fixed*1.6,o.api*c.tokens/1e6*1.15)
      const api=Math.min(xmax,ymax/o.api)
      Kit.drawChart(plot,{lines:[{pts:[[0,0],[api,api*o.api]],c:2,t:'API'},{pts:[[0,c.fixed],[c.cap/1e6,c.fixed]],c:7,t:'Card (ends at its top speed)'}],
        marks:[...(c.tooFast?[]:[{x:c.cross/1e6,y:c.fixed,c:6,t:'Same cost'}]),{x:c.tokens/1e6,y:c.fixed,c:3,t:'You'}],alt:'Monthly cost of the API and the card against tokens a month'},
        {x:'Tokens a month (millions)',y:'Cost a month',xmin:0,xmax,ymax,fmt:num,xfmt:num,h:270})
    }
    u.head('2. Will it fit?')
    u.div('k-note').textContent='KV bytes = 2 × layers × KV values per layer × tokens × 2 bytes, for each user. Plus 2 GB of working space, a made-up figure.'
    const m={params:8,bits:16,layers:32,heads:8,head:128,context:8192,users:1},g2=u.div('k-two'),l2=u.div('',g2),r2=u.div('',g2)
    const pick=(to,k,label,list,fmt=num)=>u.slider(label,{min:0,max:list.length-1,value:list.indexOf(m[k]),fmt:i=>fmt(list[i])},i=>{m[k]=list[i];fit()},to)
    pick(l2,'params','Parameters (billions)',[1,3,8,14,32,70,120,400])
    pick(l2,'bits','Bits per weight',[4,8,16])
    pick(l2,'context','Context length (tokens)',[2048,4096,8192,16384,32768,131072])
    pick(l2,'users','Users at once',[1,4,8,16,32,64,128])
    pick(r2,'layers','Layers',[16,32,48,64,80])
    pick(r2,'heads','KV heads',[1,2,4,8,16,32])
    pick(r2,'head','Head size',[64,128,256])
    const out=u.live()
    function fit(){
      const r=memory(m),ok=CARDS.filter(c=>r.total<=c[1]*1e9)
      out.innerHTML=`<p>Weights ${gb(r.weights)} + KV cache ${gb(r.kv)} + working ${gb(r.work)} = <b>${gb(r.total)}</b></p>`
        +CARDS.map(([t,size])=>{const fits=r.total<=size*1e9;return Kit.bar(`${fits?'✓ Fits':'✕ Too big'}: ${t}`,r.total,size*1e9,Math.round(r.total/(size*1e7))+'% of it',fits?6:8)}).join('')
        +`<p>${ok.length?`The smallest of these that holds it has ${ok[0][1]} GB.`:'None of these cards holds it. Use fewer bits, fewer users, a shorter context, or more than one card.'}</p>`
    }
    price();fit();new ResizeObserver(price).observe(plot.parentNode)
  }
  Kit.add('self-hosting',4,watch,tryIt);SCENES['self-hosting'].math={costs,memory,BASE,CARDS}
})()
