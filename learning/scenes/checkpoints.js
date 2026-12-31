// Surviving a crash: save after each step, and send a key with the payment. Invented booking.
(()=>{
  const NAMES=['search','choose','pay','email','add'],PAY=2
  const bar=(l,i,t,c=2,k)=>({l,a:i,b:i+1,t,c,k})
  const run=(l,n)=>NAMES.slice(0,n).map((t,i)=>bar(l,i,t,i===PAY?7:2))
  const saved=(l,n)=>Array.from({length:n},(_,i)=>bar(l,i,'✓',6))
  const skip=l=>[0,1,2].map(i=>bar(l,i,'skip',6,'wait'))
  const crash=(x,t='crash')=>({x,t,c:8,l:0})

  const watch=Kit.lanes({note:'An invented train booking: five steps, drawn left to right.',max:5,unit:'steps',ticks:5,steps:[
    {lanes:['First run','Restart'],bars:[...run(0,3),bar(1,0,'search',8,'bad'),bar(1,1,'choose',8,'bad'),bar(1,2,'pay',8,'bad'),bar(1,3,'email'),bar(1,4,'add')],marks:[crash(3)],sum:'Nothing saved: the ticket is paid for twice.'},
    {lanes:['Run','Saved'],bars:[...run(0,5),...saved(1,5)],sum:'Each ✓ is a checkpoint on disk.'},
    {lanes:['First run','Saved','Restart'],bars:[...run(0,3),...saved(1,3),...skip(2),bar(2,3,'email'),bar(2,4,'add')],marks:[crash(3)],sum:'The restart begins at step 4. Paid once.'},
    {ms:3000,lanes:['First run','Saved','Restart','Money taken'],bars:[...run(0,3),...saved(1,2),bar(2,0,'skip',6,'wait'),bar(2,1,'skip',6,'wait'),bar(2,2,'pay',7),bar(2,3,'email'),bar(2,4,'add'),
      {l:3,a:2,b:3,t:'once',c:6}],marks:[crash(3,'crash after paying, before the ✓')],sum:'Pay is sent again with the same key, so no second charge.'}
  ]})

  // crash: index of the step it happens after. saved: whether that step's checkpoint was written first.
  function sim({crash,saved,checkpoints,keys}){
    const done=checkpoints?crash+(saved?1:0):0
    const first=NAMES.slice(0,crash+1),second=NAMES.slice(done)
    const paidFirst=crash>=PAY,paysAgain=done<=PAY
    return{done,first,second,payments:(paidFirst?1:0)+(paysAgain&&!(keys&&paidFirst)?1:0),repeated:Math.max(0,first.length-done),blocked:keys&&paidFirst&&paysAgain}
  }

  function tryIt(root){
    const u=Kit.ui(root,'Simulation with invented steps: search, choose, pay, email, add to calendar.')
    const o={crash:PAY,saved:false,checkpoints:true,keys:false}
    const change=(k,v)=>{o[k]=v;out.style.opacity=.3;hint.textContent='Settings changed. Press “Run and restart”.'}
    u.choice('The crash happens during or after',NAMES.map((n,i)=>[i,`${i+1}. ${n}`]),o.crash,v=>change('crash',v))
    u.choice('The crash comes',[[false,'before that step is saved'],[true,'after that step is saved']],o.saved,v=>change('saved',v))
    const row=u.row();u.toggle('Checkpoints',true,v=>change('checkpoints',v),row);u.toggle('Idempotency key on the payment',false,v=>change('keys',v),row)
    u.button('Run and restart',()=>paint(),u.row(),true)
    const hint=u.div('k-note'),out=u.live()
    function paint(){
      out.style.opacity='';hint.textContent=''
      const r=sim(o)
      const lane=(name,cells,mark)=>`<div class="k-lane"><b>${name}</b><div class="k-track">${cells.map(([i,t,c,k])=>`<i class="k-bar k-b-${k||'work'}" style="--c:var(--c${c});left:${i*20}%;width:20%"><span>${t}</span></i>`).join('')}${mark===undefined?'':`<u style="--c:var(--c8);left:${mark*20}%"></u>`}</div></div>`
      const again=NAMES.map((n,i)=>{
        if(i<r.done)return[i,'skip',6,'wait']
        if(i===PAY&&r.blocked)return[i,'key',6,'wait']
        return i<r.first.length?[i,n,8,'bad']:[i,n,2]
      })
      const pay=r.payments
      out.innerHTML=lane('First run',r.first.map((n,i)=>[i,n,i===PAY?7:2]),r.first.length)
        +(o.checkpoints?lane('Saved',Array.from({length:r.done},(_,i)=>[i,'✓',6])):'')
        +lane('Restart',again)
        +`<p class="k-note">Red line: the crash. Red boxes ran a second time. “skip”: already saved. “key”: the provider saw the same key and did not charge.</p>`
        +`<div class="k-two">${Kit.card('',`Payments made: ${pay}`,{c:pay>1?8:6,mark:pay>1?'bad':'ok'})}${Kit.card('',`Steps repeated: ${r.repeated}`,{c:r.repeated?7:6})}</div>`
        +`<p>${pay>1?(o.checkpoints?'The money left twice. The payment happened, but nothing saved says so.':'The money left twice. With nothing saved, the restart began at the top.')
          :r.blocked?'The payment step ran again, and the key stopped a second charge.'
          :r.repeated?'Some steps ran again, but the money left only once.'
          :'Nothing ran twice. The restart carried on from the last checkpoint.'}</p>`
    }
    paint()
  }
  Kit.add('checkpoints',4,watch,tryIt);SCENES.checkpoints.math={sim}
})()
