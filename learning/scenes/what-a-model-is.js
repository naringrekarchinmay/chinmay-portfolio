// What a model is: a taxi fare predicted from distance by two numbers. Fares are made up; the maths is real.
(()=>{
  const FARES=[[1,5.2],[2,7.1],[3,8.8],[4,11.3],[5,12.9],[6,15.2],[7,16.8],[8,19.1]]
  const predict=(km,w,b)=>km*w+b
  const avgMiss=(w,b,data=FARES)=>data.reduce((s,[x,y])=>s+Math.abs(predict(x,w,b)-y),0)/data.length
  // Least squares: the line with the smallest average squared gap.
  const bestLine=(data=FARES)=>{
    const n=data.length,mx=data.reduce((s,p)=>s+p[0],0)/n,my=data.reduce((s,p)=>s+p[1],0)/n
    const w=data.reduce((s,[x,y])=>s+(x-mx)*(y-my),0)/data.reduce((s,[x])=>s+(x-mx)**2,0)
    return{w,b:my-w*mx}
  }
  window.Chapter1=Object.assign(window.Chapter1||{},{fares:FARES,predict,avgMiss,bestLine})

  // The best base is exactly 3.125. Round it down, as the lesson's Python does (3.12).
  const two=v=>(v-1e-9).toFixed(2)
  const lerp=(a,b,k)=>a+(b-a)*k
  const part=(k,a,b)=>Math.max(0,Math.min(1,(k-a)/(b-a)))
  const C='var(--c,#7aa7ff)',ACT='var(--act,#ffc46b)',SOFT='var(--soft,#b9c1e0)'

  const CSS=`<style>
.wm-box{color:var(--text,#e9ecfa);max-width:480px;margin:auto}
.wm-box svg{display:block;width:100%;height:auto;margin:auto;overflow:visible}
.wm-label{font-size:16px;color:${SOFT};margin:0 0 8px;line-height:1.4}
.wm-box text{fill:var(--text,#e9ecfa);font-size:16px;font-family:var(--font,system-ui)}
.wm-box text.wm-soft{fill:${SOFT}}
.wm-box text.wm-big{font-size:24px;font-weight:700}
.wm-glass polygon{fill:${C};stroke:${C};stroke-width:1.4;fill-opacity:.12}.wm-glass .t{fill-opacity:.24}
.wm-read{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:8px;margin:10px 0 0;text-align:center}
.wm-read div{border:1px solid var(--line,#262d4d);border-radius:12px;background:var(--panel,#141931);padding:8px 4px;line-height:1.35;font-size:15px;color:${SOFT}}
.wm-read b{display:block;font-size:24px;color:var(--text,#e9ecfa);font-variant-numeric:tabular-nums}
.wm-sliders{margin-top:12px}
.wm-sliders label{display:block;font-size:17px}.wm-sliders output{font-weight:700;color:${ACT}}
.wm-sliders input{display:block;width:100%;height:44px;margin:0;accent-color:${ACT}}
.wm-box button{min-height:48px;margin-top:8px;padding:10px 20px;border-radius:10px;border:0;background:${ACT};color:var(--act-ink,#1c1405);font:inherit;font-weight:700;cursor:pointer}
.wm-say{margin:12px 0 0;font-size:17px;line-height:1.5;min-height:3em}
</style>`

  // Plot of the fares and one line. Returns SVG markup for a 320 x 270 area.
  const PX=x=>38+x*31.5,PY=y=>232-y*9.6
  function plot(w,b,gaps=1){
    let s=''
    for(let y=0;y<=20;y+=5)s+=`<line x1="38" x2="300" y1="${PY(y)}" y2="${PY(y)}" stroke="#262d4d"/><text class="wm-soft" x="30" y="${PY(y)+5}" text-anchor="end">${y}</text>`
    for(let x=1;x<=8;x++)s+=`<text class="wm-soft" x="${PX(x)}" y="252" text-anchor="middle">${x}</text>`
    s+=`<text class="wm-soft" x="6" y="22">fare</text><text class="wm-soft" x="169" y="270" text-anchor="middle">distance in km</text>`
    const cl=y=>Math.max(-1,Math.min(23,y))
    FARES.forEach(([x,y])=>{const p=predict(x,w,b)
      if(gaps)s+=`<line x1="${PX(x)}" x2="${PX(x)}" y1="${PY(y)}" y2="${PY(lerp(y,cl(p),gaps))}" stroke="#ff6f7d" stroke-width="3"/>`})
    // The line is clipped to the plot, so steep settings leave through the top instead of bending.
    let a=0,z=8.4
    if(w>0){a=Math.max(a,(-.5-b)/w);z=Math.min(z,(23-b)/w)}
    if(z>a)s+=`<line x1="${PX(a)}" y1="${PY(predict(a,w,b))}" x2="${PX(z)}" y2="${PY(predict(z,w,b))}" stroke="${C}" stroke-width="3.5" stroke-linecap="round"/>`
    FARES.forEach(([x,y])=>s+=`<circle cx="${PX(x)}" cy="${PY(y)}" r="6" fill="${ACT}" stroke="#0a0d1c" stroke-width="1.5"/>`)
    return s
  }

  // A dial: needle swings from -135 to 135 degrees as v goes from 0 to max.
  function dial(x,y,r,v,max,name,hot){
    const a=(-135+270*Math.max(0,Math.min(1,v/max)))*Math.PI/180
    return`<circle cx="${x}" cy="${y}" r="${r}" fill="#141931" stroke="${hot?ACT:C}" stroke-width="${hot?3.5:1.4}"/><line x1="${x}" y1="${y}" x2="${x+Math.sin(a)*(r-5)}" y2="${y-Math.cos(a)*(r-5)}" stroke="${ACT}" stroke-width="3.5" stroke-linecap="round"/><circle cx="${x}" cy="${y}" r="3.5" fill="${ACT}"/>${name?`<text x="${x}" y="${y+r+18}" text-anchor="middle">${name}</text>`:''}`
  }
  const chip=(x,y,label,o=1)=>`<g opacity="${o}"><rect x="${x-58}" y="${y-19}" width="116" height="38" rx="10" fill="#262d4d" stroke="${ACT}" stroke-width="1.4"/><text class="wm-big" style="font-size:20px" x="${x}" y="${y+7}" text-anchor="middle">${label}</text></g>`

  // Steps 1 and 2: the machine.
  function machine(step,k){
    const inY=step?26:lerp(26,100,part(k,.1,.45))
    const outY=step?282:lerp(180,282,part(k,.6,.95))
    const t1=step?part(k,.1,.4):0,t2=step?part(k,.5,.8):0
    const hotW=step===1&&k>.05&&k<.5,hotB=step===1&&k>=.5&&k<.95
    let s=`<path d="M160 46V70M160 236V262" stroke="#8a93bd" stroke-width="2" stroke-dasharray="4 4"/>`
    s+=chip(160,outY,'fare 12',step?1:part(k,.6,.7))
    s+=`<g class="wm-glass">${Core.slab(30,108,130,36,110)}</g>`
    if(!step)s+=dial(92,176,28,1.2,4,'weight')+dial(228,176,28,6,10,'base')
    else s+=dial(70,162,20,1.2,4,'weight',hotW)+dial(250,162,20,6,10,'base',hotB)+
      `<g opacity="${t1}"><text class="wm-big" x="160" y="${lerp(112,116,t1)}" text-anchor="middle">5 × <tspan fill="${ACT}" style="fill:${ACT}">1.2</tspan> = 6</text></g><g opacity="${t2}"><text class="wm-big" x="160" y="${lerp(226,220,t2)}" text-anchor="middle">6 + <tspan style="fill:${ACT}">6</tspan> = 12</text></g>`
    s+=step?chip(160,26,'5 km'):chip(160,inY,'5 km',1-part(k,.4,.5))
    if(!step&&k>=.4)s+=chip(160,26,'5 km',part(k,.6,.9))
    return`<svg viewBox="0 -32 320 370" role="img" aria-label="${step?'Inside the machine: 5 times 1.2 is 6, plus 6 is 12':'A machine with two dials, weight and base. 5 km goes in and a fare of 12 comes out'}">${s}</svg>`
  }

  // Step 3: the dials turn and the line follows.
  function turning(k){
    const best=bestLine(),m=part(k,.1,.95),w=lerp(1.2,best.w,m),b=lerp(6,best.b,m)
    return`<svg viewBox="0 0 320 370" role="img" aria-label="Turning the dials moves the line towards the points">${plot(w,b)}${dial(70,318,24,w,4)}${dial(196,318,24,b,10)}<text x="102" y="313">weight</text><text class="wm-big" x="102" y="339">${two(w)}</text><text x="228" y="313">base</text><text class="wm-big" x="228" y="339">${two(b)}</text></svg>`
  }

  // Step 4: two dials become a wall of them.
  const DOTS=[]
  for(let r=0;r<22;r++)for(let c=0;c<32;c++){const x=10+c*9.7,y=14+r*9.7;DOTS.push([x,y,Math.hypot(x-160,y-115)])}
  DOTS.sort((a,b)=>a[2]-b[2])
  function scale(k){
    const g=part(k,.15,.9),shrink=part(k,0,.25)
    let s=''
    for(let i=0,n=Math.floor(DOTS.length*g);i<n;i++)s+=`<circle cx="${DOTS[i][0]}" cy="${DOTS[i][1]}" r="3.2" fill="${i%9?C:ACT}" opacity="${i%3?.55:.9}"/>`
    if(shrink<1)s+=`<g opacity="${1-shrink}">${dial(110,115,lerp(38,5,shrink),1.2,4)}${dial(210,115,lerp(38,5,shrink),6,10)}</g>`
    // Count up on a log scale from 2 to 9 billion.
    const n=k>=.9?'about 9 billion':Math.round(2*Math.pow(4.5e9,g)).toLocaleString('en-US')
    s+=`<text class="wm-big" x="160" y="256" text-anchor="middle">${g?n:'2 numbers'}</text><text class="wm-soft" x="160" y="280" text-anchor="middle">${k>=.9?'numbers in Qwen3.5 9B':'numbers'}</text>`
    if(k>=.9)s+=`<text class="wm-soft" x="160" y="306" text-anchor="middle">Reading one a second: about 285 years</text>`
    return`<svg viewBox="0 -27 320 370" role="img" aria-label="Two numbers here, about 9 billion in Qwen3.5 9B">${s}</svg>`
  }

  function watch(root){
    root.innerHTML=CSS+`<div class="wm-box"><p class="wm-label">Made-up fares</p><div class="wm-art"></div></div>`
    const art=root.querySelector('.wm-art')
    let step=0,cancel=()=>{}
    const render=k=>{art.innerHTML=step<2?machine(step,k):step===2?turning(k):scale(k)}
    const stop=()=>{cancel();cancel=()=>{}}
    const calmed=()=>{if(Core.calm()){stop();render(1)}}
    addEventListener('motionchange',calmed)
    return{
      show(s,animate){stop();step=s;if(animate)cancel=Core.tween([2300,2100,2300,2400][s],render);else render(1)},
      destroy(){stop();removeEventListener('motionchange',calmed)}
    }
  }

  function tryIt(root){
    root.innerHTML=CSS+`<div class="wm-box"><p class="wm-label">Made-up fares. Dots are fares, red lines are the gaps to your line.</p>
<svg class="wm-plot" viewBox="0 0 320 276" role="img" aria-label="Fares and your line"></svg>
<div class="wm-read" aria-live="polite"><div>Your line at 5 km<b class="wm-five"></b></div><div>Average miss<b class="wm-miss"></b></div><div>Numbers<b>2</b></div></div>
<div class="wm-sliders"><label>Weight (fare per km) <output class="wm-ow"></output><input class="wm-w" type="range" min="0" max="4" step="0.01"></label><label>Base (fare at 0 km) <output class="wm-ob"></output><input class="wm-b" type="range" min="0" max="10" step="0.01"></label></div>
<button type="button" class="wm-best">Show the best line</button><p class="wm-say" aria-live="polite"></p></div>`
    const q=s=>root.querySelector(s),iw=q('.wm-w'),ib=q('.wm-b'),best=bestLine()
    let w=1.2,b=6,cancel=()=>{}
    function paint(){
      q('.wm-plot').innerHTML=plot(w,b)
      iw.value=two(w);ib.value=two(b)
      q('.wm-ow').textContent=two(w);q('.wm-ob').textContent=two(b)
      q('.wm-five').textContent=predict(5,w,b).toFixed(1)
      q('.wm-miss').textContent=avgMiss(w,b).toFixed(2)
    }
    iw.oninput=ib.oninput=()=>{cancel();w=+iw.value;b=+ib.value;q('.wm-say').textContent='';paint()}
    q('.wm-best').onclick=()=>{
      cancel();const w0=w,b0=b
      q('.wm-say').textContent=''
      cancel=Core.tween(1100,k=>{w=lerp(w0,best.w,k);b=lerp(b0,best.b,k);paint()},()=>{
        q('.wm-say').textContent=`Best line: weight ${two(best.w)}, base ${two(best.b)}, average miss ${avgMiss(best.w,best.b).toFixed(2)}. “Best” here means the smallest average squared gap, which the next lesson explains.`})
    }
    paint()
  }

  ;(window.SCENES=window.SCENES||{})['what-a-model-is']={steps:4,watch,try:tryIt}
})()
