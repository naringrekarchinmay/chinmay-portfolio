// Next-word scene, on real Qwen3.5 9B log-probabilities (data/predictions.js).
(()=>{
  // Sampling maths: pure functions, tested by test/sampling.test.js.
  const softmax=(logprobs,T=1)=>{
    const z=logprobs.map(l=>l/T),m=Math.max(...z),e=z.map(v=>Math.exp(v-m)),t=e.reduce((a,b)=>a+b)
    return e.map(v=>v/t)
  }
  // Keep the smallest set of likeliest tokens whose total reaches p, then rescale. Ruled-out tokens get 0.
  const topP=(probs,p=1)=>{
    if(p>=1)return probs.slice()
    const out=probs.map(()=>0)
    let sum=0
    for(const i of probs.map((_,i)=>i).sort((a,b)=>probs[b]-probs[a])){out[i]=probs[i];sum+=probs[i];if(sum>=p-1e-9)break}
    return out.map(v=>v/sum)
  }
  const dist=(logprobs,T=1,p=1)=>topP(softmax(logprobs,T),p)
  const draw=(probs,rnd=Math.random)=>{
    let r=rnd(),last=0
    for(let i=0;i<probs.length;i++){if(!probs[i])continue;last=i;if((r-=probs[i])<0)return i}
    return last
  }
  const NAMES={' ':'space','\n':'new line','\n\n':'blank line',',':'comma',' ,':'spaced comma','.':'full stop',':':'colon','...':'dots',' (':'bracket',' **':'bold marks'}
  const label=t=>NAMES[t]||(/^\s*_+$/.test(t)?'fill-in gap':t.trim())
  const pct=v=>v===0?'0%':v<.01?'<1%':Math.round(v*100)+'%'
  window.Sampling={softmax,topP,dist,draw,label,pct}

  const esc=t=>Core.esc(t)
  const clamp=x=>Math.max(0,Math.min(1,x))
  const logs=i=>window.PRED[i].top.map(t=>t[1])
  const words=i=>window.PRED[i].top.map(t=>label(t[0]))
  const NOTE='Real scores from Qwen3.5 9B. Only its 20 likeliest tokens are included, rescaled to add up to 100%.'
  const COL=['#7aa7ff','#a58bff','#4fd8e0','#5fa8ff','#46d6b0','#7ddc74','#ffb454','#ff6f7d','#c08bff']
  const BAR=80

  const CSS=`<style>
.nw-box{color:var(--text,#e9ecfa);max-width:860px;margin:auto;container-type:inline-size}
.nw-note{font-size:16px;color:var(--soft,#b9c1e0);margin:0 0 12px;line-height:1.45}
.nw-sentence{font-size:clamp(21px,5cqw,30px);line-height:1.5;font-weight:600;margin:0 0 14px;min-height:3em}
.nw-slot{display:inline-block;min-width:3.4em;text-align:center;border-bottom:3px solid var(--act,#ffc46b);color:var(--act,#ffc46b)}
.nw-new{color:var(--act,#ffc46b)}
.nw-cell svg{display:block;width:56px;height:${BAR+18}px}
.nw-grid{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:8px}
@container (min-width:620px){.nw-watch{grid-template-columns:repeat(6,minmax(0,1fr))}.nw-watch svg{width:100%;height:auto;max-width:120px}}
@container (min-width:640px){.nw-try{grid-template-columns:repeat(9,minmax(0,1fr));gap:6px}.nw-try svg{width:100%;height:auto;max-width:96px}}
.nw-cell{display:flex;flex-direction:column;align-items:center;text-align:center;border:1px solid var(--line,#262d4d);border-radius:12px;background:var(--panel,#141931);padding:8px 2px;min-width:0;line-height:1.3}
.nw-cell.nw-hit{border:2px solid var(--act,#ffc46b);background:#2b2734}
.nw-cell.nw-out{border-style:dashed;background:transparent}
@container (max-width:639px){.nw-try svg{width:44px;height:${Math.round((BAR+18)*44/56)}px}.nw-try .nw-tally{margin-top:auto}}
.nw-cell polygon{stroke:var(--nw-c);stroke-width:1.4;fill:var(--nw-c);fill-opacity:.3}.nw-cell .t{fill-opacity:.6}
.nw-hit polygon{fill-opacity:.85}.nw-hit .t{fill-opacity:1}
.nw-out polygon{stroke:#8a93bd;stroke-dasharray:3 3;fill-opacity:0}.nw-out .t{fill-opacity:0}
.nw-val{font-size:19px;font-weight:700;font-variant-numeric:tabular-nums;min-height:1.3em}
.nw-word{font-size:18px;max-width:100%;overflow-wrap:anywhere}
.nw-sub{font-size:15px;color:var(--soft,#b9c1e0)}
.nw-tally{margin-top:auto;font-size:22px;font-weight:700;color:var(--act,#ffc46b);min-height:1.3em;font-variant-numeric:tabular-nums}
.nw-hint{margin:12px 0 0;font-size:18px;min-height:3em;line-height:1.5}
.nw-row{display:flex;flex-wrap:wrap;gap:8px;margin:0 0 14px}
.nw-box button{min-height:44px;padding:8px 14px;border-radius:10px;border:1px solid var(--line,#262d4d);background:var(--panel,#141931);color:inherit;font:inherit;font-size:17px;cursor:pointer;text-align:left}
.nw-box button[aria-pressed=true]{border:2px solid var(--act,#ffc46b)}
.nw-box button.nw-go{background:var(--act,#ffc46b);color:var(--act-ink,#1c1405);border-color:var(--act,#ffc46b);font-weight:700;padding:10px 22px}
.nw-sliders{display:grid;grid-template-columns:repeat(auto-fit,minmax(220px,1fr));gap:6px 24px;margin:0 0 14px}
.nw-sliders label{display:block;font-size:18px}.nw-sliders output{font-weight:700;color:var(--act,#ffc46b)}
.nw-sliders input{display:block;width:100%;height:44px;margin:0;accent-color:var(--act,#ffc46b)}
.nw-ends{display:flex;justify-content:space-between;font-size:15px;color:var(--soft,#b9c1e0)}
</style>`

  const cell=i=>`<div class="nw-cell" style="--nw-c:${COL[i]}"><svg viewBox="0 0 56 ${BAR+18}" aria-hidden="true"></svg><span class="nw-val"></span><span class="nw-word"></span><span class="nw-sub"></span><span class="nw-tally"></span></div>`
  // One glass column whose height is the share; 1.0 fills the box.
  function fill(el,o){
    const h=Math.max(3,(o.h||0)*BAR)
    el.className='nw-cell'+(o.hit?' nw-hit':'')+(o.out?' nw-out':'')
    el.querySelector('svg').innerHTML=Core.slab(4,BAR+7-h,24,10,h)
    el.querySelector('.nw-val').textContent=o.val
    el.querySelector('.nw-word').textContent=o.word
    el.querySelector('.nw-sub').textContent=o.sub||''
    el.querySelector('.nw-tally').textContent=o.tally??''
  }

  function watch(root){
    root.innerHTML=CSS+`<div class="nw-box"><p class="nw-note">${NOTE}</p><p class="nw-sentence"></p><div class="nw-grid nw-watch">${[0,1,2,3,4,5].map(cell).join('')}</div></div>`
    const cells=[...root.querySelectorAll('.nw-cell')],p0=dist(logs(0)),p3=dist(logs(3))
    // Fixed path of the highlight; it always ends on coffee (cell 0).
    const HOPS=[0,1,2,3,4,5,0,1,2,3,4,5,1,3,0]
    let step=0,cancel=()=>{}
    function render(k){
      const after=step===3,src=after?3:0,p=after?p3:p0,w=words(src),landed=step===2&&k>=1
      const hop=step===2?HOPS[Math.min(HOPS.length-1,Math.floor(k*HOPS.length))]:-1
      root.querySelector('.nw-sentence').innerHTML=esc(window.PRED[0].prompt)+(after?' <span class="nw-new">coffee</span>':'')+` <span class="nw-slot">${landed?'coffee':'&nbsp;'}</span>`
      cells.forEach((el,i)=>{
        if(step===0){const seen=k*6>=i
          return fill(el,{h:0,val:seen?logs(0)[i].toFixed(2):'',word:seen?w[i]:'',sub:'score'})}
        const g=step===2?1:clamp(k*1.25-i*.05)
        fill(el,{h:p[i]*g,val:g<1?Math.round(p[i]*g*100)+'%':pct(p[i]),word:w[i],hit:hop===i,sub:landed&&i===0?'picked':''})
      })
    }
    const stop=()=>{cancel();cancel=()=>{}}
    const calmed=()=>{if(Core.calm()){stop();render(1)}}
    addEventListener('motionchange',calmed)
    return{
      show(s,animate){stop();step=s;if(animate)cancel=Core.tween([900,1500,2300,1600][s],render);else render(1)},
      destroy(){stop();removeEventListener('motionchange',calmed)}
    }
  }

  function tryIt(root){
    root.innerHTML=CSS+`<div class="nw-box"><p class="nw-note">${NOTE}</p>
<div class="nw-row nw-prompts" role="group" aria-label="Prompt">${[0,1,2].map(i=>`<button type="button" data-i="${i}">${esc(window.PRED[i].prompt)}</button>`).join('')}</div>
<div class="nw-sliders"><div><label>Temperature <output></output><input class="nw-temp" type="range" min="0.1" max="2" step="0.1" value="1"></label><div class="nw-ends"><span>Predictable</span><span>Adventurous</span></div></div>
<div><label>Top-p <output></output><input class="nw-topp" type="range" min="0.1" max="1" step="0.05" value="1"></label><div class="nw-ends"><span>Only the top words</span><span>All 20</span></div></div></div>
<p class="nw-sentence"></p><div class="nw-row"><button type="button" class="nw-go nw-one">Draw one</button><button type="button" class="nw-go nw-many">Draw 50</button></div>
<div class="nw-grid nw-try">${[0,1,2,3,4,5,6,7,8].map(cell).join('')}</div><p class="nw-hint" aria-live="polite"></p></div>`
    const q=s=>root.querySelector(s),cells=[...root.querySelectorAll('.nw-cell')],temp=q('.nw-temp'),topp=q('.nw-topp')
    const [outT,outP]=root.querySelectorAll('output')
    let prompt=0,probs=[],tally=Array(20).fill(0),total=0,last=-1,queue=[],cancel=()=>{}
    function paint(){
      const w=words(prompt)
      cells.forEach((el,c)=>{
        const rest=c===8,ids=rest?probs.map((_,i)=>i).slice(8):[c]
        const v=ids.reduce((s,i)=>s+probs[i],0),out=ids.filter(i=>!probs[i]).length
        fill(el,{h:v,val:pct(v),word:rest?'others':w[c],out:out===ids.length,hit:ids.includes(last),
          sub:rest?(out===12?'ruled out by top-p':out?`${out} of 12 ruled out by top-p`:'12 more words'):out?'ruled out by top-p':'',
          tally:total?ids.reduce((s,i)=>s+tally[i],0):''})
      })
      q('.nw-sentence').innerHTML=esc(window.PRED[prompt].prompt)+` <span class="nw-slot">${last<0?'&nbsp;':esc(w[last])}</span>`
    }
    // Draws not yet shown are dropped when a setting changes.
    const flush=()=>{cancel();queue=[]}
    const add=i=>{tally[i]++;total++;last=i}
    const summary=()=>{const b=tally.indexOf(Math.max(...tally))
      return`${total} draw${total===1?'':'s'}. ${total===1?`It picked “${words(prompt)[last]}”.`:`Most often “${words(prompt)[b]}”, ${tally[b]} times.`}`}
    function reset(){
      flush();tally=Array(20).fill(0);total=0;last=-1
      const T=+temp.value,P=+topp.value
      probs=dist(logs(prompt),T,P)
      outT.textContent=T.toFixed(1);outP.textContent=P.toFixed(2)
      root.querySelectorAll('.nw-prompts button').forEach((b,i)=>b.setAttribute('aria-pressed',i===prompt))
      paint()
      const n=probs.filter(Boolean).length
      q('.nw-hint').textContent=`${n} of 20 words can be drawn. The likeliest is “${words(prompt)[0]}” at ${pct(probs[0])}.`
    }
    function go(n){
      // Finish any draws still animating before adding more.
      cancel();queue.forEach(add);queue=[]
      const picks=Array.from({length:n},()=>draw(probs))
      queue=picks.slice()
      q('.nw-hint').textContent='Drawing.'
      let shown=0
      const reveal=k=>{const want=Math.floor(k*n+1e-9);while(shown<want){add(picks[shown++]);queue.shift()}paint()}
      cancel=Core.tween(n===1?350:1400,reveal,()=>{q('.nw-hint').textContent=summary()})
    }
    root.querySelectorAll('.nw-prompts button').forEach(b=>b.onclick=()=>{prompt=+b.dataset.i;reset()})
    temp.oninput=topp.oninput=reset
    q('.nw-one').onclick=()=>go(1)
    q('.nw-many').onclick=()=>go(50)
    reset()
  }

  ;(window.SCENES=window.SCENES||{})['next-word']={steps:4,watch,try:tryIt}
})()
