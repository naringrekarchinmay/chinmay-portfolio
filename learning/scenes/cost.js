// What a request costs: tokens in and out, history sent again, and scale. Token counts in CH3.cost are recorded; prices are made up.
(()=>{
  const KEEP=6 // turns kept by the window: the new message and the 5 exchanges before it
  const turnIn=(t,o)=>{const n=o.window?Math.min(t,KEEP):t;return o.system+n*o.user+(n-1)*o.answer}
  const money=(tin,tout,pin,pout)=>(tin*pin+tout*pout)/1e6
  const total=turns=>turns.reduce((s,t)=>({in:s.in+t.in,out:s.out+t.out}),{in:0,out:0})
  function chat(o){
    const ins=Array.from({length:o.turns},(_,i)=>turnIn(i+1,o)),tin=ins.reduce((a,b)=>a+b,0),tout=o.turns*o.answer
    const system=o.turns*o.system,fresh=o.turns*o.user,old=tin-system-fresh,cost=money(tin,tout,o.pin,o.pout)
    return{ins,in:tin,out:tout,system,fresh,old,cost,share:cost?money(old,0,o.pin,0)/cost:0}
  }
  const num=v=>Math.round(v).toLocaleString('en-US')
  const amt=v=>v===0?'0':v<1?String(+v.toPrecision(2)):v.toLocaleString('en-US',{maximumFractionDigits:v<100?2:0})

  let spec
  const watch=root=>{
    const T=CH3.cost.turns,sum=total(T),one=money(sum.in,sum.out,2,10),col=(t,v,c,s=num(v))=>({t,v,c,s})
    spec=spec||Kit.chart({note:'Example prices, chosen for easy sums: 2.00 per million tokens in, 10.00 per million out.',h:300,steps:[
      {y:'Price per million tokens',ymax:12,fmt:v=>v,cols:[col('Tokens in',2,3,'2.00'),col('Tokens out',10,2,'10.00')],sum:'Two meters. At these prices a token out costs 5 times a token in.'},
      {x:'Turn of one recorded café chat',y:'Tokens in',ymax:500,fmt:num,cols:T.map((t,i)=>col(String(i+1),t.in,3)),sum:'The questions stay short, but the history is sent again every turn.'},
      {y:'Tokens in',ymax:2400,fmt:num,cols:[col('Turn 8 alone',T[7].in,3),col('All 8 turns',sum.in,7)],sum:`The whole chat reads ${(sum.in/T[7].in).toFixed(1)} times what its last turn does.`},
      {x:'Chats like this one, per day',y:'Cost over 30 days',ymax:2400,fmt:num,cols:[100,1000,10000].map(n=>col(num(n),one*n*30,2)),sum:`One chat costs ${one.toPrecision(3)}. At 10,000 a day that is ${num(one*3e5)} a month.`}
    ]})
    return spec(root)
  }

  function tryIt(root){
    const u=Kit.ui(root,'Example prices, chosen for easy sums: 2.00 per million tokens in, 10.00 per million out. Look up the live price page before you budget.')
    const o={system:500,turns:8,user:30,answer:150,pin:2,pout:10,window:false};let day=30
    const perDay=v=>Math.round(10**(v/10))
    const top=u.live(),grid=u.div('k-two'),left=u.div('',grid),right=u.div('',grid)
    const s=(k,label,min,max,step,to,fmt=num)=>u.slider(label,{min,max,step,value:o[k],fmt},v=>{o[k]=v;paint()},to)
    s('system','System prompt tokens',0,5000,50,left);s('turns','Turns in a chat',1,40,1,left);s('user','Tokens per user message',10,500,10,left);s('answer','Tokens per answer',20,1000,10,left)
    u.slider('Chats per day',{min:0,max:50,step:1,value:day,fmt:v=>num(perDay(v))},v=>{day=v;paint()},right)
    s('pin','Price per million tokens in',0,20,.5,right,v=>v.toFixed(2));s('pout','Price per million tokens out',0,60,.5,right,v=>v.toFixed(2))
    u.toggle(`Keep only the last ${KEEP} turns (the new message and ${KEEP-1} before it)`,false,v=>{o.window=v;paint()},right)
    const bars=u.div(''),plot=u.div('')
    function paint(){
      const c=chat(o),full=chat({...o,window:false}),n=perDay(day),month=c.cost*n*30
      top.innerHTML=`<div class="k-two">${Kit.card('One chat',amt(c.cost),{c:3})}${Kit.card(`30 days at ${num(n)} chats a day`,amt(month),{c:2})}${Kit.card('Share of the bill that is old messages sent again',Math.round(c.share*100)+'%',{c:7})}</div>`
        +`<p>${o.turns===1?'One turn, so there is no history yet.':o.window?(o.turns>KEEP?`The window saves ${amt((full.cost-c.cost)*n*30)} over 30 days, but the model forgets anything older.`:`The window changes nothing until a chat passes ${KEEP} turns.`):`The last turn sends ${num(c.ins[o.turns-1])} tokens in. The first sends ${num(c.ins[0])}.`}</p>`
      const part=(label,tok,price,col)=>{const v=tok*price/1e6;return Kit.bar(label,v,c.cost||1,`${num(tok)} tokens · ${amt(v)}`,col)}
      bars.innerHTML='<h3 class="k-h">Where one chat’s money goes</h3>'+part('System prompt, every turn',c.system,o.pin,5)+part('New user messages',c.fresh,o.pin,3)+part('Old messages sent again',c.old,o.pin,7)+part('Answers',c.out,o.pout,2)
      const pts=a=>a.map((v,i)=>[i+1,v]),ymax=(n=>Math.ceil(Math.max(100,...full.ins)*1.15/n)*n)(Math.max(...full.ins)>4000?4000:400)
      Kit.drawChart(plot,{lines:o.window?[{pts:pts(full.ins),c:8,dash:true,t:'Whole history'},{pts:pts(c.ins),c:3,t:`Last ${KEEP} turns`}]:[{pts:pts(c.ins),c:3,t:'Tokens in'}],
        marks:[{x:o.turns,y:c.ins[o.turns-1],c:3,t:num(c.ins[o.turns-1])}],alt:'Tokens in for each turn of a chat'},
        {x:'Turn of the chat',y:'Tokens in per turn',xmin:1,xmax:Math.max(2,o.turns),xfmt:v=>Math.round(v),ymax,fmt:num,h:260})
    }
    paint();new ResizeObserver(paint).observe(plot.parentNode)
  }
  Kit.add('cost',4,watch,tryIt);SCENES.cost.math={turnIn,money,total,chat,KEEP}
})()
