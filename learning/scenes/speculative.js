// Speculative decoding: a small model guesses, the big model checks. Tokens and guesses are recorded in data/ch10.js.
(()=>{
  // One round: keep guesses up to the first wrong one (at most k), then the big model adds one token of its own.
  function passes(match,k){
    const out=[]
    for(let i=0;i<match.length;){
      let a=0;while(a<k&&i+a<match.length&&match[i+a])a++
      const own=i+a<match.length?1:0
      out.push({at:i,kept:a,wrong:own&&a<k,size:a+own,asked:Math.min(k,match.length-i)});i+=a+own
    }
    return out
  }
  // Cost in big passes: each round is one big pass plus k small ones of `ratio` each. Above 1 is faster.
  const speedup=(match,k,ratio)=>match.length/(passes(match,k).length*(1+k*ratio))

  // One colour per token: 6 kept guess, 7 big model's fix, 2 its extra token.
  const colours=P=>P.flatMap(r=>Array.from({length:r.size},(_,j)=>j<r.kept?6:r.wrong?7:2))
  const esc=Kit.esc,show=t=>t===''?'(end)':t.replace(/ /g,'␣').replace(/\n/g,'↵')
  let styled=false
  function style(){if(styled)return;styled=true
    document.head.insertAdjacentHTML('beforeend',`<style>.sp-row{display:flex;flex-wrap:wrap;gap:6px;align-items:flex-start}
.sp-t{font-family:var(--mono);font-size:15px;line-height:1.3;padding:5px 8px;border-radius:6px;border:1.4px solid var(--c);background:color-mix(in srgb,var(--c) 24%,var(--panel));white-space:pre}
.sp-guess{border-style:dashed;background:none}.sp-no{text-decoration:line-through;opacity:.6}.sp-wait{--c:var(--line);background:none;opacity:.4}
.sp-grid{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:8px;text-align:center}.sp-grid>*{min-width:0}
.sp-grid .sp-t{display:block;padding-left:0;padding-right:0;letter-spacing:-.04em;overflow:hidden;text-overflow:ellipsis}
.sp-pass{display:grid;place-items:center;border:1.4px solid var(--c2);background:color-mix(in srgb,var(--c2) 30%,var(--panel));border-radius:8px;font-weight:650;font-size:15px;line-height:1.25;padding:6px 4px;text-align:center}
.sp-big{min-height:104px}.sp-small{height:40px;--c2:var(--c6)}.sp-wide{grid-column:1/-1}
.lesson .k-box p.sp-lab{font-size:16px;font-weight:650;margin:14px 0 8px}.lesson .k-box p.sp-lab:first-child{margin-top:0}
.sp-all{gap:3px}.sp-all .sp-t{padding:2px 4px}
.sp-mark{font-weight:800;font-size:17px;line-height:1.4}</style>`)}
  const tok=(t,c,cls='')=>`<span class="sp-t ${cls}" style="--c:var(--c${c})">${esc(show(t))}</span>`

  // Watch: the first four places of the recorded list reply.
  function watch(root){
    style()
    root.innerHTML='<div class="k-box"><p class="k-note">Real tokens from Qwen3.5 9B (big) and 0.8B (small). ␣ is a space.</p><div></div></div>'
    const box=root.querySelector('.k-box').lastElementChild,D=CH10.spec[0],big=D.text.slice(0,4),guess=D.draft.slice(0,4)
    let step=0,shown=1,cancel=()=>{}
    const lab=t=>`<p class="sp-lab">${t}</p>`,cell=(on,html)=>`<div style="opacity:${on?1:0}">${html}</div>`,grid=a=>`<div class="sp-grid">${a.join('')}</div>`
    function draw(k){
      shown=k
      const at=i=>k*4.4>i+.4
      let h=''
      if(step===0)h=lab('Big model alone: one pass, one token')+grid(big.map((t,i)=>cell(at(i),`<div class="sp-pass sp-big">Big pass ${i+1}<br>read all the weights</div>`)))
        +lab('Written')+grid(big.map((t,i)=>cell(at(i),tok(t,2))))
      else if(step===1)h=lab('Small model: four quick passes')+grid(guess.map((t,i)=>cell(at(i),`<div class="sp-pass sp-small">Small</div>`)))
        +lab('Its guesses, not yet checked')+grid(guess.map((t,i)=>cell(at(i),tok(t,6,'sp-guess'))))
      else if(step===2){
        const n=passes(D.match,4)[0].kept
        h=lab('Guesses')+grid(guess.map((t,i)=>tok(t,6,i===n&&k>.55?'sp-guess sp-no':'sp-guess')))
          +lab('Big model: one pass checks all four')+grid([`<div class="sp-pass sp-big sp-wide" style="opacity:${Kit.clamp(k*4)}">One big pass</div>`])
          +grid(big.map((t,i)=>cell(k>.2+i*.12,`<div class="sp-mark" style="color:var(--c${i<n?6:8})">${i<n?'✓ same':'✕ wrong'}</div>`)))
          +lab('Written')+grid(big.map((t,i)=>cell(k>(i<n?.2+i*.12:.75),tok(t,i<n?6:7))))
      }else{
        const P=passes(D.match,4),m=D.match.length
        h=lab('Same text as the big model alone')+`<div class="sp-row">${big.map(t=>tok(t,2)).join('')}</div>`
          +Kit.bar(`Big passes for all ${m} tokens, alone`,m,m,String(Math.round(m*Math.min(1,k*2))),2)
          +Kit.bar('With guesses, 4 at a time',P.length*Kit.clamp(k*2-1),m,k>.5?String(P.length):'',6)
          +`<p class="sp-lab">All ${m} tokens: <span style="color:var(--c6)">kept guesses</span>, <span style="color:var(--c7)">fixes</span>, <span style="color:var(--c2)">extra tokens</span></p><div class="sp-row sp-all">${D.text.map((t,i)=>i<k*m*1.2?tok(t,colours(P)[i]):'').join('')}</div><p class="sp-lab">The small model’s passes cost some time too.</p>`
      }
      box.innerHTML=h
    }
    const calm=()=>{if(Core.calm()){cancel();draw(1)}}
    addEventListener('motionchange',calm)
    const ro=new ResizeObserver(()=>draw(shown));ro.observe(root)
    return{
      show(s,animate){cancel();cancel=()=>{};step=s;if(animate)cancel=Core.tween(2200,e=>draw(1-Math.cbrt(1-e)));else draw(1)},
      destroy(){cancel();ro.disconnect();removeEventListener('motionchange',calm)}}
  }

  function tryIt(root){
    style()
    const u=Kit.ui(root,'Replies from Qwen3.5 9B, with what 0.8B would have guessed at each place. We replayed the rule on this record and did not time it.')
    let pick=0,k=4,ratio=20,done=1,timer=0
    const stop=()=>{clearInterval(timer);timer=0}
    const restart=()=>{stop();done=1;paint()}
    u.choice('Reply',CH10.spec.map((s,i)=>[i,s.p]),0,v=>{pick=v;restart()})
    u.slider('Guess length k',{min:1,max:8,value:k},v=>{k=v;restart()})
    u.slider('Cost of one small pass',{min:5,max:50,step:5,value:ratio,fmt:v=>v+'% of a big pass (made up)'},v=>{ratio=v;paint()})
    const row=u.row()
    u.button('Next round',()=>{stop();done++;paint()},row,true)
    u.button('Run to the end',()=>{stop();if(Core.calm()){done=99;return paint()}
      timer=setInterval(()=>{done++;paint();if(done>=passes(CH10.spec[pick].match,k).length||!root.isConnected)stop()},250)},row)
    u.button('Start over',restart,row)
    const now=u.div(''),text=u.div('sp-row'),out=u.live()
    u.div('k-note').textContent='␣ is a space, ↵ is a new line and (end) is where the reply stops. Guesses after the first wrong one are dropped.'
    const note=u.div('k-note sp-row');note.innerHTML='<span class="sp-t" style="--c:var(--c6)">kept guess</span> <span class="sp-t" style="--c:var(--c7)">big model’s fix</span> <span class="sp-t" style="--c:var(--c2)">big model’s extra token</span>'
    function paint(){
      const D=CH10.spec[pick],P=passes(D.match,k),n=Math.min(done,P.length),p=P[n-1],end=n===P.length,written=p.at+p.size
      const state=colours(P.slice(0,n))
      text.innerHTML=D.text.map((t,i)=>state[i]?tok(t,state[i]):tok(t,0,'sp-wait')).join('')
      const g=D.draft.slice(p.at,p.at+p.asked)
      now.innerHTML=`<p class="sp-lab">Round ${n}: the small model guessed</p><div class="sp-row">${g.map((t,j)=>j<p.kept?tok(t,6,'sp-guess'):j===p.kept?tok(t,8,'sp-guess sp-no'):'<span class="sp-t sp-guess sp-wait">dropped</span>').join('')}</div>
<p>${p.wrong?`Kept ${p.kept}. Guess ${p.kept+1} was wrong, so the big model wrote “${esc(show(D.text[p.at+p.kept]))}” itself and dropped the rest.`:p.size>p.kept?`Kept all ${p.kept}, and the big model added one more.`:`Kept ${p.kept}. The reply is finished.`}</p><p class="sp-lab">The reply so far</p>`
      const sp=speedup(D.match,k,ratio/100),shownSp=(Math.round(sp*100)/100).toFixed(2)
      out.innerHTML=`<p><b>${n}</b> big ${n===1?'pass':'passes'} so far, <b>${written}</b> tokens written.</p>`
        +Kit.bar('Whole reply: big passes alone',D.match.length,D.match.length,String(D.match.length),2)
        +Kit.bar(`Whole reply: big passes with ${k} ${k===1?'guess':'guesses'}`,P.length,D.match.length,String(P.length),6)
        +`<p>Estimated speed-up, counting the small model: <b>${shownSp}×</b>. ${sp<1?'That is <b>slower than doing nothing</b>: the guesses cost more than the passes they save.':'Above 1 is faster.'} This is a sum using the made-up cost, not a measurement.</p>`
    }
    paint()
  }
  Kit.add('speculative',4,watch,tryIt);SCENES.speculative.math={passes,speedup}
})()
