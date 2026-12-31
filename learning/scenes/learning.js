// Learning from mistakes: loss and gradient descent on the taxi fares. Fares are made up; the maths is real.
(()=>{
  const FARES=[[1,5.2],[2,7.1],[3,8.8],[4,11.3],[5,12.9],[6,15.2],[7,16.8],[8,19.1]]
  const BASE=3,START=0 // the lesson's caption and Python example start at 0
  const loss=(w,b=BASE,data=FARES)=>data.reduce((s,[x,y])=>s+(x*w+b-y)**2,0)/data.length
  const gradient=(w,b=BASE,data=FARES)=>data.reduce((g,[x,y])=>{const e=x*w+b-y;return{w:g.w+2*e*x/data.length,b:g.b+2*e/data.length}},{w:0,b:0})
  const step=(w,rate,b=BASE)=>w-rate*gradient(w,b).w
  // The weight at the bottom of the valley when the base is held still.
  const bottom=(b=BASE,data=FARES)=>data.reduce((s,[x,y])=>s+x*(y-b),0)/data.reduce((s,[x])=>s+x*x,0)
  window.Chapter1=Object.assign(window.Chapter1||{},{loss,gradient,step,bottom,BASE})

  const lerp=(a,b,k)=>a+(b-a)*k
  const part=(k,a,b)=>Math.max(0,Math.min(1,(k-a)/(b-a)))
  const C='var(--c,#7aa7ff)',ACT='var(--act,#ffc46b)',SOFT='var(--soft,#b9c1e0)',RED='#ff6f7d'
  const show=v=>!isFinite(v)||Math.abs(v)>=1e6?'over a million':Math.abs(v)>=1000?Math.round(v).toLocaleString('en-US'):v.toFixed(2)

  const CSS=`<style>
.ln-box{color:var(--text,#e9ecfa);max-width:420px;margin:auto}
.ln-box svg{display:block;width:100%;height:auto;overflow:visible}
.ln-label{font-size:16px;color:${SOFT};margin:0 0 8px;line-height:1.4}
.ln-box text{fill:var(--text,#e9ecfa);font-size:16px;font-family:var(--font,system-ui)}
.ln-box text.ln-soft{fill:${SOFT}}
.ln-box text.ln-big{font-size:24px;font-weight:700}
.ln-read{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:8px;margin:10px 0 0;text-align:center}
.ln-read div{border:1px solid var(--line,#262d4d);border-radius:12px;background:var(--panel,#141931);padding:8px 4px;line-height:1.35;font-size:15px;color:${SOFT};min-width:0}
.ln-read b{display:block;font-size:20px;color:var(--text,#e9ecfa);font-variant-numeric:tabular-nums;overflow-wrap:anywhere}
.ln-box label{display:block;font-size:17px;margin-top:12px}.ln-box output{font-weight:700;color:${ACT}}
.ln-box input{display:block;width:100%;height:44px;margin:0;accent-color:${ACT}}
.ln-ends{display:flex;justify-content:space-between;font-size:15px;color:${SOFT}}
.ln-row{display:flex;flex-wrap:wrap;gap:8px;margin-top:10px}
.ln-box button{min-height:48px;min-width:88px;padding:10px 18px;border-radius:10px;border:1px solid var(--line,#262d4d);background:var(--panel,#141931);color:inherit;font:inherit;font-weight:700;cursor:pointer}
.ln-box button.ln-go{background:${ACT};border-color:${ACT};color:var(--act-ink,#1c1405)}
.ln-say{margin:12px 0 0;font-size:17px;line-height:1.5;min-height:4.5em}
.ln-bad{color:${RED}}
</style>`

  // Fares panel: 320 wide, height h, fare 0 to 22.
  function fares(w,h,o={}){
    const PX=x=>34+x*31,PY=y=>h-30-y*(h-44)/22
    let s=''
    for(const y of[0,10,20])s+=`<line x1="34" x2="300" y1="${PY(y)}" y2="${PY(y)}" stroke="#262d4d"/><text class="ln-soft" x="26" y="${PY(y)+5}" text-anchor="end">${y}</text>`
    s+=`<text class="ln-soft" x="167" y="${h-6}" text-anchor="middle">distance in km</text><text class="ln-soft" x="40" y="14">fare</text>`
    const cl=y=>Math.max(0,Math.min(22,y))
    FARES.forEach(([x,y],i)=>{
      const p=cl(x*w+BASE),g=o.gaps===undefined?1:part(o.gaps*1.6-i*.085,0,.4)
      if(o.squares){const side=Math.abs(PY(p)-PY(y))*part(o.squares*1.5-i*.07,0,.45)
        if(side)s+=`<rect x="${PX(x)-side}" y="${y>p?PY(y):PY(p)-side}" width="${side}" height="${side}" fill="${RED}" fill-opacity=".12" stroke="${RED}" stroke-width="1.4"/>`}
      if(g)s+=`<line x1="${PX(x)}" x2="${PX(x)}" y1="${PY(y)}" y2="${PY(lerp(y,p,g))}" stroke="${RED}" stroke-width="3"/>`
    })
    let a=0,z=8.4
    if(Math.abs(w)>1e-9){const t=[(0-BASE)/w,(22-BASE)/w].sort((m,n)=>m-n);a=Math.max(a,t[0]);z=Math.min(z,t[1])}
    if(z>a)s+=`<line x1="${PX(a)}" y1="${PY(a*w+BASE)}" x2="${PX(z)}" y2="${PY(z*w+BASE)}" stroke="${C}" stroke-width="3.5" stroke-linecap="round"/>`
    FARES.forEach(([x,y])=>s+=`<circle cx="${PX(x)}" cy="${PY(y)}" r="5.5" fill="${ACT}" stroke="#0a0d1c" stroke-width="1.5"/>`)
    return s
  }

  // Valley panel: loss against weight, from y=top, height h.
  const VX=w=>34+w/4*266
  function valley(w,top,h,o={}){
    const VY=l=>top+h-34-Math.min(l,118)/110*(h-52)
    const draw=o.draw===undefined?1:o.draw
    let s=''
    for(const l of[0,50,100])s+=`<line x1="34" x2="300" y1="${VY(l)}" y2="${VY(l)}" stroke="#262d4d"/><text class="ln-soft" x="26" y="${VY(l)+5}" text-anchor="end">${l}</text>`
    for(let x=0;x<=4;x++)s+=`<text class="ln-soft" x="${VX(x)}" y="${top+h-14}" text-anchor="middle">${x}</text>`
    s+=`<text class="ln-soft" x="40" y="${top+14}">loss</text><text class="ln-soft" x="167" y="${top+h+5}" text-anchor="middle">weight (base held at ${BASE})</text>`
    let d=''
    for(let i=0;i<=80*draw;i++){const x=i/20;d+=`${i?'L':'M'}${VX(x).toFixed(1)} ${VY(loss(x)).toFixed(1)}`}
    s+=`<path d="${d}" fill="none" stroke="${C}" stroke-width="3.5"/>`
    ;(o.trail||[]).forEach(t=>{if(t>=0&&t<=4)s+=`<circle cx="${VX(t)}" cy="${VY(loss(t))}" r="4" fill="none" stroke="${ACT}" stroke-width="1.4"/>`})
    const inside=w>=-.05&&w<=4.05,cw=Math.max(0,Math.min(4,w)),cx=VX(cw),cy=inside?VY(loss(cw)):VY(100)
    if(o.slope&&inside){
      // Tangent line, drawn in screen space from the true derivative.
      const g=gradient(w).w,dx=266/4,dy=-g*(h-52)/110,n=Math.hypot(dx,dy),ux=dx/n,uy=dy/n,L=46*o.slope
      const dir=g>0?-1:1
      s+=`<line x1="${cx-ux*L}" y1="${cy-uy*L}" x2="${cx+ux*L}" y2="${cy+uy*L}" stroke="#fff" stroke-width="2.5"/>`
      if(o.arrow){const ay=top+h*.42,x2=cx+dir*62*o.arrow
        s+=`<path d="M${cx} ${ay}H${x2}m${-dir*9} -7l${dir*9} 7l${-dir*9} 7" fill="none" stroke="${ACT}" stroke-width="3.5" stroke-linecap="round"/><text x="${cx+dir*6}" y="${ay-12}" text-anchor="${dir>0?'start':'end'}" style="fill:${ACT};font-weight:700">downhill</text>`}
    }
    s+=`<circle cx="${cx}" cy="${cy}" r="9" fill="${inside?ACT:RED}" stroke="#fff" stroke-width="2"/>`
    if(!inside)s+=`<text x="167" y="${VY(75)}" text-anchor="middle" style="fill:${RED};font-weight:700">ball is off the chart</text>`
    return s
  }

  const RATE=.01
  const PATH=[START];for(let i=0;i<9;i++)PATH.push(step(PATH[i],RATE))

  function scene(n,k){
    const svg=(h,label,s)=>`<svg viewBox="0 0 320 ${h}" role="img" aria-label="${label}">${s}</svg>`
    // Every step is 440 tall, so the controls under the stage do not jump.
    if(n===0)return svg(440,'A flat line at the base that predicts too low, with a red gap under each fare',fares(START,410,{gaps:k})+`<text class="ln-soft" x="167" y="434" text-anchor="middle">gap = prediction minus real fare</text>`)
    if(n===1){
      const sq=FARES.map(([x,y])=>(x*START+BASE-y)**2),shown=Math.min(8,Math.floor(part(k,.55,.85)*8+1e-9))
      const terms=(from,y)=>`<text x="160" y="${y}" text-anchor="middle">${sq.slice(from,from+4).map((v,i)=>`<tspan opacity="${from+i<shown?1:0}">${from+i?' + ':''}${v.toFixed(0)}</tspan>`).join('')}</text>`
      return svg(440,`Each gap squared and averaged gives the loss, ${loss(START).toFixed(1)}`,fares(START,300,{squares:k})+`<text class="ln-soft" x="160" y="332" text-anchor="middle">squared gaps (rounded)</text>${terms(0,362)}${terms(4,386)}<g opacity="${part(k,.85,1)}"><text class="ln-big" x="160" y="430" text-anchor="middle">average: loss = ${loss(START).toFixed(1)}</text></g>`)
    }
    if(n===2)return svg(440,'Loss plotted against weight makes a valley. At weight 0 the slope points downhill to the right',valley(START,0,430,{draw:part(k,0,.45),slope:part(k,.5,.75),arrow:part(k,.75,1)}))
    const t=k*(PATH.length-1),i=Math.min(PATH.length-2,Math.floor(t)),w=lerp(PATH[i],PATH[i+1],part(t-i,0,.7)),taken=k>=1?PATH.length-1:i+(t-i>=.7?1:0)
    return svg(440,'The ball steps down the valley while the line settles onto the points',fares(w,190)+valley(w,204,226,{trail:PATH.slice(0,i+1),slope:1})+
      `<text class="ln-big" x="300" y="218" text-anchor="end" style="font-size:18px">step ${taken}, loss ${show(loss(w))}</text>`)
  }

  function watch(root){
    root.innerHTML=CSS+`<div class="ln-box"><p class="ln-label">Made-up fares</p><div class="ln-art"></div></div>`
    const art=root.querySelector('.ln-art')
    let n=0,cancel=()=>{}
    const render=k=>{art.innerHTML=scene(n,k)}
    const stop=()=>{cancel();cancel=()=>{}}
    const calmed=()=>{if(Core.calm()){stop();render(1)}}
    addEventListener('motionchange',calmed)
    return{
      // Core.tween eases out; the descent already slows by itself, so step 4 gets longer.
      show(s,animate){stop();n=s;if(animate)cancel=Core.tween([1800,2400,2200,2500][s],render);else render(1)},
      destroy(){stop();removeEventListener('motionchange',calmed)}
    }
  }

  function tryIt(root){
    // Slider 0..100 is a log scale from 0.0005 to 0.1.
    const rate=v=>.0005*Math.pow(200,v/100)
    root.innerHTML=CSS+`<div class="ln-box"><p class="ln-label">Made-up fares. The base stays at ${BASE}, so only the weight learns.</p>
<svg class="ln-plot" viewBox="0 0 320 440" role="img" aria-label="The line on the fares, above the loss valley"></svg>
<div class="ln-read"><div>Steps<b class="ln-n"></b></div><div>Weight<b class="ln-w"></b></div><div>Loss<b class="ln-l"></b></div></div>
<label>Learning rate <output></output><input type="range" min="0" max="100" step="1" value="57"></label><div class="ln-ends"><span>Crawls</span><span>Blows up</span></div>
<div class="ln-row"><button type="button" class="ln-go ln-one">Step</button><button type="button" class="ln-go ln-many">Run 20</button><button type="button" class="ln-reset">Reset</button></div>
<p class="ln-say" aria-live="polite"></p></div>`
    const q=s=>root.querySelector(s),slider=q('input'),say=q('.ln-say')
    let w=START,n=0,trail=[],queue=0,cancel=()=>{}
    const lr=()=>rate(+slider.value)
    const blown=()=>Math.abs(w)>1e6
    function paint(at=w){
      q('.ln-plot').innerHTML=fares(at,190)+valley(at,204,226,{trail:trail.slice(-40),slope:1})
      q('.ln-n').textContent=n;q('.ln-w').textContent=show(w);q('.ln-l').textContent=show(loss(w))
      q('output').textContent=lr().toPrecision(2)
    }
    const tell=(t,bad)=>{say.textContent=t;say.className='ln-say'+(bad?' ln-bad':'')}
    function advance(){
      if(blown())return
      trail.push(w);w=step(w,lr());n++
    }
    function judge(){
      if(!n)return
      const prev=trail[trail.length-1],b=bottom()
      if(loss(w)>loss(prev)+1e-9)return tell(`Diverging. Each step overshoots and lands higher up the other side. ${blown()?'The numbers are now huge. Press Reset and':'Stop and'} lower the learning rate.`,true)
      if(Math.abs(gradient(w).w)<.5)return tell(`The slope is nearly flat. Weight ${w.toFixed(3)} is at the bottom of the valley, loss ${loss(w).toFixed(3)}. It is not 0 because the fares do not sit on one line.`)
      if((w-b)*(prev-b)<0)return tell('Overshooting. The ball jumps across the valley each step, but still lands lower each time.')
      tell(Math.abs(prev-b)>0&&(w-b)/(prev-b)>.85?'Crawling. Every step goes downhill, but only a little. Try a larger learning rate.':'Going downhill. The slope gets flatter, so the steps get smaller by themselves.')
    }
    // Finish a run that is still animating before starting anything else.
    function flush(){cancel();while(queue){advance();queue--}}
    q('.ln-one').onclick=()=>{
      flush()
      if(blown())return judge()
      const from=w;advance()
      const to=w;cancel=Core.tween(350,k=>paint(k<1?lerp(from,to,k):to),judge)
    }
    q('.ln-many').onclick=()=>{
      flush()
      if(blown())return judge()
      let done=0;queue=20;tell('Running.')
      cancel=Core.tween(2400,k=>{const want=Math.floor(k*20+1e-9);while(done<want){advance();done++;queue--}paint()},judge)
    }
    const reset=()=>{cancel();queue=0;w=START;n=0;trail=[];tell('Press Step and watch the ball and the line move together.');paint()}
    q('.ln-reset').onclick=reset
    slider.oninput=()=>{flush();paint()}
    reset()
  }

  ;(window.SCENES=window.SCENES||{}).learning={steps:4,watch,try:tryIt}
})()
