// Attention scene. The vectors are made up; the maths (dot product, softmax, weighted blend) is real.
// shortcut: one head, no sqrt(d) scaling and no residual add, to match the lesson's worked example.
(()=>{
  // Vector slots: [water, money, person (+) or movement (-)]. value: -1 is money, +1 is water.
  const W={
    She:{q:[0,0,1],k:[-1,-1,2]},
    walked:{q:[0,0,1],k:[-1,-1,-2]},
    took:{q:[0,0,1],k:[0,.5,-2],v:-.5},
    her:{q:[0,0,1],k:[-1,-1,1]},
    along:{q:[0,0,-1],k:[.5,0,-1],v:.5},
    the:{q:[0,0,-.5],k:[0,0,0]},
    river:{q:[0,0,-1],k:[2,0,0],v:1},
    savings:{q:[0,0,-1],k:[0,2,0],v:-1},
    to:{q:[0,0,-1],k:[-1,-1,0]},
    bank:{q:[1,1,0],k:[-1,-1,0]}
  }
  const S={A:'She walked along the river to the bank'.split(' '),B:'She took her savings to the bank'.split(' ')}
  const dot=(a,b)=>a.reduce((s,x,i)=>s+x*b[i],0)
  // The word at index i sees only itself and earlier words.
  const attend=(words,i)=>{
    const seen=words.slice(0,i+1),scores=seen.map(w=>dot(W[words[i]].q,W[w].k)),exps=scores.map(Math.exp),total=exps.reduce((a,b)=>a+b)
    const weights=exps.map(e=>e/total)
    return{seen,scores,exps,total,weights,blend:weights.reduce((s,w,j)=>s+w*(W[seen[j]].v||0),0)}
  }
  // Whole percentages that add up to exactly 100 (largest remainder).
  const percents=p=>{
    const out=p.map(x=>Math.floor(x*100)),left=100-out.reduce((a,b)=>a+b)
    p.map((x,i)=>[x*100-out[i],i]).sort((a,b)=>b[0]-a[0]).slice(0,left).forEach(([,i])=>out[i]++)
    return out
  }
  const num=x=>x.toFixed(1)
  const clamp=x=>Math.max(0,Math.min(1,x))
  const ROW=48

  const CSS=`<style>
.at-box{color:var(--text,#e9ecfa);max-width:680px;margin:auto}
.at-label{font-size:16px;color:var(--soft,#b9c1e0);margin:0 0 10px;line-height:1.4}
.at-sentence{font-size:19px;line-height:1.5;margin:0 0 12px}
.at-sentence b{color:var(--act,#ffc46b)}
.at-map{position:relative;height:214px;border:1px solid var(--line,#262d4d);border-radius:14px;overflow:hidden;background:linear-gradient(90deg,rgba(255,180,84,.24),rgba(255,180,84,.03) 48%,rgba(95,168,255,.03) 52%,rgba(95,168,255,.26))}
.at-map svg{display:block}
.at-pole{position:absolute;top:10px;display:flex;align-items:center;gap:8px;font-size:22px;font-weight:700}
.at-money{left:14px;color:var(--c7,#ffb454)}.at-water{right:14px;color:var(--c4,#5fa8ff)}
.at-mid{position:absolute;left:50%;top:48px;bottom:32px;border-left:2px dashed #46507a}
.at-axis{position:absolute;left:12%;right:12%;top:140px;height:0;border-top:2px solid #46507a}
.at-half{position:absolute;left:0;right:0;bottom:6px;text-align:center;font-size:16px;color:var(--soft,#b9c1e0)}
.at-trail{position:absolute;top:136px;height:8px;border-radius:4px}
.at-bank{position:absolute;top:56px;width:92px;margin-left:-46px;height:54px;display:grid;place-items:center;border-radius:12px;border:2px solid var(--text,#e9ecfa);background:#262d4d;font-size:24px;font-weight:700}
.at-pull{position:absolute;top:140px;border-radius:50%;transform:translate(-50%,-50%);border:2px solid}
.at-pname{position:absolute;top:160px;transform:translateX(-50%);font-size:16px;font-weight:600;white-space:nowrap}
.at-read{margin:8px 0 14px;font-size:18px;min-height:3.2em;line-height:1.45}
.at-head{display:grid;grid-template-columns:104px 56px minmax(24px,1fr) 76px;font-size:16px;color:var(--soft,#b9c1e0);text-align:center}
.at-net{display:grid;grid-template-columns:160px minmax(24px,1fr) 76px}
.at-row{display:grid;grid-template-columns:104px 56px;height:${ROW}px;align-items:center}
.at-box .at-word{height:44px;margin:0;padding:0 6px;border-radius:10px;border:1px solid var(--line,#262d4d);background:var(--panel,#141931);color:inherit;font-family:inherit;font-size:18px;font-weight:600;line-height:1.1;display:grid;place-content:center;text-align:center}
.at-word small{display:block;font-size:15px;font-weight:400;color:var(--soft,#b9c1e0)}
.at-box button.at-word{cursor:pointer}
.at-box button.at-word[aria-pressed=true]{border:2px solid var(--act,#ffc46b)}
.at-val{text-align:center;font-size:18px;font-variant-numeric:tabular-nums;font-weight:600}
.at-lines{width:100%;height:100%;overflow:visible;display:block}
.at-me{align-self:center;justify-self:stretch;min-height:64px;border-radius:12px;border:2px solid var(--c2,#a58bff);background:rgba(165,139,255,.18);display:grid;place-content:center;text-align:center;font-size:20px;font-weight:700;line-height:1.25}
.at-me small{font-size:16px;font-weight:400;color:var(--soft,#b9c1e0)}
.at-sum{margin:12px 0 0;font-size:17px;color:var(--soft,#b9c1e0);min-height:3em;line-height:1.5}
.at-pick{display:flex;flex-wrap:wrap;gap:8px;margin:0 0 12px}
.at-box .at-pick button{min-height:44px;min-width:44px;padding:6px 12px;border-radius:10px;border:1px solid var(--line,#262d4d);background:var(--panel,#141931);color:inherit;font:inherit;font-size:18px;cursor:pointer}
.at-box .at-pick button[aria-pressed=true]{background:var(--act,#ffc46b);border-color:var(--act,#ffc46b);color:var(--act-ink,#1c1405);font-weight:700}
.at-ask{margin:0 0 6px;font-size:16px;color:var(--soft,#b9c1e0)}
</style>`

  const coin=`<svg width="26" height="26" viewBox="0 0 26 26" aria-hidden="true"><g fill="none" stroke="currentColor" stroke-width="2"><ellipse cx="13" cy="7" rx="9" ry="4"/><path d="M4 7v12c0 2 4 4 9 4s9-2 9-4V7M4 13c0 2 4 4 9 4s9-2 9-4"/></g></svg>`
  const wave=`<svg width="28" height="26" viewBox="0 0 28 26" aria-hidden="true"><path fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" d="M2 9q4-5 8 0t8 0 8 0M2 18q4-5 8 0t8 0 8 0"/></svg>`
  const mapHTML=`<div class="at-map" role="img"><span class="at-pole at-money">${coin}money</span><span class="at-pole at-water">${wave}water</span><div class="at-mid"></div><div class="at-axis"></div><div class="at-pulls"></div><div class="at-trail"></div><div class="at-bank">bank</div><span class="at-half">halfway</span></div>`
  const x=v=>50+v*38 // percent across the map
  const colour=v=>v>0?'var(--c4,#5fa8ff)':v<0?'var(--c7,#ffb454)':'#8a93bd'

  // pos is where bank sits now; grow (0..1) shows each word's pull.
  function drawMap(el,data,pos,grow){
    const pulls=data?data.seen.map((w,j)=>({w,v:W[w].v||0,p:data.weights[j]})).filter(o=>o.v):[]
    el.querySelector('.at-pulls').innerHTML=grow?pulls.map(o=>{const d=(10+34*Math.sqrt(o.p))*grow
      return`<i class="at-pull" style="left:${x(o.v).toFixed(1)}%;width:${d.toFixed(1)}px;height:${d.toFixed(1)}px;border-color:${colour(o.v)};background:${o.v>0?'rgba(95,168,255,.35)':'rgba(255,180,84,.35)'}"></i>`+
        (o.p>.05?`<span class="at-pname" style="left:${x(o.v).toFixed(1)}%;color:${colour(o.v)}">${o.w}</span>`:'')}).join(''):''
    const bank=el.querySelector('.at-bank'),trail=el.querySelector('.at-trail')
    bank.style.cssText=`left:${x(pos).toFixed(2)}%;border-color:${Math.abs(pos)<.02?'var(--text,#e9ecfa)':colour(pos)}`
    trail.style.cssText=`left:${Math.min(50,x(pos)).toFixed(2)}%;width:${Math.abs(x(pos)-50).toFixed(2)}%;background:${colour(pos)}`
    const where=Math.abs(pos)<.02?'halfway between money and water':`moved towards ${pos>0?'water':'money'}`
    el.querySelector('.at-map').setAttribute('aria-label',`Meaning map: bank is ${where}`)
  }
  const signed=v=>(v>0?'+':'')+v.toFixed(2)

  // Rows of words, lines to the looking word on the right.
  function netHTML(words,i,tap){
    const n=i+1,H=n*ROW,mid=H/2
    return`<div class="at-net"><div>${words.slice(0,n).map((w,j)=>{const t=tap?'button type="button" aria-pressed="false"':'span',e=tap?'button':'span'
      return`<div class="at-row"><${t} class="at-word" data-j="${j}">${w}${j===i?'<small>itself</small>':''}</${e}><span class="at-val"></span></div>`}).join('')}</div>
<svg class="at-lines" viewBox="0 0 100 ${H}" preserveAspectRatio="none" style="height:${H}px" aria-hidden="true">${words.slice(0,n).map((w,j)=>`<path d="M0 ${j*ROW+ROW/2}C50 ${j*ROW+ROW/2} 50 ${mid} 100 ${mid}" fill="none" vector-effect="non-scaling-stroke"/>`).join('')}${words.slice(0,n).map(()=>'<path class="at-dot" fill="none" stroke="#fff" stroke-width="9" stroke-linecap="round" vector-effect="non-scaling-stroke"/>').join('')}</svg>
<div class="at-me">${words[i]}<small>query</small></div></div>`
  }
  // A point on the same curve, t from 0 (word) to 1 (looking word).
  const at=(j,n,t)=>{const u=1-t,y0=j*ROW+ROW/2,y1=n*ROW/2;return[u*u*u*0+3*u*u*t*50+3*u*t*t*50+t*t*t*100,(u*u*u+3*u*u*t)*y0+(3*u*t*t+t*t*t)*y1]}
  function lines(net,widths,colours,opacity){
    net.querySelectorAll('path:not(.at-dot)').forEach((p,j)=>{p.setAttribute('stroke',colours[j]);p.setAttribute('stroke-width',widths[j].toFixed(2));p.setAttribute('stroke-opacity',opacity)})
  }
  const top=a=>a.indexOf(Math.max(...a))
  const formula=(d,j)=>`${d.seen[j]}: e^${num(d.scores[j])} = ${d.exps[j].toFixed(2)}, divided by the total ${d.total.toFixed(2)} = ${percents(d.weights)[j]}%`

  function watch(root){
    const words=S.A,i=words.length-1,d=attend(words,i),pc=percents(d.weights),win=top(d.weights)
    root.innerHTML=CSS+`<div class="at-box"><p class="at-label">Simplified numbers, chosen to show the idea</p><p class="at-sentence">${words.slice(0,i).join(' ')} <b>bank</b></p>${mapHTML}<p class="at-read"></p><div class="at-head"><span>word</span><span class="at-col">score</span><span></span><span></span></div>${netHTML(words,i,false)}<p class="at-sum"></p></div>`
    const q=s=>root.querySelector(s),net=q('.at-net'),vals=[...root.querySelectorAll('.at-val')],dots=[...root.querySelectorAll('.at-dot')],n=i+1
    let step=0,cancel=()=>{}
    function render(k){
      const pos=step===3?d.blend*clamp((k-.3)/.7):0
      drawMap(root,d,pos,step===3?clamp(k/.3):0)
      q('.at-read').textContent=step<3?'bank alone: 0.00, halfway between money (-1) and water (+1).':`Blend of the values by weight: ${signed(pos)}. bank has moved towards water.`
      q('.at-col').textContent=step<2?(step?'score':''):'weight'
      // Step 1: the query travels out to each word, then keys answer with scores.
      const out=step===1&&k<.5,back=step===1&&k>=.5&&k<1
      dots.forEach((p,j)=>{if(!out&&!back)return p.setAttribute('d','');const[a,b]=at(j,n,out?1-k*2:(k-.5)*2);p.setAttribute('d',`M${a.toFixed(2)} ${b.toFixed(2)}h.01`)})
      vals.forEach((v,j)=>{
        const show=step===1?k>.45:step>1
        v.textContent=!show?'':step===1?num(d.scores[j]):step===2&&k<1?Math.round(pc[j]*clamp(k*1.3))+'%':pc[j]+'%'
        v.style.cssText=show&&j===win?'color:var(--c4,#5fa8ff);font-size:21px':''
      })
      const grow=step===2?k:1
      if(step<2)lines(net,d.seen.map(()=>step?2:0),d.seen.map(()=>'#8a93bd'),step?.55:0)
      else lines(net,d.weights.map(w=>2+(1+26*w-2)*grow),d.seen.map(w=>colour(W[w].v||0)),.85)
      q('.at-me small').textContent=step===0?'alone':step===3?'blending':'query'
      q('.at-sum').textContent=step===0?'':step===1?'Score = bank’s query · each word’s key. Higher is a better match.':step===2?`Softmax. ${formula(d,win)}. All weights add up to 100%.`:`${d.seen.map((w,j)=>({w,j,v:W[w].v||0})).filter(o=>o.v).map(o=>`${o.w} ${pc[o.j]}% × ${signed(o.v)}`).join(', plus ')}. The other words hand over 0.`
    }
    const stop=()=>{cancel();cancel=()=>{}}
    const calmed=()=>{if(Core.calm()){stop();render(1)}}
    addEventListener('motionchange',calmed)
    return{
      show(s,animate){stop();step=s;if(animate&&s)cancel=Core.tween(s===3?2200:1600,render);else render(1)},
      destroy(){stop();removeEventListener('motionchange',calmed)}
    }
  }

  function tryIt(root){
    root.innerHTML=CSS+`<div class="at-box"><p class="at-label">Simplified numbers, chosen to show the idea</p>
<div class="at-pick at-which" role="group" aria-label="Sentence">${Object.keys(S).map(k=>`<button type="button" data-s="${k}">Sentence ${k}</button>`).join('')}</div>
<p class="at-ask">Tap a word to see what it looks back at.</p><div class="at-pick at-words" role="group" aria-label="Word that is looking"></div>
${mapHTML}<p class="at-read" aria-live="polite"></p><div class="at-head"><span>word</span><span>weight</span><span></span><span></span></div><div class="at-host"></div><p class="at-sum" aria-live="polite"></p></div>`
    const q=s=>root.querySelector(s)
    let key='A',i=S.A.length-1,sel=0,pos=0,cancel=()=>{}
    function build(animate){
      const words=S[key],d=attend(words,i),bank=attend(words,words.length-1),pc=percents(d.weights),from=pos
      sel=top(d.weights)
      root.querySelectorAll('.at-which button').forEach(b=>b.setAttribute('aria-pressed',b.dataset.s===key))
      root.querySelectorAll('.at-words button').forEach((b,j)=>b.setAttribute('aria-pressed',j===i))
      q('.at-host').innerHTML=netHTML(words,i,true)
      const net=q('.at-net')
      net.querySelectorAll('.at-val').forEach((v,j)=>v.textContent=pc[j]+'%')
      const say=()=>{q('.at-sum').textContent=`${words[i]} looks at ${d.seen[sel]}: score ${num(d.scores[sel])}. ${formula(d,sel)}.`
        net.querySelectorAll('button.at-word').forEach((b,j)=>b.setAttribute('aria-pressed',j===sel))
        lines(net,d.weights.map(w=>1+26*w),d.seen.map((w,j)=>j===sel?'var(--act,#ffc46b)':'#8a93bd'),.85)}
      net.querySelectorAll('button.at-word').forEach(b=>b.onclick=()=>{sel=+b.dataset.j;say()})
      say()
      q('.at-read').textContent=`In sentence ${key}, bank ends at ${signed(bank.blend)}, towards ${bank.blend>0?'water':'money'}. (money is -1, water is +1)`
      cancel()
      const move=k=>{pos=from+(bank.blend-from)*k;drawMap(root,bank,pos,1)}
      if(animate)cancel=Core.tween(900,move);else move(1)
    }
    function sentence(k,animate){
      key=k;i=S[k].length-1
      q('.at-words').innerHTML=S[k].map((w,j)=>`<button type="button" data-i="${j}">${w}</button>`).join('')
      root.querySelectorAll('.at-words button').forEach(b=>b.onclick=()=>{i=+b.dataset.i;build(false)})
      build(animate)
    }
    root.querySelectorAll('.at-which button').forEach(b=>b.onclick=()=>sentence(b.dataset.s,true))
    sentence('A',true)
  }

  window.AttentionMath={sentences:S,attend,percents}
  ;(window.SCENES=window.SCENES||{}).attention={steps:4,watch,try:tryIt}
})()
