// From raw text to assistant. Watch numbers and part B scores are made up; part A shows recorded outputs (REC.pretraining).
(()=>{
  const sigmoid=z=>1/(1+Math.exp(-z))
  const dot=(a,b)=>a.reduce((s,x,i)=>s+x*b[i],0)
  // Chance the scores give to preferring `chosen`, and one logistic-regression step towards that choice.
  const prefChance=(w,chosen,other)=>sigmoid(dot(w,chosen.map((x,i)=>x-other[i])))
  const prefUpdate=(w,chosen,other,rate=1)=>{const miss=1-prefChance(w,chosen,other);return w.map((v,i)=>v+rate*miss*(chosen[i]-other[i]))}
  window.Chapter1=Object.assign(window.Chapter1||{},{prefChance,prefUpdate})

  const part=(k,a,b)=>Math.max(0,Math.min(1,(k-a)/(b-a)))
  const lerp=(a,b,k)=>a+(b-a)*k
  const C='var(--c,#7aa7ff)',ACT='var(--act,#ffc46b)',SOFT='var(--soft,#b9c1e0)'

  const CSS=`<style>
.pt-box{color:var(--text,#e9ecfa);max-width:520px;margin:auto;line-height:1.45}
.pt-label{font-size:16px;color:${SOFT};margin:0 0 10px;line-height:1.4}
.pt-art{display:grid;grid-template-columns:minmax(0,1fr)}.pt-art>div{grid-area:1/1;visibility:hidden}.pt-art>.pt-on{visibility:visible}
.pt-art svg{display:block;width:100%;max-width:440px;height:auto;margin:auto;overflow:visible}
.pt-box text{fill:var(--text,#e9ecfa);font-size:16px;font-family:var(--font,system-ui)}
.pt-bar polygon{stroke:${C};stroke-width:1.4;fill:${C};fill-opacity:.22}.pt-bar .t{fill-opacity:.55}
.pt-bar.pt-true polygon{stroke:${ACT};fill:${ACT};fill-opacity:.55}.pt-bar.pt-true .t{fill-opacity:.95}
.pt-line{font-size:22px;font-weight:650;text-align:center;margin:0 0 6px;min-height:3em;display:grid;place-content:center}
.pt-gap{display:inline-block;min-width:3.4em;border-bottom:3px solid ${ACT};color:${ACT};text-align:center}
.pt-note{font-size:17px;text-align:center;margin:8px 0 0;min-height:3em}
.pt-prompt{border:1.4px solid ${ACT};border-radius:12px;padding:10px 14px;font-weight:650;background:var(--panel,#141931)}
.pt-more{border:1px solid var(--line,#262d4d);border-radius:12px;padding:10px 14px;margin-top:8px;background:#070914;min-height:44px}
.pt-pair{border:1px solid var(--line,#262d4d);border-radius:12px;padding:8px 14px;background:var(--panel,#141931);margin-top:8px;font-size:17px}
.pt-pair b{display:block;color:${ACT}}
.pt-model{position:relative;width:220px;margin:6px auto 0;text-align:center}
.pt-model svg{width:100%}.pt-model span{display:block;font-weight:700;font-size:17px}
.pt-ans{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:8px;margin-top:10px}
.pt-ans>div{border:1.4px solid var(--line,#262d4d);border-radius:12px;padding:10px;background:var(--panel,#141931);font-size:16px}
.pt-ans>div.pt-win{border-color:${ACT};background:#2b2734}.pt-ans>div.pt-lose{opacity:.5}
.pt-ans em{display:block;font-style:normal;font-weight:700;color:${ACT};min-height:1.45em}
.pt-track{position:relative;height:40px;margin:10px 8px 0}
.pt-track i{position:absolute;left:0;right:0;top:18px;height:4px;border-radius:2px;background:#46507a}
.pt-track b{position:absolute;top:8px;width:24px;height:24px;margin-left:-12px;border-radius:7px;background:${ACT}}
.pt-ends{display:flex;justify-content:space-between;font-size:15px;color:${SOFT}}
.pt-row{display:flex;flex-wrap:wrap;gap:8px;margin:0 0 12px}
.pt-box button{min-height:48px;min-width:48px;padding:10px 16px;border-radius:10px;border:1px solid var(--line,#262d4d);background:var(--panel,#141931);color:inherit;font:inherit;font-size:17px;cursor:pointer;text-align:left;line-height:1.4}
.pt-box button[aria-pressed=true]{border:2px solid ${ACT}}
.pt-box button.pt-go{background:${ACT};border-color:${ACT};color:var(--act-ink,#1c1405);font-weight:700}
.pt-outs{display:grid;grid-template-columns:repeat(auto-fit,minmax(220px,1fr));gap:10px}
.pt-outs h3{font-size:18px;margin:0 0 6px}
.pt-outs pre{margin:0;padding:12px 14px;background:#070914;border:1px solid var(--line,#262d4d);border-radius:12px;white-space:pre-wrap;overflow-wrap:anywhere;font-size:15px;line-height:1.6}
.pt-h{font-size:20px;margin:26px 0 6px}
.pt-choice{display:grid;gap:8px;margin:10px 0}
.pt-score{display:grid;grid-template-columns:70px minmax(0,1fr) 56px;align-items:center;gap:8px;margin-top:6px;font-size:17px}
.pt-scale{position:relative;height:22px;border-radius:6px;background:var(--panel,#141931);border:1px solid var(--line,#262d4d);overflow:hidden}
.pt-scale:after{content:"";position:absolute;left:50%;top:0;bottom:0;border-left:2px solid #8a93bd}
.pt-scale i{position:absolute;top:3px;bottom:3px;background:${C};border-radius:3px}
.pt-score output{font-weight:700;text-align:right;font-variant-numeric:tabular-nums}
</style>`

  // Step 1: hide, guess, correct. Made-up chances.
  const DRILL=[
    {text:'The cat sat on the',words:['moon','mat','sofa'],before:[.5,.2,.3],after:[.15,.6,.25],right:1},
    {text:'Water boils at 100 degrees',words:['Celsius','north','purple'],before:[.3,.4,.3],after:[.8,.12,.08],right:0}
  ]
  function drill(k){
    // Two rounds: the second starts as the first ends, to show it repeating.
    const n=k<.66?0:1,t=n?part(k,.66,1):part(k,0,.62),d=DRILL[n]
    const up=part(t,.08,.35),fix=part(t,.6,.95),shown=t>=.45
    let s=''
    d.words.forEach((w,i)=>{
      const p=lerp(d.before[i],d.after[i],fix)*up,h=Math.max(3,p*150),x=26+i*102
      s+=`<g class="pt-bar${shown&&i===d.right?' pt-true':''}">${Core.slab(x,176-h,32,12,h)}</g><text x="${x+32}" y="${155-h}" text-anchor="middle">${Math.round(p*100)}%</text><text x="${x+32}" y="212" text-anchor="middle" style="font-weight:700">${w}</text>`
    })
    const phase=t<.45?'Guess':t<.6?`Real word: ${d.words[d.right]}`:'Correct the numbers'
    return`<p class="pt-line"><span>${d.text} <span class="pt-gap">${shown?d.words[d.right]:'?'}</span></span></p><svg viewBox="0 0 320 222" role="img" aria-label="Three guesses for the hidden word; the right one grows after the correction">${s}</svg><p class="pt-note">${n?'Next sentence. ':''}${phase}</p>`
  }

  // Step 2: it carries on the text.
  const MORE=['How do I fold a fitted sheet?','How do I get out a coffee stain?','Why does my collar curl?']
  function carries(k){
    let chars=Math.floor(part(k,.15,.9)*MORE.join('').length)
    const lines=MORE.map(l=>{const t=l.slice(0,Math.max(0,chars));chars-=l.length;return`<div>${t||'&nbsp;'}</div>`}).join('')
    return`<div class="pt-prompt">How do I iron a shirt?</div><div class="pt-more">${lines}</div>`
  }

  // A glass block that takes the action colour as examples arrive.
  const block=(k,name)=>`<div class="pt-model"><svg viewBox="0 0 220 96" aria-hidden="true"><g class="pt-bar">${Core.slab(40,28,70,22,42)}</g><g class="pt-bar pt-true" opacity="${k}">${Core.slab(40,28,70,22,42)}</g></svg><span>${name}</span></div>`

  const PAIRS=[['How do I boil an egg?','Cover it with water, bring to the boil, then cook 9 minutes.'],['What rhymes with “cat”?','Hat, mat, bat and flat.'],['Fix: “she go home”','She goes home.']]
  function examples(k){
    const cards=PAIRS.map(([q,a],i)=>{const t=part(k,i*.25,i*.25+.22)
      return`<div class="pt-pair" style="opacity:${t};transform:translateY(${(1-t)*16}px)"><b>${q}</b>${a}</div>`}).join('')
    return cards+`<div style="text-align:center;font-size:24px;color:${ACT};opacity:${part(k,.7,.8)}">↓</div>`+block(part(k,.75,1),k>=1?'now tends to answer':'the model')
  }

  function prefers(k){
    const pick=k>=.35,m=part(k,.45,.95),x=lerp(50,74,m)
    return`<div class="pt-prompt">Why is the sky blue?</div><div class="pt-ans">
<div class="${pick?'pt-lose':''}"><em>${pick?'&nbsp;':''}</em>Light. Look it up.</div>
<div class="${pick?'pt-win':''}"><em>${pick?'Preferred ✓':''}</em>Air scatters blue light more than red, so blue reaches you from all over the sky.</div></div>
<div class="pt-track"><i></i><b style="left:${100-x}%;background:#8a93bd;opacity:.6"></b><b style="left:${x}%"></b></div>
<div class="pt-ends"><span>answers like the left</span><span>answers like the right</span></div>`
  }

  function watch(root){
    root.innerHTML=CSS+`<div class="pt-box"><p class="pt-label">Made-up examples and numbers, chosen to show the idea</p><div class="pt-art"></div></div>`
    const art=root.querySelector('.pt-art'),steps=[drill,carries,examples,prefers]
    art.innerHTML=steps.map(f=>`<div>${f(1)}</div>`).join('')
    let step=0,cancel=()=>{}
    const render=k=>{[...art.children].forEach((el,i)=>el.className=i===step?'pt-on':'');art.children[step].innerHTML=steps[step](k)}
    const stop=()=>{cancel();cancel=()=>{}}
    const calmed=()=>{if(Core.calm()){stop();render(1)}}
    addEventListener('motionchange',calmed)
    return{
      show(s,animate){stop();step=s;if(animate)cancel=Core.tween([2500,2000,2200,2200][s],render);else render(1)},
      destroy(){stop();removeEventListener('motionchange',calmed)}
    }
  }

  const RATE=.5 // the same step size as the lesson's Python example
  // Features are [short, polite, careful], from 0 to 1. All made up.
  const NAMES=['Short','Polite','Careful']
  const ROUNDS=[
    {q:'Can I eat this mushroom I found?',a:['Yes, probably fine.',[1,0,0]],b:['Please don’t eat it until an expert has identified it. Some deadly kinds look like safe ones.',[0,1,1]]},
    {q:'What is 15% of 80?',a:['12.',[1,0,0]],b:['What a lovely question! I would be delighted to help. 15% of 80 is 12.',[0,1,0]]},
    {q:'Will it rain tomorrow?',a:['I can’t see a live forecast, so please check a weather service.',[.5,1,1]],b:['No.',[1,0,0]]},
    {q:'Say no to a party invite.',a:['Can’t. Busy.',[1,0,0]],b:['Thank you so much for asking. I can’t make it, but I hope you have a great time.',[0,1,0]]}
  ]

  function tryIt(root){
    const rec=window.REC&&REC.pretraining||[],esc=Core.esc
    root.innerHTML=CSS+`<div class="pt-box"><h3 class="pt-h" style="margin-top:0">Part A: the same prompt, two ways</h3>
<p class="pt-label">Real outputs from Qwen3.5 9B. This is the finished assistant, not a raw pretrained model; it shows what the chat format changes.</p>
<div class="pt-row pt-prompts" role="group" aria-label="Prompt">${rec.map((r,i)=>`<button type="button" data-i="${i}">${esc(r.prompt)}</button>`).join('')}</div>
<div class="pt-outs" aria-live="polite"><div><h3>Sent as plain text</h3><pre class="pt-raw"></pre></div><div><h3>Sent in the chat format</h3><pre class="pt-chat"></pre></div></div>
<p class="pt-label" style="margin-top:8px">Each reply was cut off after 70 tokens, so it may stop mid-sentence.</p>
<h3 class="pt-h">Part B: you are the judge</h3><p class="pt-label">Made-up answers and preference scores. The update rule is a real logistic one.</p>
<div class="pt-game"></div><div class="pt-scores"></div><p class="pt-note pt-say" aria-live="polite"></p></div>`
    const q=s=>root.querySelector(s)
    const prompts=[...root.querySelectorAll('.pt-prompts button')]
    function sample(i){
      prompts.forEach((b,j)=>b.setAttribute('aria-pressed',i===j))
      // Leading blank lines in a recording are dropped so the text starts at the top of its box.
      q('.pt-raw').textContent=rec[i]?rec[i].raw.replace(/^\n+/,''):'The recording is missing.'
      q('.pt-chat').textContent=rec[i]?rec[i].chat:'The recording is missing.'
    }
    prompts.forEach((b,i)=>b.onclick=()=>sample(i))
    sample(0)

    let w=[0,0,0],round=0,shown=w,cancel=()=>{}
    function scores(v){
      q('.pt-scores').innerHTML=NAMES.map((n,i)=>{const x=Math.max(-2,Math.min(2,v[i])),wide=Math.abs(x)/2*50
        return`<div class="pt-score"><span>${n}</span><span class="pt-scale"><i style="left:${x<0?50-wide:50}%;width:${wide}%"></i></span><output>${v[i]>0?'+':''}${v[i].toFixed(2)}</output></div>`}).join('')
    }
    function ask(focus){
      const r=ROUNDS[round],box=q('.pt-game')
      if(!r){
        box.innerHTML=`<button type="button" class="pt-go">Start again</button>`
        box.firstChild.onclick=()=>{cancel();w=[0,0,0];shown=w;round=0;q('.pt-say').textContent='';scores(w);ask(true)}
      }else{
        box.innerHTML=`<p class="pt-label">Round ${round+1} of ${ROUNDS.length}. Pick the better answer.</p><div class="pt-prompt">${r.q}</div><div class="pt-choice">${[r.a,r.b].map((a,i)=>`<button type="button" data-i="${i}">${a[0]}</button>`).join('')}</div>`
        box.querySelectorAll('button').forEach((b,i)=>b.onclick=()=>choose(i))
      }
      if(focus)box.querySelector('button').focus({preventScroll:true})
    }
    function choose(i){
      const r=ROUNDS[round],pair=i?[r.b,r.a]:[r.a,r.b],chosen=pair[0][1],other=pair[1][1]
      const before=prefChance(w,chosen,other),from=shown,to=prefUpdate(w,chosen,other,RATE)
      w=to;round++
      const moved=NAMES.map((n,j)=>to[j]-from[j]).map((d,j)=>Math.abs(d)<.005?'':`${NAMES[j].toLowerCase()} ${d>0?'up':'down'}`).filter(Boolean).join(', ')
      q('.pt-say').textContent=`Before your pick the scores gave it a ${Math.round(before*100)}% chance. Now ${Math.round(prefChance(to,chosen,other)*100)}%: ${moved}.${round===ROUNDS.length?' In a real system these nudges go into billions of numbers, not three.':''}`
      cancel();cancel=Core.tween(800,k=>{shown=from.map((v,j)=>lerp(v,to[j],k));scores(shown)})
      ask(true)
    }
    scores(w);ask(false)
  }

  ;(window.SCENES=window.SCENES||{}).pretraining={steps:4,watch,try:tryIt}
})()
