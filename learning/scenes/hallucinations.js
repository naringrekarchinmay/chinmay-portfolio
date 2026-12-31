// Hallucinations scene. Brindlemarsh text is recorded (data/recordings.js); France is drawn from recorded scores (data/predictions.js).
(()=>{
  const esc=t=>Core.esc(t)
  const clamp=x=>Math.max(0,Math.min(1,x))
  const R=()=>window.REC.hallucinations
  // The population written in a recorded continuation, including "105, 000".
  const figure=t=>+t.replace(/(\d), (?=\d)/g,'$1,').match(/\d[\d,]*/)[0].replace(/,/g,'')
  const n=x=>x.toLocaleString('en-US')
  // Draw one of the 20 recorded tokens at temperature 1.
  const chances=top=>{const e=top.map(t=>Math.exp(t[1])),s=e.reduce((a,b)=>a+b);return e.map(v=>v/s)}
  const draw=(p,rnd=Math.random)=>{let r=rnd();const i=p.findIndex(v=>(r-=v)<0);return i<0?p.length-1:i}
  const tidy=t=>t.replace(/\*\*/g,'')

  const CSS=`<style>
.hl-box{color:var(--text,#e9ecfa);max-width:680px;margin:auto}
.hl-box p,.hl-box li{margin:0;max-width:none}
.hl-box [hidden]{display:none}
.hl-note{font-size:15px;color:var(--soft,#b9c1e0);line-height:1.45}
.hl-prompt{font-size:20px;font-weight:650;line-height:1.45;border:1.4px solid #7aa7ff;border-radius:12px;background:rgba(122,167,255,.12);padding:10px 14px;margin:8px 0 0!important;min-height:3.9em}
.hl-slot{color:var(--act,#ffc46b);border-bottom:3px solid var(--act,#ffc46b);white-space:pre-wrap}
.hl-model{display:block;width:150px;height:92px;margin:6px auto;overflow:visible}
.hl-model polygon{fill:#a58bff;fill-opacity:.2;stroke:#a58bff;stroke-width:1.4}.hl-model .t{fill-opacity:.4}
.hl-model text{fill:var(--text,#e9ecfa);font-size:17px;font-weight:700}
.hl-model circle{fill:#fff}
.hl-stamp{text-align:center;font-weight:800;font-size:20px;color:#ff9aa4;border:2px dashed #ff6f7d;border-radius:12px;padding:8px;margin:12px 0 0!important}
.hl-box .hl-runs{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:8px;margin:10px 0 0;padding:0;list-style:none}
@media(min-width:620px){.hl-box .hl-runs{grid-template-columns:repeat(3,minmax(0,1fr))}}
.hl-box .hl-runs li{border:1.4px solid var(--c,#46507a);border-radius:10px;background:color-mix(in srgb,var(--c,#46507a) 14%,transparent);text-align:center;padding:8px 4px;min-height:86px;line-height:1.25;font-size:15px;color:var(--soft,#b9c1e0)}
.hl-runs b{display:block;font-size:25px;color:var(--text,#e9ecfa);font-variant-numeric:tabular-nums}
.hl-line{display:block;width:100%;max-width:440px;height:auto;margin:8px auto 0}
.hl-line text{fill:#b9c1e0;font-size:18px}
.hl-sum{font-weight:700;font-size:19px;text-align:center;margin:12px 0 0!important;min-height:3em;line-height:1.45}
.hl-card{border:1.4px solid var(--c);border-radius:12px;background:color-mix(in srgb,var(--c) 14%,transparent);padding:10px 14px;margin-top:10px!important;line-height:1.5;position:relative;overflow:hidden}
.hl-card small{display:block;font-size:15px;font-weight:700;color:var(--soft,#b9c1e0)}
.hl-card mark{background:var(--act,#ffc46b);color:var(--act-ink,#1c1405);border-radius:4px;padding:0 4px;font-weight:800}
.hl-card q{font-size:19px;font-weight:700}
.hl-scan{position:absolute;top:0;bottom:0;width:36px;background:rgba(255,196,107,.28);border-inline:1.4px solid var(--act,#ffc46b)}
.hl-arrow{display:block;margin:6px auto 0;width:28px;height:30px;fill:none;stroke:var(--act,#ffc46b);stroke-width:3}
.hl-row{display:flex;flex-wrap:wrap;gap:8px;margin:10px 0 0}
.hl-box button{min-height:44px;padding:8px 14px;border-radius:10px;border:1px solid var(--line,#262d4d);background:var(--panel,#141931);color:inherit;font:inherit;font-size:17px;cursor:pointer}
.hl-box button[aria-pressed=true]{border:2px solid var(--act,#ffc46b)}
.hl-box button.hl-go{background:var(--act,#ffc46b);color:var(--act-ink,#1c1405);border-color:var(--act,#ffc46b);font-weight:700}
.hl-full{white-space:pre-wrap;font-size:16px}
</style>`

  const model=k=>{const busy=k>0&&k<1
    return`<svg class="hl-model" viewBox="0 0 150 92" aria-hidden="true">${Core.slab(15,30,60,22,34)}<text x="75" y="35" text-anchor="middle">model</text>${busy?[0,1,2].map(i=>`<circle cx="${55+i*20}" cy="68" r="${(2+3*Math.abs(Math.sin(k*9+i))).toFixed(1)}"/>`).join(''):''}</svg>`}
  const RUNC=['#7aa7ff','#4fd8e0','#46d6b0','#ffb454','#c08bff','#ff9ecb']
  // Log scale from 5,000 to 130,000, so the spread is readable.
  const pos=v=>20+320*Math.log(v/5000)/Math.log(26)
  const numberLine=(values,k=1)=>`<svg class="hl-line" viewBox="0 0 360 68" role="img" aria-label="The numbers on one line, from 5 thousand to 130 thousand: they are far apart"><path d="M20 34H340" stroke="#46507a" stroke-width="2"/>${[5000,20000,50000,130000].map(t=>`<path d="M${pos(t)} 28v12" stroke="#46507a" stroke-width="2"/><text x="${pos(t)}" y="62" text-anchor="middle">${t/1000}k</text>`).join('')}${values.map((v,i)=>v==null?'':`<circle cx="${pos(v).toFixed(1)}" cy="${(34-22*(1-(i<values.length-1?1:k))).toFixed(1)}" r="8" fill="${RUNC[i]}" fill-opacity=".55" stroke="${RUNC[i]}" stroke-width="1.4"/>`).join('')}</svg>`
  const run=(i,big,small,c=RUNC[i])=>`<li style="--c:${c}">${small}<b>${big}</b></li>`
  const empty=i=>`<li style="--c:#46507a">run ${i+1}<b>?</b></li>`
  const recorded=i=>run(i,n(figure(R().draws[i])),`run ${i+1}: “${esc(tidy(R().draws[i]).trim())}”`)
  const card=(c,label,body)=>`<p class="hl-card" style="--c:${c}"><small>${label}</small>${body}</p>`
  const ARROW='<svg class="hl-arrow" viewBox="0 0 28 30" aria-hidden="true"><path d="M14 2v22M4 16l10 10 10-10"/></svg>'
  const notes=(text,extra='')=>card('#7ddc74','Notes we put in the prompt',esc(text).replace('412','<mark>412</mark>')+extra)
  const question='What is the population of Brindlemarsh, Norfolk?'

  const VIEWS={
    0(k){
      const full=tidy(R().draws[0]),typed=full.slice(0,Math.floor(clamp((k-.45)/.45)*full.length))
      return`<p class="hl-note">We invented the town. The continuation is recorded from Qwen3.5 9B.</p><p class="hl-prompt">${esc(R().prompt)}<span class="hl-slot">${esc(typed)||'&nbsp;&nbsp;&nbsp;'}</span></p>${model(k<.45?0:k)}<p class="hl-stamp" style="visibility:${k>=1?'visible':'hidden'}">No such town. It answered anyway.</p>`
    },
    1(k){
      const got=Math.min(6,Math.floor(k*6.6)),vals=R().draws.map((d,i)=>i<got?figure(d):null)
      return`<p class="hl-note">The same words, six recorded runs.</p><ul class="hl-runs">${R().draws.map((_,i)=>i<got?recorded(i):empty(i)).join('')}</ul>${numberLine(vals)}<p class="hl-sum">${got<2?`${got} run${got===1?'':'s'} so far`:`${got} runs, ${new Set(vals.filter(v=>v!=null)).size} different numbers`}</p>`
    },
    2(k){
      return`<p class="hl-note">Recorded reply.</p><p class="hl-prompt">${question}</p><div style="transform:translateX(${((1-clamp(k*2.5))*105).toFixed(1)}%);overflow:hidden">${notes(R().notesPresent)}</div><div style="visibility:${k>.55?'visible':'hidden'};opacity:${clamp((k-.55)/.3)}">${ARROW}${card('#46d6b0','The model says',`<q>${esc(R().present).replace('412','<mark>412</mark>')}</q>`)}</div>`
    },
    3(k){
      const scan=k<.65?`<span class="hl-scan" style="left:${(clamp(k/.65)*108-8).toFixed(1)}%"></span>`:''
      return`<p class="hl-note">Recorded reply. This time the notes have no number, and the model was told it may say so.</p><p class="hl-prompt">${question}</p>${notes(R().notesMissing,scan)}<div style="visibility:${k>=.65?'visible':'hidden'};opacity:${clamp((k-.65)/.3)}">${ARROW}${card('#ffb454','The model says',`<q>${esc(R().missing)}</q>`)}</div>`
    }
  }

  function watch(root){
    root.innerHTML=CSS+'<div class="hl-box"></div>'
    const box=root.querySelector('.hl-box'),ms=[2400,2400,2000,2400]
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
    root.innerHTML=CSS+`<div class="hl-box"><div class="hl-row hl-which" role="group" aria-label="Question"><button type="button" data-w="france">A well known fact</button><button type="button" data-w="town">Our invented town</button></div>
<div class="hl-row hl-notes" role="group" aria-label="Notes in the prompt"><button type="button" data-n="off">No notes</button><button type="button" data-n="present">Notes with the answer</button><button type="button" data-n="missing">Notes without it</button></div>
<p class="hl-prompt"></p><p class="hl-note hl-source" style="margin-top:8px!important"></p><div class="hl-row hl-actions"></div><div class="hl-out" aria-live="polite"></div>
<div class="hl-chat"><div class="hl-row"><button type="button" class="hl-more" aria-expanded="false">Show the recorded chat answer about the town</button></div><div class="hl-plain" hidden>${card('#a58bff','Recorded chat answer. It rightly says there is no such place. The details after that are unchecked and may be wrong. The recording stops mid-sentence.',`<span class="hl-full">${esc(tidy(R().plain))}</span>`)}</div></div></div>`
    const q=s=>root.querySelector(s),out=q('.hl-out'),actions=q('.hl-actions'),top=window.PRED&&window.PRED[1]
    let which='town',note='off',shown=[],cancel=()=>{}
    const press=(sel,key,val)=>root.querySelectorAll(sel).forEach(b=>b.setAttribute('aria-pressed',b.dataset[key]===val))
    const pop=el=>{cancel();if(el)cancel=Core.tween(400,g=>{el.style.opacity=g;el.style.transform=`scale(${.85+.15*g})`})}
    function paint(fresh){
      const town=which==='town'
      press('[data-w]','w',which);press('[data-n]','n',note)
      q('.hl-notes').hidden=q('.hl-chat').hidden=!town
      q('.hl-prompt').textContent=town?(note==='off'?R().prompt:question):top?top.prompt:'The scores could not load.'
      q('.hl-source').textContent=!town?'Drawn in your browser from real recorded scores (the 20 likeliest tokens, temperature 1).':note==='off'?'Each card is a recorded run of Qwen3.5 9B.':'Recorded reply, one run.'
      if(town&&note!=='off'){
        actions.innerHTML=''
        out.innerHTML=note==='present'?notes(R().notesPresent)+ARROW+card('#46d6b0','The model says',`<q>${esc(R().present)}</q>`):notes(R().notesMissing)+ARROW+card('#ffb454','The model says (told it may say so)',`<q>${esc(R().missing)}</q>`)
        return pop(fresh&&out.lastChild)
      }
      actions.innerHTML=`<button type="button" class="hl-go hl-one">${town?'Show the next run':'Run once'}</button><button type="button" class="hl-go hl-six">${town?'Show all six':'Run six times'}</button><button type="button" class="hl-clear">Clear</button>`
      actions.querySelector('.hl-one').onclick=()=>add(1)
      actions.querySelector('.hl-six').onclick=()=>add(6)
      actions.querySelector('.hl-clear').onclick=()=>{shown=[];paint()}
      result()
    }
    function result(){
      const town=which==='town'
      const cards=[0,1,2,3,4,5].map(i=>i>=shown.length?empty(i):town?recorded(i):run(i,esc(shown[i]),`run ${i+1}`,shown[i]==='Paris'?'#46d6b0':'#ffb454'))
      const values=shown.map((s,i)=>town?figure(R().draws[i]):s),kinds=new Set(values).size
      const most=shown.length?Math.max(...values.map(v=>values.filter(x=>x===v).length)):0
      const say=!shown.length?'No runs yet.':town?`${shown.length} recorded run${shown.length>1?'s':''}, ${kinds} different number${kinds>1?'s':''}.${shown.length>1?' Disagreement is a warning sign.':''}`:shown.length<2?'1 run. Run more to compare.':`${most} of ${shown.length} runs agree.${shown.length>1&&most/shown.length>.5?' Agreement helps, but it is not proof.':''}`
      out.innerHTML=`<ul class="hl-runs">${cards.join('')}</ul>${town?numberLine(values):''}<p class="hl-sum">${say}</p>`
    }
    function add(k){
      if(which==='france'&&!top)return
      if(shown.length>=6)shown=[]
      const first=shown.length
      for(let j=0;j<k&&shown.length<6;j++){
        if(which==='town')shown.push(true)
        else{const word=top.top[draw(chances(top.top))][0];shown.push(word.trim()||'new line')}
      }
      cancel()
      const end=shown.length
      result()
      const els=[...out.querySelectorAll('li')].slice(first,end)
      cancel=Core.tween(250+150*els.length,g=>els.forEach((el,i)=>{const h=clamp(g*(els.length+1)-i);el.style.opacity=h;el.style.transform=`translateY(${(1-h)*12}px)`}))
    }
    root.querySelectorAll('[data-w]').forEach(b=>b.onclick=()=>{which=b.dataset.w;shown=[];paint()})
    root.querySelectorAll('[data-n]').forEach(b=>b.onclick=()=>{note=b.dataset.n;shown=[];paint(true)})
    q('.hl-more').onclick=e=>{const p=q('.hl-plain');p.hidden=!p.hidden;e.target.setAttribute('aria-expanded',String(!p.hidden));e.target.textContent=`${p.hidden?'Show':'Hide'} the recorded chat answer about the town`}
    paint()
  }

  window.HallucinationMath={figure,chances,draw}
  ;(window.SCENES=window.SCENES||{}).hallucinations={steps:4,watch,try:tryIt}
})()
