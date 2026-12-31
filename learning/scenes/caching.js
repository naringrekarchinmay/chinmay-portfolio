// Caching scene. Timings are measured (data/recordings.js); block sizes are examples.
(()=>{
  const BLOCKS={
    instructions:{name:'Instructions',tokens:300,c:'#7aa7ff',a:'You answer staff questions.',b:'You answer staff questions.'},
    handbook:{name:'Handbook',tokens:2500,c:'#a58bff',a:'The staff handbook.',b:'The staff handbook.'},
    date:{name:'Date and time',tokens:17,c:'#ffb454',a:'Monday 09:00',b:'Tuesday 14:30'},
    question:{name:'Question',tokens:20,c:'#ff9ecb',a:'How much leave do I get?',b:'Can I work from home?'}
  }
  const START=['instructions','handbook','date','question']
  // A block of request B is reused only if it and everything before it is identical to request A.
  const reuse=order=>{
    let same=true
    const blocks=order.map(id=>{same=same&&BLOCKS[id].a===BLOCKS[id].b;return{id,reused:same}})
    const total=order.reduce((s,id)=>s+BLOCKS[id].tokens,0)
    return{blocks,total,reused:blocks.reduce((s,x)=>s+(x.reused?BLOCKS[x.id].tokens:0),0)}
  }
  const esc=t=>Core.esc(t)
  const clamp=x=>Math.max(0,Math.min(1,x))
  const n=x=>x.toLocaleString('en-US')
  const secs=ms=>(ms/1000).toFixed(ms<1000?2:1)+' s'
  const runs=()=>(window.REC&&window.REC.caching)||null

  const CSS=`<style>
.kc-box{color:var(--text,#e9ecfa);max-width:680px;margin:auto}
.kc-box p{margin:0;max-width:none}
.kc-note{font-size:16px;color:var(--soft,#b9c1e0);line-height:1.45}
.kc-box .kc-note{margin:0 0 12px}
.kc-box .kc-wnote{min-height:2.9em}
.kc-grid{display:grid;grid-template-columns:76px repeat(3,minmax(0,1fr));gap:6px;align-items:center;text-align:center}
.kc-grid b{font-size:16px}
.kc-tok{text-align:right;font-weight:650;font-size:17px;padding-right:4px}
.kc-new{color:var(--act,#ffc46b)}
.kc-cell{height:38px;display:grid;place-items:center;border-radius:8px;border:1.4px solid var(--line,#262d4d);font-size:15px;font-weight:650}
.kc-read{border-color:var(--act,#ffc46b);background:rgba(255,196,107,.3)}
.kc-kept{border-color:var(--c5,#46d6b0);background:rgba(70,214,176,.14);color:#a8f0dc}
.kc-none{border-style:dashed;opacity:.35}
.kc-sum{font-size:17px;font-weight:700;border-top:1.4px solid #46507a;padding-top:6px;font-variant-numeric:tabular-nums}
.kc-total{text-align:center;font-size:20px;font-weight:700;line-height:1.5;min-height:3em}
.kc-box .kc-total{margin:14px 0 0}
.kc-total .kc-note{font-weight:400}
.kc-two{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:12px}
.kc-h{font-weight:700;text-align:center;font-size:17px}
.kc-box .kc-h{margin:0 0 8px}
.kc-block{position:relative;border:1.4px solid var(--c);border-radius:10px;background:color-mix(in srgb,var(--c) 16%,transparent);padding:6px 8px;margin-bottom:6px;min-height:76px;display:flex;flex-direction:column;justify-content:center;text-align:center;line-height:1.3;font-size:15px;transform-origin:center}
.kc-block strong{font-size:16px}
.kc-handbook{min-height:104px}
.kc-state{font-weight:700;font-size:15px}
.kc-block.kc-reused{border-color:var(--c5,#46d6b0);box-shadow:inset 0 0 0 2px var(--c5,#46d6b0)}
.kc-reused .kc-state{color:#7ff0cf}
.kc-block.kc-redo{border-color:var(--c8,#ff6f7d);border-style:dashed;background:rgba(255,111,125,.16)}
.kc-redo .kc-state{color:#ff9aa4}
.kc-changed{color:var(--act,#ffc46b)}
.kc-bars{margin:14px 0 0;padding:0;list-style:none}
.kc-box .kc-bars li{margin:10px 0 0;max-width:none;font-size:16px;line-height:1.35}
.kc-bars li::first-letter{text-transform:uppercase}
.kc-bars .kc-line{display:grid;grid-template-columns:minmax(0,1fr) 64px;gap:10px;align-items:center;margin-top:4px}
.kc-bars i{display:block;height:18px;border-radius:5px;border:1.4px solid var(--g);background:color-mix(in srgb,var(--g) 45%,transparent);min-width:3px}
.kc-bars b{text-align:right;font-variant-numeric:tabular-nums;font-size:17px}
.kc-list{list-style:none;margin:0 0 16px;padding:0}
.kc-box .kc-list li{display:grid;grid-template-columns:minmax(0,1fr) 48px 48px;gap:8px;align-items:center;margin:0 0 6px;max-width:none;border:1.4px solid var(--c);border-radius:10px;background:color-mix(in srgb,var(--c) 14%,transparent);padding:4px 4px 4px 12px;line-height:1.3}
.kc-list small{display:block;font-size:15px;color:var(--soft,#b9c1e0)}
.kc-box button{width:48px;height:48px;border-radius:10px;border:1px solid var(--line,#262d4d);background:var(--panel,#141931);color:inherit;font:inherit;font-size:22px;line-height:1;cursor:pointer;padding:0}
.kc-box button[aria-disabled=true]{opacity:.3;cursor:default}
.kc-box button.kc-replay{width:auto;padding:0 18px;font-size:17px;margin-top:14px}
.kc-meter{height:20px;border-radius:6px;border:1.4px solid #46507a;overflow:hidden;background:rgba(255,111,125,.22)}
.kc-meter i{display:block;height:100%;background:var(--c5,#46d6b0)}
</style>`

  // Measured runs chosen by index, in the order: nothing cached, new question, exact repeat, changed at the top.
  const COLOURS=['#ff6f7d','#46d6b0','#46d6b0','#ff6f7d']
  function bars(ids,k){
    const R=runs()
    if(!R)return'<p class="kc-note">The recorded timings could not load.</p>'
    const max=Math.max(...R.map(r=>r.ms))
    return`<ul class="kc-bars">${ids.map((i,j)=>{const g=clamp(k*1.5-j*.2)
      return`<li>${esc(R[i].name)}<span class="kc-line"><span><i style="--g:${COLOURS[i]};width:${(R[i].ms/max*100*g).toFixed(2)}%"></i></span><b>${g===1?secs(R[i].ms):''}</b></span></li>`}).join('')}</ul>`
  }
  const block=(id,which,state,label,extra='')=>{const B=BLOCKS[id],changed=B.a!==B.b
    return`<div class="kc-block kc-${id} ${state}" style="--c:${B.c};${extra}"><strong>${B.name}</strong><span class="${changed&&which==='b'?'kc-changed':''}">${esc(B[which])}</span><span>${n(B.tokens)} tokens</span><span class="kc-state">${label}</span></div>`}

  // Steps 1 and 2: rows are tokens, columns are the three runs that each produce one new word.
  const TOKENS=['The','capital','of','France','is','Paris','.']
  function grid(cached,k){
    const sizes=[5,6,7],read=(col,row)=>row<sizes[col]&&(!cached||col===0||row===sizes[col]-1)
    // Work happens in order, one token at a time.
    const order=[];sizes.forEach((s,col)=>{for(let row=0;row<s;row++)if(read(col,row))order.push(col+':'+row)})
    const done=Math.floor(k*order.length+1e-9),at=key=>order.indexOf(key)
    let h=`<div class="kc-grid"><span></span><b>word 1</b><b>word 2</b><b>word 3</b>`
    TOKENS.forEach((t,row)=>{
      h+=`<span class="kc-tok${row>4?' kc-new':''}">${t}</span>`
      sizes.forEach((s,col)=>{
        if(row>=s)h+='<span class="kc-cell kc-none"></span>'
        else if(read(col,row))h+=at(col+':'+row)<done?'<span class="kc-cell kc-read">read</span>':'<span class="kc-cell"></span>'
        else h+=order.filter((o,i)=>i<done&&+o[0]===col-1).length||done>=order.length?'<span class="kc-cell kc-kept">kept</span>':'<span class="kc-cell"></span>'
      })
    })
    const per=sizes.map((s,col)=>order.filter((o,i)=>i<done&&+o[0]===col).length)
    h+=`<span class="kc-tok kc-sum">read</span>${per.map(p=>`<span class="kc-sum">${p}</span>`).join('')}</div>`
    const total=per.reduce((a,b)=>a+b)
    return h+`<p class="kc-total">${total} token readings for 3 new words<br><span class="kc-note">${cached?'“kept” means its keys and values are already stored':'everything is read again for each new word'}</span></p>`
  }

  // Steps 3 and 4: two requests, block by block.
  function requests(top,k){
    const order=top?['date','instructions','handbook','question']:START,r=reuse(order)
    const b=r.blocks.map((x,i)=>{
      const arrive=clamp(k*2.4-i*.35),shown=arrive>.55
      const label=!shown?'&nbsp;':x.reused?'reused':'read'
      // Step 3: reused blocks slide across from request 1. Step 4: each block tips over in turn.
      const move=x.reused?`transform:translateX(${(-108*(1-clamp(arrive*1.6))).toFixed(1)}%)`:top?`transform:rotate(${(Math.sin(clamp((arrive-.4)*2.2)*Math.PI)*(i%2?3:-3)).toFixed(2)}deg)`:''
      return block(x.id,'b',shown?(x.reused?'kc-reused':'kc-redo'):'',label,move)}).join('')
    const R=runs()
    return`<div class="kc-two"><div><p class="kc-h">Request 1</p>${order.map(id=>block(id,'a','','read')).join('')}</div><div><p class="kc-h">Request 2</p>${b}</div></div>
<p class="kc-total">${n(Math.round(r.reused*clamp(k*1.3)))} of ${n(r.total)} tokens reused</p>
<p class="kc-note">Measured times to read a prompt of about 2,840 tokens:</p>${k>.6||!R?bars(top?[0,3]:[0,1],clamp((k-.6)/.4)):bars(top?[0,3]:[0,1],0)}`
  }

  function watch(root){
    root.innerHTML=CSS+`<div class="kc-box"><p class="kc-note kc-wnote"></p><div class="kc-host"></div></div>`
    const host=root.querySelector('.kc-host'),note=root.querySelector('.kc-wnote')
    let step=0,cancel=()=>{}
    function render(k){
      note.textContent=step<2?'A tiny example to count the work':'Block sizes are examples. Times are measured: Qwen3.5 9B on an Apple M4.'
      host.innerHTML=step<2?grid(step===1,k):requests(step===3,k)
    }
    const stop=()=>{cancel();cancel=()=>{}}
    const calmed=()=>{if(Core.calm()){stop();render(1)}}
    addEventListener('motionchange',calmed)
    return{
      // Undo the tween's ease-out so work ticks along at an even pace.
      show(s,animate){stop();step=s
        // Hold the tallest step's height so the player's buttons stay put.
        host.style.minHeight='';host.innerHTML=requests(true,1);host.style.minHeight=host.offsetHeight+'px'
        if(animate)cancel=Core.tween([2400,1800,2400,2400][s],e=>render(1-Math.cbrt(1-e)));else render(1)},
      destroy(){stop();removeEventListener('motionchange',calmed)}
    }
  }

  function tryIt(root){
    root.innerHTML=CSS+`<div class="kc-box"><p class="kc-note">Block sizes are examples. Put the blocks in any order. Both requests use it; only the date and the question change between them.</p>
<ol class="kc-list" aria-label="Order of the prompt blocks"></ol><div class="kc-two kc-compare"></div>
<p class="kc-total" aria-live="polite"></p><div class="kc-meter" aria-hidden="true"><i></i></div>
<p class="kc-h" style="margin-top:28px">Real timings</p><p class="kc-note">Time for Qwen3.5 9B to read a prompt of about 2,840 tokens on an Apple M4. Measured once for these four cases, not for your order above.</p><div class="kc-times"></div><p><button type="button" class="kc-replay">Replay bars</button></p></div>`
    const q=s=>root.querySelector(s),list=q('.kc-list')
    let order=START.slice(),cancel=()=>{},c2=()=>{}
    function paint(){
      const r=reuse(order)
      list.innerHTML=order.map((id,i)=>{const B=BLOCKS[id]
        return`<li style="--c:${B.c}"><span><strong>${B.name}</strong><small>${n(B.tokens)} tokens${B.a!==B.b?', changes':', same every time'}</small></span>${[[-1,'↑','up',i===0],[1,'↓','down',i===order.length-1]].map(([d,a,w,end])=>`<button type="button" data-id="${id}" data-d="${d}" aria-label="Move ${B.name} ${w}" aria-disabled="${end}">${a}</button>`).join('')}</li>`}).join('')
      list.querySelectorAll('button').forEach(b=>b.onclick=()=>move(b.dataset.id,+b.dataset.d))
      q('.kc-compare').innerHTML=[['a','Request 1'],['b','Request 2']].map(([w,title])=>`<div><p class="kc-h">${title}</p>${r.blocks.map(x=>w==='a'?block(x.id,w,'','read'):block(x.id,w,x.reused?'kc-reused':'kc-redo',x.reused?'reused':'read again')).join('')}</div>`).join('')
      q('.kc-total').textContent=`${n(r.reused)} of ${n(r.total)} tokens reused (${Math.round(r.reused/r.total*100)}%). ${n(r.total-r.reused)} to read.`
      q('.kc-meter i').style.width=r.reused/r.total*100+'%'
    }
    function move(id,d){
      const i=order.indexOf(id),j=i+d
      if(j<0||j>=order.length)return
      ;[order[i],order[j]]=[order[j],order[i]]
      paint()
      list.querySelector(`button[data-id="${id}"][data-d="${d}"]`).focus()
      cancel()
      const els=[...q('.kc-compare').lastElementChild.querySelectorAll('.kc-block')]
      cancel=Core.tween(700,k=>els.forEach((el,n)=>{const g=clamp(k*2-n*.3);el.style.opacity=.25+.75*g}))
    }
    const times=k=>q('.kc-times').innerHTML=bars([0,1,2,3],k)
    const grow=()=>{c2();c2=Core.tween(1600,times)}
    q('.kc-replay').onclick=grow
    paint();times(1)
    addEventListener('motionchange',()=>{if(Core.calm()){cancel();c2();paint();times(1)}})
  }

  window.CachingMath={BLOCKS,START,reuse}
  ;(window.SCENES=window.SCENES||{}).caching={steps:4,watch,try:tryIt}
})()
