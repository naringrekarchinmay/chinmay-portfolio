// Images scene. Token counts and answers are recorded (data/recordings.js). The grid is what the counts suggest, not a reading of the model.
(()=>{
  const esc=t=>Core.esc(t)
  const clamp=x=>Math.max(0,Math.min(1,x))
  const R=()=>window.REC.images
  const n=x=>x.toLocaleString('en-US')
  // 32-pixel squares, with a floor of 4 by 3. That plus 2 matches all five recorded counts.
  const grid=(w,h)=>[Math.max(4,w/32),Math.max(3,h/32)]
  const judge=answer=>({total:/\b12\.00\b/.test(answer),item:/\btea\b/i.test(answer)&&/2\.40/.test(answer)})
  const picture=()=>new URL('receipt.png',document.querySelector('script[src$="recordings.js"]').src).href

  const CSS=`<style>
.im-box{color:var(--text,#e9ecfa);max-width:560px;margin:auto}
.im-box p,.im-box li{margin:0;max-width:none}
.im-note{font-size:15px;color:var(--soft,#b9c1e0);line-height:1.45}
.im-pic{position:relative;aspect-ratio:4/3;margin:12px auto 0;width:100%}
.im-pic>i{position:absolute;background-repeat:no-repeat;border:1px solid transparent;border-radius:3px}
.im-vec{position:absolute;display:flex;flex-direction:column;justify-content:center;align-items:center;gap:1px}
.im-vec b,.im-col b{display:block;width:46%;flex:1;max-height:17%;border-radius:2px}
.im-count{text-align:center;font-weight:750;font-size:20px;margin-top:12px!important;min-height:1.6em;font-variant-numeric:tabular-nums}
.im-seq{display:flex;flex-wrap:wrap;gap:3px;align-items:stretch;margin-top:12px}
.im-col{width:14px;height:46px;display:flex;flex-direction:column;gap:2px;align-items:center;justify-content:center;border:1px solid var(--c,#ff9ecb);border-radius:4px;background:color-mix(in srgb,var(--c,#ff9ecb) 14%,transparent)}
.im-col b{width:8px}
.im-mark{width:14px;height:46px;border-radius:4px;border:1.4px dashed #8a93bd}
.im-word{height:46px;padding:0 7px;display:grid;place-items:center;border:1.4px solid #4fd8e0;border-radius:6px;background:rgba(79,216,224,.16);font-size:15px;font-weight:650}
.im-key{display:flex;flex-wrap:wrap;gap:4px 16px;margin-top:8px!important;font-size:15px}
.im-model{display:block;width:150px;height:92px;margin:8px auto;overflow:visible}
.im-model polygon{fill:#a58bff;fill-opacity:.2;stroke:#a58bff;stroke-width:1.4}.im-model .t{fill-opacity:.4}
.im-model text{fill:var(--text,#e9ecfa);font-size:17px;font-weight:700}
.im-model circle{fill:#fff}
.im-answer{border:1.4px solid var(--c,#46d6b0);border-radius:12px;background:color-mix(in srgb,var(--c,#46d6b0) 14%,transparent);padding:10px 14px;margin-top:10px!important;line-height:1.45}
.im-answer q{display:block;font-size:19px;font-weight:700}
.im-answer small{display:block;font-size:15px;color:var(--soft,#b9c1e0)}
.im-small{max-width:260px}
.im-pic>.im-hi{position:absolute;border:3px solid #ff6f7d;border-radius:6px}
.im-row{display:flex;flex-wrap:wrap;gap:8px}
.im-box button{min-height:44px;min-width:44px;padding:8px 12px;border-radius:10px;border:1px solid var(--line,#262d4d);background:var(--panel,#141931);color:inherit;font:inherit;font-size:16px;cursor:pointer;font-variant-numeric:tabular-nums}
.im-box button[aria-pressed=true]{border:2px solid var(--act,#ffc46b);background:#2b2734}
.im-view{position:relative;margin-top:12px;border-radius:8px;overflow:hidden;aspect-ratio:4/3}
.im-view canvas,.im-view svg{position:absolute;inset:0;width:100%;height:100%;display:block}
.im-view canvas{image-rendering:pixelated}
.im-meter{height:18px;border:1.4px solid #46507a;border-radius:6px;overflow:hidden;margin-top:6px}
.im-meter i{display:block;height:100%;background:rgba(255,158,203,.6)}
.im-box .im-checks{list-style:none;padding:0;margin:8px 0 0;display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:8px}
.im-box .im-checks li{border:1.4px solid var(--c);border-radius:10px;padding:6px 10px;font-size:15px;line-height:1.4;text-align:center}
.im-checks b{display:block;color:var(--c);font-size:17px}
</style>`

  const HUE=['#7aa7ff','#a58bff','#4fd8e0','#46d6b0','#ffb454','#ff9ecb']
  // Stripes stand for a vector's numbers. The shades are decoration, not values.
  const stripes=i=>[0,1,2,3].map(j=>`<b style="background:${HUE[(i*7+j*3+i%5)%6]}"></b>`).join('')
  const COLS=4,ROWS=3
  // The 12 patches of the 128 x 96 run. gap pulls them apart, turn swaps each for its vector.
  function patches(src,gap,turn){
    let h=''
    for(let r=0;r<ROWS;r++)for(let c=0;c<COLS;c++){
      const i=r*COLS+c,t=clamp(turn*2.2-(c+r)/(COLS+ROWS)*1.2),s=1-.14*gap
      const box=`left:${c*100/COLS}%;top:${r*100/ROWS}%;width:${100/COLS}%;height:${100/ROWS}%`
      h+=`<i style="${box};background-image:url('${src}');background-size:${COLS*100}% ${ROWS*100}%;background-position:${c*100/(COLS-1)}% ${r*100/(ROWS-1)}%;transform:scale(${(s*(1-.6*t)).toFixed(3)});opacity:${(1-t).toFixed(2)};border-color:${gap?'#ff9ecb':'transparent'}"></i>`
      if(t>0)h+=`<span class="im-vec" style="${box};opacity:${t.toFixed(2)};transform:scaleY(${(.3+.7*t).toFixed(2)})">${stripes(i)}</span>`
    }
    return`<div class="im-pic" role="img" aria-label="A café receipt cut into 12 square patches">${h}</div>`
  }
  const WORDS=['What','is','the','total,','and','the','cheapest','item?']
  function sequence(k){
    const pics=Math.floor(clamp(k/.65)*12),words=Math.floor(clamp((k-.65)/.3)*WORDS.length+1e-9)
    return`<div class="im-seq" aria-hidden="true"><span class="im-mark"></span>${Array.from({length:12},(_,i)=>`<span class="im-col" style="visibility:${i<pics?'visible':'hidden'}">${stripes(i)}</span>`).join('')}<span class="im-mark" style="visibility:${pics===12?'visible':'hidden'}"></span>${WORDS.map((w,i)=>`<span class="im-word" style="visibility:${i<words?'visible':'hidden'}">${w}</span>`).join('')}</div>`
  }

  const VIEWS={
    0(k){const src=picture(),gap=clamp((k-.3)/.6)
      return`<p class="im-note">Our receipt, drawn sharp here but sent at 128 × 96. The token counts suggest squares of 32 pixels; the drawing simplifies what happens inside.</p>${patches(src,gap,0)}<p class="im-count">${gap>=1?'12 patches':''}</p>`
    },
    1(k){
      return`<p class="im-note">Each patch is turned into a list of numbers. Stripes stand for them; the colours are not real values.</p>${patches(picture(),1,k)}<p class="im-count">${k>=1?'12 patches, 12 vectors':''}</p>`
    },
    2(k){
      return`<p class="im-note">The sequence the model reads. Words are shown whole and the question is our wording.</p>${sequence(k)}<p class="im-key"><span style="color:#ff9ecb">Picture: 12 vectors</span><span style="color:#8a93bd">Dashed: likely start and end markers</span><span style="color:#4fd8e0">Words</span></p><p class="im-count">${k>=.65?'The picture added 14 tokens':''}</p>`
    },
    3(k){const a=R()[1].answer
      const mark=(top,h,on)=>`<i class="im-hi" style="left:6%;width:88%;top:${top}%;height:${h}%;opacity:${on?1:0}"></i>`
      return`<div class="im-pic im-small"><img src="${picture()}" alt="Café receipt: Tea 2.40, Soup 6.50, Toast 3.10, total 12.00" style="width:100%;display:block;border-radius:8px">${mark(66,11,k>.6)}${mark(24,11,k>.75)}</div>
<svg class="im-model" viewBox="0 0 150 92" aria-hidden="true">${Core.slab(15,30,60,22,34)}<text x="75" y="35" text-anchor="middle">model</text>${k<.5?[0,1,2].map(i=>`<circle cx="${55+i*20}" cy="68" r="${(2+3*Math.abs(Math.sin(k*18+i))).toFixed(1)}"/>`).join(''):''}</svg>
<p class="im-answer" style="--c:#46d6b0;visibility:${k>=.5?'visible':'hidden'}"><q>${esc(a.slice(0,Math.ceil(clamp((k-.5)/.4)*a.length)))}</q><small>Recorded answer at 128 × 96. Red boxes are ours, for checking.</small></p>`
    }
  }

  function watch(root){
    root.innerHTML=CSS+'<div class="im-box"></div>'
    const box=root.querySelector('.im-box'),ms=[1800,2200,2400,2400]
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
    root.innerHTML=CSS+`<div class="im-box"><div class="im-row" role="group" aria-label="Picture size in pixels">${R().map((r,i)=>`<button type="button" data-i="${i}">${n(r.w)} × ${n(r.h)}</button>`).join('')}</div>
<div class="im-view" role="img" aria-label="The receipt at the chosen size with its patch grid"><canvas></canvas><svg preserveAspectRatio="none"></svg></div>
<p class="im-note" style="margin-top:6px!important">Shrunk by your browser to the chosen size. The grid is a simplification; the token counts are real.</p>
<div aria-live="polite"><p class="im-count"></p><div class="im-meter" aria-hidden="true"><i></i></div><p class="im-answer"></p><ul class="im-checks"></ul><p class="im-note im-why" style="margin-top:10px!important"></p></div></div>`
    const q=s=>root.querySelector(s),canvas=q('canvas'),svg=q('.im-view svg'),img=new Image()
    const WHY=['The total is right but the item is misnamed: the receipt says tea. At this size the count is the same as at 128 × 96, so there seems to be a minimum.','Both right, for the same cost as the size below.','Both right.','Both right.','Both numbers are invented, and a second receipt failed this way too. We don’t know why; it may be this local setup rather than the model. Test at the sizes you will send.']
    let at=2,cancel=()=>{}
    const sketch=()=>{const r=R()[at];canvas.width=r.w;canvas.height=r.h
      if(img.complete&&img.naturalWidth){const c=canvas.getContext('2d');c.imageSmoothingQuality='high';c.drawImage(img,0,0,r.w,r.h)}}
    function pick(i){
      at=i;cancel()
      const r=R()[i],[cols,rows]=grid(r.w,r.h),j=judge(r.answer),ok=j.total&&j.item&&!r.wrong
      root.querySelectorAll('[data-i]').forEach((b,x)=>b.setAttribute('aria-pressed',x===i))
      sketch()
      svg.setAttribute('viewBox',`0 0 ${cols} ${rows}`)
      let d='';for(let c=0;c<=cols;c++)d+=`M${c} 0V${rows}`;for(let y=0;y<=rows;y++)d+=`M0 ${y}H${cols}`
      svg.innerHTML=`<path d="${d}" fill="none" stroke="#c2378a" stroke-width="${cols>16?1:1.6}" vector-effect="non-scaling-stroke"/>`
      q('.im-count').textContent=`${cols} × ${rows} = ${n(cols*rows)} patches. The picture added ${n(r.tokens)} tokens.`
      const a=q('.im-answer');a.style.setProperty('--c',ok?'#46d6b0':'#ff6f7d')
      a.innerHTML=`<small>Recorded answer</small><q>${esc(r.answer)}</q>`
      q('.im-checks').innerHTML=[['Total (12.00)',j.total],['Cheapest (tea, 2.40)',j.item]].map(([t,good])=>`<li style="--c:${good?'#46d6b0':'#ff6f7d'}">${t}<b>${good?'Right':'Wrong'}</b></li>`).join('')
      q('.im-why').textContent=WHY[i]
      const path=svg.firstChild,len=q('.im-meter i')
      cancel=Core.tween(700,k=>{path.style.opacity=k;len.style.width=(r.tokens/R()[4].tokens*100*k)+'%'})
    }
    img.onload=sketch;img.src=picture()
    root.querySelectorAll('[data-i]').forEach(b=>b.onclick=()=>pick(+b.dataset.i))
    pick(2)
  }

  window.ImagesMath={grid,judge}
  ;(window.SCENES=window.SCENES||{}).images={steps:4,watch,try:tryIt}
})()
