// Neural networks: a ring of points, one hidden layer, real full-batch gradient descent with momentum.
(()=>{
  const SEED=3,EPOCHS=600,RATE=.3
  const rng=seed=>()=>{seed=seed+0x6D2B79F5|0;let t=Math.imul(seed^seed>>>15,1|seed);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}
  // 60 points in the middle (class 1) and 60 in a ring around them (class 0), inside -1..1.
  const makeRing=(seed=SEED,n=60)=>{
    const r=rng(seed),out=[]
    for(const [y,lo,hi] of[[1,0,.38],[0,.62,.92]])for(let i=0;i<n;i++){
      const a=(i+r())/n*2*Math.PI,d=Math.sqrt(lo*lo+r()*(hi*hi-lo*lo))
      out.push([d*Math.cos(a),d*Math.sin(a),y])
    }
    return out
  }
  // One hidden layer of h neurons; h=[wx,wy,base], out=[weight per neuron..., base].
  const makeNet=(h,bend,seed=SEED)=>{
    const r=rng(seed*7919+h),u=()=>r()*2-1
    const net={bend,hidden:Array.from({length:h},()=>[u()*2,u()*2,u()]),out:Array.from({length:h+1},u)}
    net.vel={hidden:net.hidden.map(()=>[0,0,0]),out:net.out.map(()=>0)}
    return net
  }
  const forward=(net,x,y)=>{
    const a=net.hidden.map(([p,q,c])=>{const z=p*x+q*y+c;return net.bend?Math.tanh(z):z})
    const z=a.reduce((s,v,i)=>s+v*net.out[i],net.out[a.length])
    return{a,p:1/(1+Math.exp(-z))}
  }
  const train=(net,data,epochs=1,rate=RATE)=>{
    const h=net.hidden.length,n=data.length
    for(let e=0;e<epochs;e++){
      const gh=net.hidden.map(()=>[0,0,0]),go=net.out.map(()=>0)
      for(const [x,y,t] of data){
        const{a,p}=forward(net,x,y),d=(p-t)/n
        go[h]+=d
        for(let i=0;i<h;i++){
          go[i]+=d*a[i]
          const back=d*net.out[i]*(net.bend?1-a[i]*a[i]:1)
          gh[i][0]+=back*x;gh[i][1]+=back*y;gh[i][2]+=back
        }
      }
      const move=(w,v,g)=>g.forEach((gi,j)=>{v[j]=.9*v[j]-rate*gi;w[j]+=v[j]})
      move(net.out,net.vel.out,go)
      net.hidden.forEach((w,i)=>move(w,net.vel.hidden[i],gh[i]))
    }
    return net
  }
  const accuracy=(net,data)=>data.filter(([x,y,t])=>(forward(net,x,y).p>.5)===!!t).length/data.length
  window.Chapter1=Object.assign(window.Chapter1||{},{SEED,EPOCHS,RATE,makeRing,makeNet,forward,train,accuracy})

  const part=(k,a,b)=>Math.max(0,Math.min(1,(k-a)/(b-a)))
  const C='var(--c,#7aa7ff)',ACT='var(--act,#ffc46b)',SOFT='var(--soft,#b9c1e0)'
  const IN='#ffc46b',OUT='#7aa7ff',LINES=['#a58bff','#4fd8e0','#7ddc74','#ff9ecb','#ff6f7d','#5fa8ff','#ffb454','#46d6b0']

  const CSS=`<style>
.nn-box{color:var(--text,#e9ecfa);max-width:420px;margin:auto}
.nn-box svg{display:block;width:100%;height:auto;overflow:visible}
.nn-box text{fill:var(--text,#e9ecfa);font-size:16px;font-family:var(--font,system-ui)}
.nn-box text.nn-soft{fill:${SOFT}}
.nn-box canvas{display:block;width:100%;max-width:380px;aspect-ratio:1;margin:8px auto 0;border:1px solid var(--line,#262d4d);border-radius:14px;background:#0d1125}
.nn-label{font-size:16px;color:${SOFT};margin:0;line-height:1.4}
.nn-read{margin:10px 0 0;font-size:18px;text-align:center;min-height:1.5em;line-height:1.5}
.nn-key{display:flex;justify-content:center;flex-wrap:wrap;gap:4px 18px;margin-top:8px;font-size:15px;color:${SOFT}}
.nn-key i{display:inline-block;width:11px;height:11px;margin-right:7px;border-radius:50%;background:${IN}}
.nn-key span+span i{border-radius:2px;background:${OUT}}
.nn-row{display:flex;flex-wrap:wrap;align-items:center;gap:8px;margin-top:10px}
.nn-row>span{flex-basis:100%;font-size:17px}
.nn-box button{min-height:48px;min-width:48px;padding:10px 16px;border-radius:10px;border:1px solid var(--line,#262d4d);background:var(--panel,#141931);color:inherit;font:inherit;font-weight:700;cursor:pointer}
.nn-box button[aria-pressed=true]{border:2px solid ${ACT};color:${ACT}}
.nn-box button.nn-go{background:${ACT};border-color:${ACT};color:var(--act-ink,#1c1405);min-width:120px}
.nn-say{margin:12px 0 0;font-size:17px;line-height:1.5;min-height:4.5em}
</style>`

  // Draw the plane: shading from the net (or one line), the points, and optionally each neuron's line.
  const G=40
  function plane(cv,o){
    const S=cv.width,g=cv.getContext('2d'),X=x=>(x+1)/2*S,Y=y=>(1-y)/2*S
    g.clearRect(0,0,S,S)
    if(o.f){
      const v=[];for(let j=0;j<=G;j++)for(let i=0;i<=G;i++)v.push(o.f(i/G*2-1,1-j/G*2)-.5)
      for(let j=0;j<G;j++)for(let i=0;i<G;i++){
        const c=[v[j*(G+1)+i],v[j*(G+1)+i+1],v[(j+1)*(G+1)+i+1],v[(j+1)*(G+1)+i]],m=(c[0]+c[1]+c[2]+c[3])/4
        g.fillStyle=m>0?`rgba(255,196,107,${.1+Math.min(.28,m*.6)})`:`rgba(122,167,255,${.07+Math.min(.2,-m*.45)})`
        g.fillRect(i*S/G,j*S/G,S/G,S/G)
      }
      // Marching squares: the edge where the answer flips.
      g.strokeStyle='#fff';g.lineWidth=S/150;g.lineCap='round';g.beginPath()
      for(let j=0;j<G;j++)for(let i=0;i<G;i++){
        const c=[v[j*(G+1)+i],v[j*(G+1)+i+1],v[(j+1)*(G+1)+i+1],v[(j+1)*(G+1)+i]],P=[[i,j],[i+1,j],[i+1,j+1],[i,j+1]],hits=[]
        for(let e=0;e<4;e++){const a=c[e],b=c[(e+1)%4];if(a>0!==b>0){const t=a/(a-b),p=P[e],q=P[(e+1)%4];hits.push([(p[0]+(q[0]-p[0])*t)*S/G,(p[1]+(q[1]-p[1])*t)*S/G])}}
        for(let h=0;h+1<hits.length;h+=2){g.moveTo(...hits[h]);g.lineTo(...hits[h+1])}
      }
      g.stroke()
    }
    ;(o.lines||[]).forEach(([p,q,c],i)=>{
      const k=o.shown?part(o.shown*o.lines.length-i,0,1):1,n=p*p+q*q
      if(!k||n<1e-9)return
      const x=-p*c/n,y=-q*c/n,m=Math.sqrt(n),dx=-q/m*3*k,dy=p/m*3*k
      g.strokeStyle=LINES[i%8];g.lineWidth=S/120;g.beginPath();g.moveTo(X(x-dx),Y(y-dy));g.lineTo(X(x+dx),Y(y+dy));g.stroke()
    })
    ;(o.points||[]).forEach(([x,y,t])=>{
      const r=S/80
      g.fillStyle=t?IN:OUT;g.strokeStyle='#0a0d1c';g.lineWidth=S/400;g.beginPath()
      t?g.arc(X(x),Y(y),r,0,7):g.rect(X(x)-r,Y(y)-r,2*r,2*r)
      g.fill();g.stroke()
    })
    if(o.probe){const[x,y]=o.probe;g.beginPath();g.arc(X(x),Y(y),S/26,0,7);g.strokeStyle='#0a0d1c';g.lineWidth=S/36;g.stroke();g.strokeStyle='#fff';g.lineWidth=S/64;g.stroke()}
  }

  // Diagram of inputs, hidden neurons and output. Coloured rings match the lines on the plane.
  function diagram(h,k){
    const H=142,mid=H/2,ys=Array.from({length:h},(_,i)=>h>1?18+i*(H-36)/(h-1):mid)
    const ins=[['x',mid-34],['y',mid+34]]
    let s=''
    ins.forEach(([,y])=>ys.forEach(t=>s+=`<line x1="46" y1="${y}" x2="160" y2="${t}" stroke="#46507a" stroke-width="1.4"/>`))
    ys.forEach(t=>s+=`<line x1="160" y1="${t}" x2="270" y2="${mid}" stroke="#46507a" stroke-width="1.4"/>`)
    // A pulse travelling left to right.
    if(k>0&&k<1){const t=k*2
      ins.forEach(([,y])=>ys.forEach(v=>{if(t<1)s+=`<circle cx="${46+114*t}" cy="${y+(v-y)*t}" r="4" fill="#fff"/>`}))
      if(t>=1)ys.forEach(v=>s+=`<circle cx="${160+110*(t-1)}" cy="${v+(mid-v)*(t-1)}" r="4" fill="#fff"/>`)}
    ins.forEach(([n,y])=>s+=`<circle cx="32" cy="${y}" r="15" fill="#141931" stroke="#b9c1e0" stroke-width="1.4"/><text x="32" y="${y+5}" text-anchor="middle">${n}</text>`)
    ys.forEach((t,i)=>s+=`<circle cx="160" cy="${t}" r="14" fill="#141931" stroke="${LINES[i%8]}" stroke-width="3"/>`)
    s+=`<circle cx="284" cy="${mid}" r="17" fill="#262d4d" stroke="${ACT}" stroke-width="2"/><text x="284" y="${mid+36}" text-anchor="middle">inside?</text>`
    return`<svg viewBox="0 0 320 ${H}" role="img" aria-label="Two inputs feed ${h} hidden neurons, which feed one answer">${s}</svg>`
  }

  // One neuron: two weights, a sum, a yes or no.
  function neuron(x,y,k){
    const sum=1.2*x+.8*y-.2,yes=sum>0
    return`<svg viewBox="0 -11 320 142" role="img" aria-label="One neuron multiplies each input by a weight, adds them and says yes if the total is above zero">
<path d="M70 30L160 60M70 90L160 60M190 60H236" stroke="#8a93bd" stroke-width="2" fill="none"/>
<text x="4" y="35">x ${x.toFixed(1)}</text><text x="4" y="95">y ${y.toFixed(1)}</text>
<text class="nn-soft" x="96" y="28">× 1.2</text><text class="nn-soft" x="96" y="104">× 0.8</text>
<circle cx="175" cy="60" r="24" fill="#141931" stroke="${LINES[0]}" stroke-width="3"/><text x="175" y="65" text-anchor="middle">${sum>=0?'+':''}${sum.toFixed(1)}</text>
<text class="nn-soft" x="190" y="20" text-anchor="middle">sum, then −0.2</text>
<rect x="236" y="40" width="80" height="40" rx="10" fill="${yes?'#4a3a1c':'#1b2a4d'}" stroke="${yes?IN:OUT}" stroke-width="1.4"/><text x="276" y="66" text-anchor="middle">${yes?'yes':'no'}</text></svg>`
  }

  function watch(root){
    const data=makeRing(),net=makeNet(4,true),snaps=[]
    // Train once up front and replay, so any step can be shown at any time.
    const copy=()=>({bend:true,hidden:net.hidden.map(w=>w.slice()),out:net.out.slice()})
    for(let e=0;e<=EPOCHS;e+=5){snaps.push(copy());if(e<EPOCHS)train(net,data,5)}
    const done=snaps[snaps.length-1]
    root.innerHTML=CSS+`<div class="nn-box"><p class="nn-label"></p><div class="nn-art"></div><canvas width="640" height="640" role="img"></canvas><div class="nn-key"><span><i></i>inside points</span><span><i></i>ring points</span></div><p class="nn-read"></p></div>`
    const q=s=>root.querySelector(s),cv=q('canvas'),art=q('.nn-art'),read=q('.nn-read'),label=q('.nn-label')
    let step=0,cancel=()=>{}
    function render(k){
      label.textContent=step?'Made-up points. The training in this page is real.':'Made-up points. The weights here were chosen by hand.'
      if(step===0){
        const a=k*2*Math.PI,x=k<1?.7*Math.sin(a*1.5):.6,y=k<1?.7*Math.sin(a):.5
        art.innerHTML=neuron(x,y,k)
        plane(cv,{f:(u,v)=>1/(1+Math.exp(-6*(1.2*u+.8*v-.2))),probe:[x,y],points:data})
        read.textContent=''
        cv.setAttribute('aria-label','Ring points around inside points, split by one straight line')
      }else if(step===1){
        // One line sweeps through every angle; the count is real.
        const a=2.4+k*2*Math.PI,d=.38,f=(u,v)=>1/(1+Math.exp(-12*(u*Math.cos(a)+v*Math.sin(a)+d)))
        const acc=Math.round(data.filter(([x,y,t])=>(f(x,y)>.5)===!!t).length/data.length*100)
        art.innerHTML=diagram(1,0)
        plane(cv,{f,points:data})
        read.textContent=`This line: ${acc}% right.`
        cv.setAttribute('aria-label',`Ring points around inside points, split by one straight line, ${acc}% right`)
      }else if(step===2){
        art.innerHTML=diagram(4,part(k,0,.9))
        plane(cv,{lines:done.hidden,shown:part(k,.1,1),points:data})
        read.textContent=''
        cv.setAttribute('aria-label','Four straight lines around the inside points')
      }else{
        const i=Math.round(k*k*(snaps.length-1)),m=snaps[i],acc=Math.round(accuracy(m,data)*100)
        art.innerHTML=diagram(4,k<1?(k*5)%1:1)
        plane(cv,{f:(u,v)=>forward(m,u,v).p,points:data})
        read.textContent=`Round ${i*5} of ${EPOCHS}: ${acc}% right.`
        cv.setAttribute('aria-label',`The boundary after ${i*5} rounds of training, ${acc}% right`)
      }
    }
    const stop=()=>{cancel();cancel=()=>{}}
    const calmed=()=>{if(Core.calm()){stop();render(1)}}
    addEventListener('motionchange',calmed)
    return{
      show(s,animate){stop();step=s;if(animate)cancel=Core.tween([2400,2400,1900,2500][s],render);else render(1)},
      destroy(){stop();removeEventListener('motionchange',calmed)}
    }
  }

  function tryIt(root){
    const data=makeRing()
    root.innerHTML=CSS+`<div class="nn-box"><p class="nn-label">Made-up points. The training in this page is real.</p>
<div class="nn-row nn-size" role="group" aria-label="Hidden neurons"><span>Hidden neurons</span>${[1,2,4,8].map(h=>`<button type="button" data-h="${h}">${h}</button>`).join('')}</div>
<div class="nn-row"><button type="button" class="nn-bend" aria-pressed="true">Bend: on</button><button type="button" class="nn-go">Train</button></div>
<canvas width="640" height="640" role="img"></canvas><div class="nn-key"><span><i></i>inside points</span><span><i></i>ring points</span></div>
<p class="nn-read"></p><p class="nn-say" aria-live="polite"></p></div>`
    const q=s=>root.querySelector(s),cv=q('canvas'),go=q('.nn-go'),bendB=q('.nn-bend')
    let h=8,bend=true,net,round=0,cancel=()=>{},running=false
    function paint(){
      const acc=Math.round(accuracy(net,data)*100)
      plane(cv,{f:(u,v)=>forward(net,u,v).p,points:data})
      q('.nn-read').textContent=`Training round ${round} of ${EPOCHS}: ${acc}% right.`
      cv.setAttribute('aria-label',`Boundary with ${h} hidden neurons, bend ${bend?'on':'off'}, ${acc}% right`)
    }
    const idle=()=>{cancel();cancel=()=>{};running=false;go.textContent='Train'}
    function reset(){
      idle();net=makeNet(h,bend);round=0
      root.querySelectorAll('.nn-size button').forEach(b=>b.setAttribute('aria-pressed',+b.dataset.h===h))
      bendB.setAttribute('aria-pressed',bend);bendB.textContent=`Bend: ${bend?'on':'off'}`
      q('.nn-say').textContent='Untrained: the numbers are random. Press Train.'
      paint()
    }
    function verdict(){
      const acc=Math.round(accuracy(net,data)*100)
      const why=!bend?'Without the bend, the layers add up to one straight line, however many neurons there are. Training finds no useful place for it, because the ring looks the same from every side.'
        :h===1?'One neuron still means one straight boundary.'
        :acc>=95?'The straight lines, bent and added together, close into a curve around the middle.'
        :`${h} bent lines are not enough to close all the way round here.`
      q('.nn-say').textContent=`Finished at ${acc}% right. ${why}`
    }
    go.onclick=()=>{
      if(running){idle();q('.nn-say').textContent=`Cancelled at round ${round}.`;return}
      net=makeNet(h,bend);round=0;running=true;go.textContent='Cancel';q('.nn-say').textContent='Training.'
      cancel=Core.tween(3200,k=>{
        // Undo the tween's easing, then square it: the early rounds are where the shape changes.
        const t=k>=1?1:1-Math.cbrt(1-k),want=Math.round(t*t*EPOCHS)
        if(want>round){train(net,data,want-round);round=want;paint()}
      },()=>{running=false;go.textContent='Train';verdict()})
    }
    root.querySelectorAll('.nn-size button').forEach(b=>b.onclick=()=>{h=+b.dataset.h;reset()})
    bendB.onclick=()=>{bend=!bend;reset()}
    reset()
  }

  ;(window.SCENES=window.SCENES||{}).networks={steps:4,watch,try:tryIt}
})()
