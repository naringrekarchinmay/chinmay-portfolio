// Reasoning scene. Questions, working, replies, tokens and times are recorded (data/recordings.js).
(()=>{
  const esc=t=>Core.esc(t)
  const clamp=x=>Math.max(0,Math.min(1,x))
  const R=()=>window.REC.reasoning
  const n=x=>x.toLocaleString('en-US')
  const secs=ms=>(ms/1000).toFixed(1)+' s'
  const right=(reply,answer)=>reply!==''&&Number(reply.replace(/,/g,''))===answer
  // Strip Markdown and LaTeX for display. The words and numbers stay as recorded.
  const tidy=t=>t
    .replace(/\$\$\s*\\begin\{array\}\{(?:[^{}]|\{[^{}]*\})*\}([\s\S]*?)\\end\{array\}\s*\$\$/g,(_,body)=>body.replace(/\\hline/g,'').split('\\\\').map(r=>r.replace(/&/g,' ').trim()).filter(Boolean).join('; '))
    .replace(/\\frac\{([^{}]*)\}\{([^{}]*)\}/g,'$1/$2')
    .replace(/\\times/g,'×').replace(/\\text\{([^{}]*)\}/g,'$1').replace(/_\{([^{}]*)\}/g,'_$1').replace(/\\quad/g,' ')
    .replace(/\*\*|\$|\\/g,'')
    .replace(/^ *\* +/gm,'• ').replace(/^ +/gm,'').replace(/\*([^*\n]+)\*/g,'$1').replace(/ {2,}/g,' ')
  // Blank-line blocks, joined until each part is worth a tap.
  const parts=t=>tidy(t).split(/\n\s*\n/).reduce((a,b)=>{if(a.length&&a[a.length-1].length<260)a[a.length-1]+='\n\n'+b;else a.push(b);return a},[])
  // Four lines of the recorded working for the sum, which the watch scene follows.
  const stops=()=>{const lines=tidy(R()[0].think).split('\n').map(l=>l.replace(/^• /,''))
    return['47 × 80 = 3760','47 × 6 = 282','3760 + 282 = 4042','Result: 2663'].filter(x=>lines.includes(x))}

  const CSS=`<style>
.rs-box{color:var(--text,#e9ecfa);max-width:680px;margin:auto}
.rs-box p,.rs-box li{margin:0;max-width:none}
.rs-note{font-size:15px;color:var(--soft,#b9c1e0);line-height:1.45}
.rs-q{font-size:19px;font-weight:650;line-height:1.45;border:1.4px solid #7aa7ff;border-radius:12px;background:rgba(122,167,255,.12);padding:10px 14px;margin:8px 0 0!important}
.rs-model{display:block;width:150px;height:92px;margin:8px auto;overflow:visible}
.rs-model polygon{fill:#a58bff;fill-opacity:.2;stroke:#a58bff;stroke-width:1.4}.rs-model .t{fill-opacity:.4}
.rs-model text{fill:var(--text,#e9ecfa);font-size:17px;font-weight:700}
.rs-model circle{fill:#fff}
.rs-ans{border:2px solid var(--c);border-radius:14px;background:color-mix(in srgb,var(--c) 15%,transparent);text-align:center;padding:10px;margin-top:10px!important;line-height:1.35}
.rs-ans b{display:block;font-size:38px;font-variant-numeric:tabular-nums;overflow-wrap:anywhere}
.rs-ans span{font-size:16px;font-weight:700;color:var(--c)}
.rs-ans small{display:block;font-size:15px;color:var(--soft,#b9c1e0)}
.rs-box .rs-steps{list-style:none;padding:0;margin:4px 0 0}
.rs-box .rs-steps li{border:1.4px solid var(--c,#4fd8e0);border-radius:10px;background:color-mix(in srgb,var(--c,#4fd8e0) 13%,transparent);padding:9px 12px;font-size:16px;line-height:1.4;font-variant-numeric:tabular-nums}
.rs-steps .rs-feed{display:flex;align-items:center;justify-content:center;gap:8px;border:0;background:none;padding:2px;font-size:15px;color:var(--act,#ffc46b);height:30px}
.rs-box .rs-steps li.rs-feed{border:0;background:none;padding:0;color:var(--act,#ffc46b);font-size:15px}
.rs-feed svg{width:18px;height:24px;fill:none;stroke:currentColor;stroke-width:3}
.rs-two{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:10px;margin-top:8px}
.rs-two h4{margin:0;text-align:center;font-size:17px}
.rs-dots{display:grid;grid-template-columns:repeat(10,minmax(0,1fr));gap:2px;margin-top:8px;align-content:start}
.rs-dots i{aspect-ratio:1;border:1px solid #262d4d;border-radius:3px}
.rs-dots i.on{border-color:var(--c);background:color-mix(in srgb,var(--c) 60%,transparent)}
.rs-big{text-align:center;font-weight:750;font-size:22px;line-height:1.35;margin-top:8px!important;font-variant-numeric:tabular-nums}
.rs-big small{display:block;font-size:15px;font-weight:400;color:var(--soft,#b9c1e0)}
.rs-row{display:flex;flex-wrap:wrap;gap:8px;margin:0 0 10px}
.rs-box button{min-height:44px;padding:8px 14px;border-radius:10px;border:1px solid var(--line,#262d4d);background:var(--panel,#141931);color:inherit;font:inherit;font-size:17px;cursor:pointer}
.rs-box button[aria-pressed=true]{border:2px solid var(--act,#ffc46b)}
.rs-box button.rs-go{background:var(--act,#ffc46b);color:var(--act-ink,#1c1405);border-color:var(--act,#ffc46b);font-weight:700}
.rs-box button[aria-disabled=true]{opacity:.4;cursor:default}
.rs-work{max-height:360px;overflow-y:auto;overflow-x:hidden;border:1.4px solid #4fd8e0;border-radius:12px;background:#070914;padding:10px 14px;margin-top:10px;white-space:pre-wrap;overflow-wrap:anywhere;font-size:15px;line-height:1.55;position:relative}
.rs-work>div+div{border-top:1px dashed #46507a;margin-top:10px;padding-top:10px}
</style>`

  const model=k=>`<svg class="rs-model" viewBox="0 0 150 92" aria-hidden="true">${Core.slab(15,30,60,22,34)}<text x="75" y="35" text-anchor="middle">model</text>${k>0&&k<1?[0,1,2].map(i=>`<circle cx="${55+i*20}" cy="68" r="${(2+3*Math.abs(Math.sin(k*9+i))).toFixed(1)}"/>`).join(''):''}</svg>`
  const ans=(reply,answer,sub,extra='')=>{const ok=right(reply,answer),c=ok?'#46d6b0':'#ff6f7d'
    return`<p class="rs-ans" style="--c:${c};${extra}"><b>${esc(reply)||'No reply'}</b><span>${ok?'Right':reply?`Wrong. The answer is ${n(answer)}`:`Cut off. The answer is ${n(answer)}`}</span><small>${sub}</small></p>`}
  const cost=(tokens,ms)=>`${n(tokens)} tokens, ${secs(ms)}`
  const FEED='<li class="rs-feed"><svg viewBox="0 0 18 24" aria-hidden="true"><path d="M9 0v19M2 13l7 8 7-8"/></svg>read back in</li>'
  const hide=on=>on?'':'visibility:hidden'
  const steps=(shown,glow)=>`<ol class="rs-steps">${stops().map((l,i)=>`${i?FEED.replace('class="rs-feed"',`class="rs-feed" style="${hide(i<shown)}"`):''}<li style="${hide(i<shown)}${i===glow?';--c:#ffc46b':''}">${esc(l)}</li>`).join('')}</ol>`

  const VIEWS={
    0(k){const p=R()[0]
      return`<p class="rs-note">Recorded from Qwen3.5 9B. It was asked for only the final number.</p><p class="rs-q">${esc(p.q)}</p>${model(k<.6?k/.6+.01:0)}${ans(p.quick,p.answer,`At once: ${cost(p.quickTokens,p.quickMs)}`,hide(k>=.6))}`
    },
    1(k){const shown=Math.min(4,Math.floor(k*4.6))
      return`<p class="rs-note">Four lines picked from the recorded working, tidied for display.</p><p class="rs-q">${esc(R()[0].q)}</p>${steps(shown,k<1?shown-1:-1)}`
    },
    2(k){const p=R()[0],g=clamp((k-.25)/.5)
      return`<p class="rs-note">The result line in the working holds the number the reply repeats.</p>${steps(4,k>.2?3:-1)}<p class="rs-big" style="color:var(--act-ink,#1c1405);background:var(--act,#ffc46b);border-radius:10px;width:max-content;padding:0 14px;margin-inline:auto!important;transform:translateY(${((1-g)*-60).toFixed(1)}px);${hide(k>.25&&k<.8)}">${esc(p.slow)}</p>${ans(p.slow,p.answer,'The reply, after the working',hide(k>=.75))}`
    },
    3(k){const p=R()[0]
      const col=(title,tokens,ms,c)=>{const t=Math.round(tokens*k),squares=Math.ceil(t/10)
        return`<div><h4>${title}</h4><div class="rs-dots" style="--c:${c}" aria-hidden="true">${Array.from({length:Math.ceil(p.slowTokens/10)},(_,i)=>`<i class="${i<squares?'on':''}"></i>`).join('')}</div><p class="rs-big">${n(t)} token${t===1?'':'s'}<small>${secs(ms*k)}</small></p></div>`}
      return`<p class="rs-note">The same sum both ways. One square is up to 10 tokens.</p><div class="rs-two">${col('At once',p.quickTokens,p.quickMs,'#ff6f7d')}${col('Think first',p.slowTokens,p.slowMs,'#46d6b0')}</div>
<p class="rs-note" style="margin-top:12px!important;${hide(k>=1)}">On another question, about cakes, the thinking hit our limit of 1,800 tokens and never replied.</p>`
    }
  }

  function watch(root){
    root.innerHTML=CSS+'<div class="rs-box"></div>'
    const box=root.querySelector('.rs-box'),ms=[1800,2400,2000,2400]
    let step=0,cancel=()=>{}
    const paint=k=>{box.innerHTML=VIEWS[step](k)}
    const stop=()=>{cancel();cancel=()=>{}}
    const calmed=()=>{if(Core.calm()){stop();paint(1)}}
    addEventListener('motionchange',calmed)
    return{
      show(s,animate){stop();step=s;if(animate){paint(0);cancel=Core.tween(ms[s],e=>paint(1-Math.cbrt(1-e)))}else paint(1)},
      destroy(){stop();removeEventListener('motionchange',calmed)}
    }
  }

  function tryIt(root){
    const NAMES=['A sum','A train','Cake sales']
    root.innerHTML=CSS+`<div class="rs-box"><div class="rs-row" role="group" aria-label="Question">${NAMES.map((t,i)=>`<button type="button" data-p="${i}">${t}</button>`).join('')}</div>
<p class="rs-q"></p><p class="rs-note" style="margin:8px 0!important">Everything below was recorded from Qwen3.5 9B. It was asked for only the final number.</p>
<div class="rs-row" role="group" aria-label="How to answer"><button type="button" class="rs-go rs-quick">Answer at once</button><button type="button" class="rs-go rs-think">Think first</button></div>
<div class="rs-fast" aria-live="polite"></div>
<div class="rs-slow" hidden><p class="rs-note rs-count" aria-live="polite" style="margin-top:14px!important"></p><div class="rs-work" tabindex="0" role="region" aria-label="Recorded working, tidied"></div><div class="rs-row" style="margin-top:10px"><button type="button" class="rs-go rs-more">Show more working</button><button type="button" class="rs-all">Show all and the reply</button></div><div class="rs-end" aria-live="polite"></div></div></div>`
    const q=s=>root.querySelector(s),work=q('.rs-work')
    let i=0,shown=0,list=[]
    const rise=el=>{if(el)Core.tween(450,g=>{el.style.opacity=g;el.style.transform=`translateY(${(1-g)*10}px)`})}
    function pick(x){
      i=x;shown=0;list=parts(R()[i].think)
      root.querySelectorAll('[data-p]').forEach((b,j)=>b.setAttribute('aria-pressed',j===i))
      q('.rs-q').textContent=R()[i].q
      q('.rs-fast').innerHTML='';q('.rs-end').innerHTML='';work.innerHTML='';q('.rs-slow').hidden=true
    }
    function quick(){const p=R()[i]
      q('.rs-fast').innerHTML=ans(p.quick,p.answer,`At once: ${cost(p.quickTokens,p.quickMs)}`)
      rise(q('.rs-fast').firstChild)
    }
    function reveal(to){
      const p=R()[i],first=shown
      to=Math.min(list.length,to)
      work.insertAdjacentHTML('beforeend',list.slice(first,to).map(t=>`<div>${esc(t)}</div>`).join(''))
      shown=to
      const done=shown===list.length
      q('.rs-count').textContent=`Working, part ${shown} of ${list.length}, tidied for display. Whole run: ${cost(p.slowTokens,p.slowMs)}. Shown working is not proof of how the answer was reached.`
      ;[q('.rs-more'),q('.rs-all')].forEach(b=>b.setAttribute('aria-disabled',String(done)))
      const el=work.children[first]
      if(el)work.scrollTop=el.offsetTop-10
      if(done&&!q('.rs-end').firstChild){
        q('.rs-end').innerHTML=ans(p.slow,p.answer,p.slow?`Think first: ${cost(p.slowTokens,p.slowMs)}`:`Our limit was ${n(p.slowTokens)} tokens. The working stops mid-sentence after ${secs(p.slowMs)}. Allow enough tokens.`)
          +`<p class="rs-big">${n(Math.round(p.slowTokens/p.quickTokens))} times the tokens of answering at once<small>${right(p.quick,p.answer)?'The quick answer was already right: thinking was not worth it here.':p.slow?'Here the extra tokens bought the right answer.':'Here the extra tokens bought no answer at all.'}</small></p>`
      }
      rise(el)
    }
    function think(){if(!q('.rs-slow').hidden)return;q('.rs-slow').hidden=false;reveal(1)}
    root.querySelectorAll('[data-p]').forEach(b=>b.onclick=()=>pick(+b.dataset.p))
    q('.rs-quick').onclick=quick
    q('.rs-think').onclick=think
    q('.rs-more').onclick=()=>{if(shown<list.length)reveal(shown+1)}
    q('.rs-all').onclick=()=>{if(shown<list.length){reveal(list.length);work.scrollTop=work.scrollHeight}}
    pick(0)
  }

  window.ReasoningMath={right,tidy,parts,stops}
  ;(window.SCENES=window.SCENES||{}).reasoning={steps:4,watch,try:tryIt}
})()
