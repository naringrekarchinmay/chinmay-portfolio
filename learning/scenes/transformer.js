// Transformer scene: the two made-up tokens and weights of the lesson's code example, computed here.
// shortcut: one head, two numbers per column, no normalisation, to match that example.
(()=>{
  const TOKENS=['river','bank']
  const START=[[1,0],[.5,.5]],WEIGHTS=[[.5,-.2],[.1,.8]]
  const r2=x=>Math.round(x*100+(x<0?-1e-9:1e-9))/100||0
  const dot=(a,b)=>a.reduce((s,x,i)=>s+x*b[i],0)
  // Each column's share for itself and EARLIER columns only.
  const shares=X=>X.map((q,i)=>{const e=X.slice(0,i+1).map(k=>Math.exp(dot(q,k))),t=e.reduce((a,b)=>a+b);return e.map(v=>v/t)})
  const attention=X=>shares(X).map(w=>X[0].map((_,d)=>r2(w.reduce((s,v,j)=>s+v*X[j][d],0))))
  // The same small network for every column, one column at a time.
  const feedForward=X=>X.map(v=>WEIGHTS.map(row=>r2(Math.max(0,dot(row,v)))))
  const add=(X,Y)=>X.map((v,i)=>v.map((x,d)=>r2(x+Y[i][d])))
  const block=(X,on={att:true,ff:true})=>{
    const zero=X.map(v=>v.map(()=>0))
    const att=on.att?attention(X):zero,mid=add(X,att),ff=on.ff?feedForward(mid):zero
    return{att,mid,ff,out:add(mid,ff)}
  }
  // Numbers in the blocks of a classic design: 4w² attention, 8w² feed-forward.
  const count=(width,blocks,on={att:true,ff:true})=>((on.att?4:0)+(on.ff?8:0))*width*width*blocks

  const clamp=x=>Math.max(0,Math.min(1,x))
  const ease=x=>{x=clamp(x);return x*x*(3-2*x)}
  const num=t=>t.toFixed(2)
  const big=n=>n>=1e9?(n/1e9).toFixed(1)+' billion':n>=1e6?(n/1e6).toFixed(1)+' million':n.toLocaleString('en-US')

  const CSS=`<style>
.tf-box{color:var(--text,#e9ecfa);max-width:720px;margin:auto}
.tf-box p{margin:0;max-width:none}
.tf-note{font-size:16px;color:var(--soft,#b9c1e0);line-height:1.45}
.tf-box .tf-note{margin:0 0 10px}
.tf-mini{margin-bottom:14px}
.tf-box .tf-wnote{min-height:2.9em}
.tf-host{min-height:480px;display:flex;flex-direction:column;justify-content:center}
.tf-svg{display:block;width:100%;font-weight:600;font-variant-numeric:tabular-nums;overflow:visible}
.tf-svg text{fill:var(--text,#e9ecfa)}
.tf-svg text.tf-lab{paint-order:stroke;stroke:#141931;stroke-width:8px;stroke-linejoin:round}
.tf-sliders{display:grid;grid-template-columns:repeat(auto-fit,minmax(220px,1fr));gap:6px 24px}
.tf-sliders label{display:block;font-size:18px}.tf-sliders output{font-weight:700;color:var(--act,#ffc46b)}
.tf-sliders input{display:block;width:100%;height:44px;margin:0;accent-color:var(--act,#ffc46b)}
.tf-count{font-size:clamp(30px,8vw,46px);font-weight:700;line-height:1.2;font-variant-numeric:tabular-nums;color:var(--act,#ffc46b)}
.tf-split{display:flex;height:22px;border-radius:6px;overflow:hidden;border:1.4px solid #46507a;margin:8px 0 4px}
.tf-split i{display:block;height:100%}
.tf-row{display:flex;flex-wrap:wrap;gap:8px}
.tf-box .tf-row{margin:14px 0 0}
.tf-box button{min-height:48px;border-radius:10px;border:1.4px solid var(--line,#262d4d);background:var(--panel,#141931);color:inherit;font:inherit;font-size:17px;cursor:pointer;padding:8px 14px}
.tf-box .tf-switch{display:inline-flex;align-items:center;gap:10px}
.tf-switch i{width:14px;height:14px;border-radius:50%;border:2px solid var(--soft,#b9c1e0)}
.tf-switch[aria-checked=true] i{background:var(--act,#ffc46b);border-color:var(--act,#ffc46b)}
.tf-switch[aria-checked=false]{border-style:dashed}
.tf-block{position:relative;max-width:420px;margin:14px auto 0;padding-right:54px;display:grid;gap:8px}
.tf-box .tf-part{width:100%;border-color:var(--c);background:color-mix(in srgb,var(--c) 14%,transparent);font-weight:650;line-height:1.3}
.tf-box .tf-part[aria-pressed=true]{border-width:3px;border-color:var(--act,#ffc46b)}
.tf-box .tf-part.tf-off{border-style:dashed;background:transparent;color:var(--soft,#b9c1e0)}
.tf-skip{position:absolute;right:8px;top:24px;bottom:24px;width:36px;border:2px dashed #8a93bd;border-left:0;border-radius:0 14px 14px 0;pointer-events:none}
.tf-skip span{position:absolute;right:-9px;top:50%;transform:translate(0,-50%) rotate(180deg);writing-mode:vertical-rl;background:var(--panel,#141931);padding:6px 0;font-size:15px;color:var(--soft,#b9c1e0)}
.tf-info{min-height:4.5em;line-height:1.55}
.tf-box .tf-info{margin:14px 0 0}
</style>`

  // SVG drawn at the real pixel width, so 15px text is 15px on screen.
  const svg=(W,H,label,body)=>`<svg class="tf-svg" viewBox="0 0 ${W} ${H}" style="height:${H}px" role="img" aria-label="${label}">${body}</svg>`
  const text=(x,y,t,o='')=>`<text x="${x}" y="${y}" font-size="16"${o.includes('text-anchor')?'':' text-anchor="middle"'} ${o}>${t}</text>`
  const CH=28
  // A vector: three glass cells. The tint shows size and sign.
  function vector(x,y,v,w,stroke='#a58bff',opacity=1){
    return`<g opacity="${opacity}">${v.map((t,d)=>`<rect x="${x-w/2}" y="${y+d*CH}" width="${w}" height="${CH-2}" rx="4" fill="#161c38"/><rect x="${x-w/2}" y="${y+d*CH}" width="${w}" height="${CH-2}" rx="4" fill="${t<0?'#ffb454':'#7aa7ff'}" fill-opacity="${Math.min(.5,Math.abs(t)/5).toFixed(2)}" stroke="${stroke}" stroke-width="1.4"/><text x="${x}" y="${y+d*CH+18}" font-size="16" text-anchor="middle">${num(t)}</text>`).join('')}</g>`
  }
  const glass=(x,y,w,h,c)=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="10" fill="${c}" fill-opacity=".13" stroke="${c}" stroke-width="1.4"/>`

  // One half of a block: vectors in, a machine, its output, then the output added to the untouched original.
  function half(W,kind,k){
    const first=block(START),X=kind==='att'?START:first.mid,Y=kind==='att'?first.att:first.ff,Z=kind==='att'?first.mid:first.out
    const n=TOKENS.length,col=W/n,cx=i=>col*i+col/2-8,cw=Math.min(96,col-40)
    const IN=44,BOX=132,BH=104,OUT=262,SUM=362,c=kind==='att'?'#4fd8e0':'#ff9ecb'
    let s=TOKENS.map((t,i)=>text(cx(i),16,t)).join('')+text(0,36,kind==='att'?'vectors in':'after attention','class="tf-lab" text-anchor="start" style="fill:#b9c1e0"')
    // The bypass rail beside each column: the original goes round the machine.
    const rail=i=>cx(i)+cw/2+14
    s+=START.map((_,i)=>`<path d="M${cx(i)+cw/2} ${IN+28}H${rail(i)}V${SUM+28}H${cx(i)+cw/2}" fill="none" stroke="#8a93bd" stroke-width="1.6" stroke-dasharray="4 4"/>`).join('')
    s+=X.map((v,i)=>vector(cx(i),IN,v,cw)).join('')
    const run=clamp((k-.08)/.47)
    if(kind==='att'){
      s+=glass(2,BOX,W-4,BH,c)
      // The only route between columns runs left to right: river to bank.
      const w=shares(START),a=cx(0),b=cx(1),y0=BOX+8,mid=BOX+70
      const dotAt=(x,y)=>`<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="7" fill="#fff" stroke="${c}" stroke-width="2.5"/>`
      s+=`<path d="M${a} ${y0}C${a} ${mid} ${b} ${mid} ${b} ${y0+10}" fill="none" stroke="${c}" stroke-width="3"/><path d="M${b-8} ${y0+16}L${b} ${y0+2}L${b+8} ${y0+16}Z" fill="${c}"/><circle cx="${a}" cy="${y0}" r="5" fill="${c}"/>`
      s+=text(W/2-8,BOX+40,`bank takes ${Math.round(w[1][0]*100)}% from river`,'class="tf-lab"')
      if(run>0&&run<1){const t=run,u=1-t
        s+=dotAt(u*u*u*a+3*u*u*t*a+3*u*t*t*b+t*t*t*b,(u*u*u)*y0+(3*u*u*t+3*u*t*t)*mid+t*t*t*(y0+10))}
      s+=text(W/2-8,BOX+BH-10,'attention: earlier to later only',`class="tf-lab" style="fill:${c}"`)
    }else{
      s+=X.map((_,i)=>{const t=clamp(run*1.4-i*.02)
        return glass(cx(i)-cw/2,BOX+8,cw,66,c)+`<path d="M${cx(i)} ${BOX+14}V${BOX+68}" stroke="${c}" stroke-opacity=".45" stroke-width="2"/>`+(t>0&&t<1?`<circle cx="${cx(i)}" cy="${BOX+14+54*t}" r="6" fill="#fff" stroke="${c}" stroke-width="2"/>`:'')}).join('')
      s+=text(W/2,BOX+1,'feed-forward: each on its own',`class="tf-lab" style="fill:${c}"`)
    }
    const emerge=ease((k-.45)/.15)
    if(emerge){s+=text(0,OUT-8,kind==='att'?'what attention found':'what feed-forward worked out',`class="tf-lab" text-anchor="start" style="fill:${c}" opacity="${emerge}"`)
      s+=Y.map((v,i)=>vector(cx(i),OUT-14*(1-emerge),v,cw,c,emerge)).join('')}
    // A dot carries the original down the side path, then the change drops onto it and the numbers add.
    const ride=ease((k-.6)/.18),drop=ease((k-.8)/.18),done=k>=.98
    if(ride&&ride<1)s+=START.map((_,i)=>`<circle cx="${rail(i)}" cy="${IN+28+(SUM-IN)*ride}" r="6" fill="#ffc46b"/>`).join('')
    if(ride===1){
      s+=text(0,SUM-8,done?'added to what was there':'the original, unchanged','class="tf-lab" text-anchor="start" style="fill:#ffc46b"')
      s+=X.map((v,i)=>vector(cx(i),SUM,done?Z[i]:v,cw,done?'#ffc46b':'#a58bff')).join('')
      if(drop>0&&!done)s+=Y.map((_,i)=>`<circle cx="${cx(i)}" cy="${OUT+3*CH+(SUM-OUT-3*CH)*drop}" r="6" fill="${c}"/>`).join('')
    }
    if(ride===1)s+=START.map((_,i)=>`<circle cx="${rail(i)}" cy="${SUM+28}" r="10" fill="#141931" stroke="#ffc46b" stroke-width="1.6"/>`+text(rail(i),SUM+33,'+','style="fill:#ffc46b"')).join('')
    const label=kind==='att'?'Each column gets information from itself and earlier columns, then adds it to its own vector.':'Each column goes through the same feed-forward network alone, and the result is added to its vector.'
    return svg(W,SUM+3*CH,label,s)
  }

  function columns(W,k){
    const n=TOKENS.length,col=W/n,cx=i=>col*i+col/2,cw=Math.min(96,col-40)
    let s=''
    TOKENS.forEach((t,i)=>{
      const a=ease((k-i*.15)/.3),g=ease((k-.4-i*.15)/.35)
      s+=`<g opacity="${a}" transform="translate(0 ${-20*(1-a)})">`+glass(cx(i)-col/2+8,20,col-16,44,'#a58bff')+text(cx(i),48,t)+'</g>'
      if(g){s+=`<path d="M${cx(i)} 70v${28*g}" stroke="#8a93bd" stroke-width="2"/>`
        s+=vector(cx(i),102,START[i].map(v=>v*g),cw,'#a58bff',g)+text(cx(i),174,'⋮',`opacity="${g}" style="fill:#b9c1e0"`)}
    })
    s+=text(W/2,204,'One column per token.','style="fill:#b9c1e0"')
    return svg(W,214,'The tokens river and bank, each with its own column of numbers.',s)
  }

  // Scores after “The capital of France is”: real, from data/predictions.js.
  const NEXT=[['Paris',74],['a',5],['London',3]]
  function tower(W,k){
    const BL=32,w=Math.min(96,W*.26),d=w*.2,x=W/2-w,top=16+d,gap=8,pulse=clamp(k/.65),at=Math.min(BL,1+Math.floor(pulse*BL))
    let s=''
    // Drawn bottom up so upper slabs sit in front.
    for(let i=BL-1;i>=0;i--){
      const on=i+1===at&&k<.65,done=i<at
      s+=`<g fill="${on?'#ffc46b':'#a58bff'}" stroke="${on?'#ffc46b':'#a58bff'}" stroke-width="${on?1.8:1}" stroke-opacity="${on?1:done?.7:.35}" fill-opacity="${on?.95:done?.14:.03}">${Core.slab(x,top+i*gap,w,d,3)}</g>`
    }
    const bottom=top+(BL-1)*gap+d+4
    s+=text(0,26,'block 1','text-anchor="start" style="fill:#b9c1e0"')+text(0,top+(BL-1)*gap+6,'block 32','text-anchor="start" style="fill:#b9c1e0"')
    s+=text(W,top+(BL-1)*gap/2,k<.65?'block '+at:'32 blocks','text-anchor="end" style="fill:#ffc46b"')
    const out=ease((k-.65)/.3),y=bottom+62
    if(out){
      s+=text(0,y-26,'Then it scores the next word.','text-anchor="start"')+text(0,y,'For “The capital of France is”:','text-anchor="start" style="fill:#b9c1e0;font-size:15px"')
      const barW=W-150
      s+=NEXT.map(([t,p],i)=>{const yy=y+16+i*34,l=Math.max(3,barW*p/74*out)
        return text(0,yy+17,t,'text-anchor="start"')+glass(70,yy,l,24,i?'#8a93bd':'#ffc46b')+`<rect x="70" y="${yy}" width="${l}" height="24" rx="10" fill="${i?'#8a93bd':'#ffc46b'}" fill-opacity=".5"/>`+text(78+l,yy+17,Math.round(p*out)+'%','text-anchor="start"')}).join('')
    }
    return svg(W,bottom+62+16+3*34,'The columns pass through 32 blocks, then the last column scores the next token. For the sentence The capital of France is: Paris 74 percent, a 5 percent, London 3 percent.',s)
  }

  // Calls redraw when the width changes. Returns a cleanup.
  function onResize(el,redraw){
    if(!window.ResizeObserver)return()=>{}
    let w=el.clientWidth
    const o=new ResizeObserver(()=>{if(el.clientWidth&&el.clientWidth!==w){w=el.clientWidth;redraw()}});o.observe(el)
    return()=>o.disconnect()
  }
  const widthOf=el=>Math.max(280,Math.min(720,el.clientWidth||600))

  function watch(root){
    root.innerHTML=CSS+`<div class="tf-box"><p class="tf-note tf-wnote"></p><div class="tf-host"></div></div>`
    const host=root.querySelector('.tf-host'),note=root.querySelector('.tf-wnote')
    let step=0,last=1,cancel=()=>{}
    function render(k){
      last=k
      const W=widthOf(host)
      note.textContent=step<3?'Simplified numbers, chosen to show the idea':'Block count and scores are real: Qwen3.5 9B (20 likeliest tokens, rescaled to 100%).'
      host.innerHTML=step===0?columns(W,k):step===1?half(W,'att',k):step===2?half(W,'ff',k):tower(W,k)
    }
    const stop=()=>{cancel();cancel=()=>{}}
    const calmed=()=>{if(Core.calm()){stop();render(1)}}
    addEventListener('motionchange',calmed)
    const off=onResize(root,()=>render(last))
    return{
      // Steps 2 and 3 run at the tween's ease-out, so undo it for an even pace.
      show(s,animate){stop();step=s;if(animate)cancel=Core.tween([1700,2500,2500,2400][s],e=>render(1-Math.cbrt(1-e)));else render(1)},
      destroy(){stop();off();removeEventListener('motionchange',calmed)}
    }
  }

  const PARTS={
    in:['Vectors in','#a58bff','One column of numbers per token. In a classic design the column has the model’s **width**: 4,096 numbers in Qwen3.5 9B.'],
    att:['Attention','#4fd8e0','Columns exchange information, only from earlier to later. In a classic design it holds about 4 × width² numbers.'],
    add1:['Add to what was there','#ffc46b','What attention found is added to the column, not swapped for it. The original takes the side path, so it is never lost on the way. This is a residual connection.'],
    ff:['Feed-forward','#ff9ecb','Each column goes through the same small network on its own. In a classic design it holds about 8 × width² numbers, the bigger share.'],
    add2:['Add again','#ffc46b','The feed-forward result is added to the column too. The sum is what the next block receives.']
  }
  const LOST={
    '11':'Both parts on: columns share, then each works on what it now holds.',
    '01':'No attention: every column is on its own. “bank” never learns that “river” came before it, so it cannot tell which kind of bank is meant.',
    '10':'No feed-forward: columns still swap information, but no column gets processed further. Most of the block’s numbers are gone.',
    '00':'Neither part: the block adds nothing. Each column leaves exactly as it arrived, carried by the side path.'
  }

  // The two columns going through the block as currently switched.
  function mini(W,on,k){
    const n=TOKENS.length,col=W/n,cx=i=>col*i+col/2,cw=Math.min(96,col-40),r=block(START,on)
    let s=TOKENS.map((t,i)=>text(cx(i),16,t)).join('')+START.map((v,i)=>vector(cx(i),26,v,cw)).join('')
    START.forEach((_,i)=>s+=`<path d="M${cx(i)} 82V204" stroke="#8a93bd" stroke-width="1.6" stroke-dasharray="4 4"/>`)
    if(on.att){const t=clamp(k/.4)
      s+=`<path d="M${cx(0)} 88C${cx(0)} 140 ${cx(1)} 140 ${cx(1)} 90" fill="none" stroke="#4fd8e0" stroke-width="3" pathLength="1" stroke-dasharray="${t} 1"/>`
      if(t===1)s+=`<path d="M${cx(1)-7} 98L${cx(1)} 86L${cx(1)+7} 98Z" fill="#4fd8e0"/>`}
    else s+=text(W/2,118,'attention off','class="tf-lab" style="fill:#b9c1e0"')
    if(on.ff)START.forEach((_,i)=>s+=glass(cx(i)-cw/2,150,cw,32,'#ff9ecb')+(k>.35&&k<.75?`<circle cx="${cx(i)}" cy="${152+28*(k-.35)/.4}" r="5" fill="#fff"/>`:''))
    else s+=text(W/2,171,'feed-forward off','class="tf-lab" style="fill:#b9c1e0"')
    const a=ease((k-.7)/.3)
    s+=r.out.map((v,i)=>vector(cx(i),204,a<1?START[i]:v,cw,'#ffc46b',a<1?a*.6:1)).join('')
    return svg(W,262,LOST[+on.att+''+ +on.ff],s)
  }

  function tryIt(root){
    const rich=t=>t.replace(/\*\*([^*]+)\*\*/g,'<strong>$1</strong>')
    root.innerHTML=CSS+`<div class="tf-box">
<div class="tf-sliders"><label>Width <output></output><input class="tf-w" type="range" min="128" max="4096" step="128" value="4096"></label><label>Blocks <output></output><input class="tf-b" type="range" min="1" max="48" step="1" value="32"></label></div>
<div aria-live="polite"><p class="tf-count"></p><p class="tf-note tf-formula"></p></div><div class="tf-split" aria-hidden="true"><i class="tf-sa" style="background:#4fd8e0"></i><i class="tf-sf" style="background:#ff9ecb"></i></div>
<p class="tf-note">For 32 blocks of width 4,096, the shape of Qwen3.5 9B, this formula gives 6.4 billion. The real model has about 9 billion numbers. Its blocks are not all the classic design (only every fourth uses standard attention), and the formula leaves out everything outside the blocks. Treat it as an estimate.</p>
<div class="tf-row"><button type="button" role="switch" class="tf-switch" data-k="att"><i aria-hidden="true"></i>Attention</button><button type="button" role="switch" class="tf-switch" data-k="ff"><i aria-hidden="true"></i>Feed-forward</button></div>
<p class="tf-info tf-lost" aria-live="polite"></p><p class="tf-note">Simplified numbers, chosen to show the idea</p><div class="tf-mini"></div>
<p class="tf-note">Tap a part of the block to see what it does.</p>
<div class="tf-block">${Object.entries(PARTS).map(([k,[name,c]])=>`<button type="button" class="tf-part" data-p="${k}" style="--c:${c}" aria-pressed="false">${name}</button>`).join('')}<div class="tf-skip" aria-hidden="true"><span>side path</span></div></div>
<p class="tf-info tf-about" aria-live="polite"></p></div>`
    const q=s=>root.querySelector(s),on={att:true,ff:true},W=q('.tf-w'),B=q('.tf-b'),[oW,oB]=root.querySelectorAll('output')
    let part='att',cancel=()=>{},last=1
    function numbers(){
      const w=+W.value,b=+B.value,total=count(w,b,on),m=(on.att?4:0)+(on.ff?8:0)
      oW.textContent=w.toLocaleString('en-US');oB.textContent=b
      q('.tf-count').textContent=big(total)+' numbers'
      q('.tf-formula').textContent=`Classic design: ${m} × ${w.toLocaleString('en-US')}² × ${b}. ${on.att?'Attention 4 × width².':'Attention removed.'} ${on.ff?'Feed-forward 8 × width².':'Feed-forward removed.'}`
      const full=count(w,b)
      q('.tf-sa').style.width=count(w,b,{att:on.att})/full*100+'%';q('.tf-sf').style.width=count(w,b,{ff:on.ff})/full*100+'%'
    }
    const draw=k=>{last=k;q('.tf-mini').innerHTML=mini(widthOf(q('.tf-mini')),on,k)}
    function about(){
      root.querySelectorAll('.tf-part').forEach(b=>{b.setAttribute('aria-pressed',b.dataset.p===part);b.classList.toggle('tf-off',(b.dataset.p==='att'||b.dataset.p==='add1')&&!on.att||(b.dataset.p==='ff'||b.dataset.p==='add2')&&!on.ff)})
      const off=(part==='att'&&!on.att)||(part==='ff'&&!on.ff)
      q('.tf-about').innerHTML=(off?'<strong>Switched off.</strong> ':'')+rich(PARTS[part][2])
    }
    function flip(animate){
      root.querySelectorAll('.tf-switch').forEach(b=>b.setAttribute('aria-checked',on[b.dataset.k]))
      q('.tf-lost').textContent=LOST[+on.att+''+ +on.ff]
      numbers();about();cancel()
      if(animate)cancel=Core.tween(1600,draw);else draw(1)
    }
    W.oninput=B.oninput=numbers
    root.querySelectorAll('.tf-switch').forEach(b=>b.onclick=()=>{on[b.dataset.k]=!on[b.dataset.k];flip(true)})
    root.querySelectorAll('.tf-part').forEach(b=>b.onclick=()=>{part=b.dataset.p;about()})
    flip(false)
    onResize(root,()=>draw(last))
    addEventListener('motionchange',()=>{if(Core.calm()){cancel();draw(1)}})
  }

  window.TransformerMath={TOKENS,START,NEXT,shares,attention,feedForward,block,count,big}
  ;(window.SCENES=window.SCENES||{}).transformer={steps:4,watch,try:tryIt}
})()
