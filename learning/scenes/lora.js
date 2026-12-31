// LoRA: freeze the big grid W and learn a change B × A. Part B really trains the two thin grids, on a made-up 12 × 12 target.
(()=>{
  const N=12,STEPS=600
  const mul=(B,A)=>B.map(row=>A[0].map((_,j)=>row.reduce((s,b,k)=>s+b*A[k][j],0)))
  const counts=(n,r)=>({full:n*n,lora:2*n*r,share:2*r/n})
  const gauss=R=>Math.sqrt(-2*Math.log(R()||1e-9))*Math.cos(2*Math.PI*R())
  const grid=(rows,cols,f)=>Array.from({length:rows},(_,i)=>Array.from({length:cols},(_,j)=>f(i,j)))
  // Three clearly unequal directions, made at right angles to each other, plus a little noise.
  function target(seed=7){
    const R=Kit.rng(seed),basis=()=>{const out=[];while(out.length<3){let v=Array.from({length:N},()=>gauss(R))
      for(const q of out){const d=v.reduce((s,x,i)=>s+x*q[i],0);v=v.map((x,i)=>x-d*q[i])}
      const l=Math.hypot(...v);out.push(v.map(x=>x/l))}return out}
    const U=basis(),V=basis(),S=[4,2.8,2]
    return grid(N,N,(i,j)=>S.reduce((s,w,k)=>s+w*U[k][i]*V[k][j],0)+.025*gauss(R))
  }
  const norm=M=>Math.sqrt(M.flat().reduce((s,x)=>s+x*x,0))
  // Share of the target still missing: size of (target − B×A) over size of the target.
  const missed=(T,D)=>norm(T.map((r,i)=>r.map((x,j)=>x-D[i][j])))/norm(T)
  // Gradient descent on the squared error. B starts at zero, so the first change is nothing, as in LoRA.
  function train(T,rank,steps=STEPS,lr=.02,seed=3){
    const R=Kit.rng(seed),B=grid(N,rank,()=>0),A=grid(rank,N,()=>.3*gauss(R)),errs=[1],snaps=[]
    for(let s=1;s<=steps;s++){
      const D=mul(B,A),E=D.map((r,i)=>r.map((x,j)=>x-T[i][j]))
      const gB=grid(N,rank,(i,k)=>E[i].reduce((a,e,j)=>a+e*A[k][j],0)),gA=grid(rank,N,(k,j)=>E.reduce((a,e,i)=>a+B[i][k]*e[j],0))
      for(let i=0;i<N;i++)for(let k=0;k<rank;k++)B[i][k]-=lr*gB[i][k]
      for(let k=0;k<rank;k++)for(let j=0;j<N;j++)A[k][j]-=lr*gA[k][j]
      errs.push(missed(T,mul(B,A)));if(s%(steps/30|0||1)===0)snaps.push(mul(B,A))
    }
    return{B,A,D:mul(B,A),errs,snaps,err:errs[steps]}
  }

  const num=v=>v.toLocaleString('en-US'),pct=v=>+(v*100).toPrecision(2)+'%'
  let styled=false
  function style(){if(styled)return;styled=true
    document.head.insertAdjacentHTML('beforeend',`<style>.lr-svg{display:block;width:100%;height:auto}.lr-svg text{fill:var(--text);font-size:16px}.lr-svg .lr-soft{fill:var(--soft);font-size:15px}.lr-svg .lr-b{font-weight:700}
.lr-heat{display:grid;grid-template-columns:repeat(12,1fr);gap:2px;max-width:264px;margin:8px auto 0}.lr-heat i{aspect-ratio:1;border-radius:2px}.lr-pair{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,210px),1fr));gap:16px;text-align:center}</style>`)}

  // Watch: grids drawn to show the idea, not to scale.
  function watch(root){
    style()
    root.innerHTML='<div class="k-box"><p class="k-note">A drawing of the idea, not to scale.</p><div></div></div>'
    const box=root.querySelector('.k-box').lastElementChild
    let step=0,shown=1,cancel=()=>{}
    const cells=(x,y,rows,cols,c,color,alpha)=>grid(rows,cols,(i,j)=>`<rect x="${x+j*c}" y="${y+i*c}" width="${c-2}" height="${c-2}" rx="2" style="fill:var(--c${color});opacity:${alpha(i,j)}"/>`).flat().join('')
    const text=(x,y,t,cls='',anchor='middle')=>`<text x="${x}" y="${y}" class="${cls}" text-anchor="${anchor}">${t}</text>`
    function draw(k){
      shown=k
      const W=Math.max(280,box.offsetWidth||640),narrow=W<520,H=narrow?330:310,R=Kit.rng(11),base=grid(8,8,()=>.2+.5*R()),next=grid(8,8,()=>.2+.7*R())
      let s=''
      if(step<2){
        const c=narrow?24:28,x=(W-8*c)/2,y=34
        s+=text(W/2,22,step?'W, frozen':'W, the layer’s weights','lr-b')
        s+=cells(x,y,8,8,c,step?1:7,(i,j)=>step?base[i][j]:Kit.clamp(k*1.6-(i*8+j)/110)>.5?next[i][j]:base[i][j])
        if(step)s+=`<rect x="${x-8}" y="${y-8}" width="${8*c+14}" height="${8*c+14}" rx="8" fill="none" style="stroke:var(--c1);stroke-width:3;stroke-dasharray:${36*c};stroke-dashoffset:${36*c*(1-k)}"/>`
        s+=text(W/2,y+8*c+32,step?'No number in it changes':`All ${Math.min(64,Math.round(k*64))} numbers shown here change`,'lr-b')
      }else if(step===2){
        // W + B × A in one row (two rows on a phone). B is tall and thin, A is short and wide.
        const c=narrow?13:22,n=8,r=2,g=narrow?28:40,wW=n*c,wB=r*c,y=narrow?34:56
        const row=wW+g+wB+g+wW,x=narrow?(W-wW)/2:(W-row)/2
        s+=cells(x,y,n,n,c,1,(i,j)=>base[i][j])+text(x+wW/2,y-12,'W, frozen','lr-b')
        const bx=narrow?(W-(wB+g+wW))/2:x+wW+g,by=narrow?y+wW+62:y,ax=bx+wB+g,ay=by+(wW-wB)/2
        const show=(q,body)=>`<g opacity="${Kit.clamp(k*3-q)}">${body}</g>`
        s+=show(0,text(narrow?W/2:x+wW+g/2,narrow?y+wW+22:y+wW/2+6,'+','lr-b')+cells(bx,by,n,r,c,3,(i,j)=>.35+.6*next[i][j])+text(bx+wB/2,by-12,'B','lr-b')+text(bx+wB/2,by+wW+22,'thin','lr-soft'))
        s+=show(1,text(bx+wB+g/2,by+wW/2+6,'×','lr-b')+cells(ax,ay,r,n,c,6,(i,j)=>.35+.6*next[j][i])+text(ax+wW/2,ay-12,'A','lr-b')+text(ax+wW/2,ay+wB+22,'short and wide','lr-soft'))
        if(!narrow)s+=show(2,text(W/2,H-18,'W never changes. Only B and A are trained.','lr-b'))
      }else{
        const d=counts(4096,8),x=8,w=W-16
        const bar=(y,label,v,color,note)=>text(x,y,label,'lr-b','start')+`<rect x="${x}" y="${y+10}" width="${Math.max(3,w*v/d.full*Kit.clamp(k*1.5))}" height="34" rx="4" style="fill:var(--c${color})"/>`+text(x,y+68,note,'lr-soft','start')
        s+=text(x,24,'A 4,096 × 4,096 layer, rank 8','lr-soft','start')
        s+=bar(70,'Full grid: '+num(d.full),d.full,7,'every number is trained')
        s+=bar(180,'B and A: '+num(d.lora),d.lora,3,`${pct(d.share)} of the full grid`)
      }
      box.innerHTML=`<svg class="lr-svg" viewBox="0 0 ${W} ${H}" role="img" aria-label="${['Every number in a grid of weights changes','The grid is frozen','The frozen grid plus the product of two thin grids','16,777,216 numbers against 65,536'][step]}">${s}</svg>`
    }
    const calm=()=>{if(Core.calm()){cancel();draw(1)}}
    addEventListener('motionchange',calm)
    const ro=new ResizeObserver(()=>draw(shown));ro.observe(root)
    return{
      show(s,animate){cancel();cancel=()=>{};step=s;if(animate)cancel=Core.tween(2200,e=>draw(1-Math.cbrt(1-e)));else draw(1)},
      destroy(){cancel();ro.disconnect();removeEventListener('motionchange',calm)}}
  }

  // Blue is below zero, orange is above; stronger colour is further from zero.
  const heat=(M,max,label)=>`<div class="lr-heat" role="img" aria-label="${label}">${M.flat().map(v=>`<i style="background:${v<0?'var(--c1)':'var(--c7)'};opacity:${(.08+.92*Math.min(1,Math.abs(v)/max)).toFixed(2)}"></i>`).join('')}</div>`
  function tryIt(root){
    style()
    const u=Kit.ui(root)
    u.head('A. Count the numbers in one layer')
    let width=4096,rank=8
    u.slider('Width',{min:256,max:8192,step:256,value:width,fmt:num},v=>{width=v;count()})
    u.slider('Rank',{min:1,max:128,value:rank},v=>{rank=v;count()})
    const c=u.live()
    function count(){const d=counts(width,rank)
      c.innerHTML=Kit.bar(`Full grid, ${num(width)} × ${num(width)}`,d.full,d.full,num(d.full),7)+Kit.bar(`LoRA, 2 × ${num(width)} × ${rank}`,d.lora,d.full,num(d.lora),3)+`<p>LoRA trains <b>${pct(d.share)}</b> as many numbers as the full grid.</p>`}
    u.head('B. Train a toy adapter')
    u.div('k-note').textContent='A made-up 12 by 12 target change of rank 3, plus a little noise. Not a real model. Blue is below zero, orange above.'
    const T=target(),max=Math.max(...T.flat().map(Math.abs)),done={}
    let r=1,cancel=()=>{}
    u.choice('Rank of the adapter',[1,2,3,6].map(v=>[v,'Rank '+v]),1,v=>{r=v;cancel();show(done[r])})
    u.button('Train',()=>{cancel();const run=done[r]=train(T,r)
      if(Core.calm())return show(run)
      cancel=Core.tween(1400,e=>show(run,Math.min(29,Math.floor(e*30))))},null,true)
    const pics=u.div(''),say=u.live(),plot=u.div('')
    function show(run,frame){
      const moving=frame!==undefined&&frame<29,D=run?(moving?run.snaps[frame]:run.D):T.map(x=>x.map(()=>0))
      pics.innerHTML=`<div class="lr-pair"><div><b>Target change</b>${heat(T,max,'Target change')}</div><div><b>Learned B × A</b>${heat(D,max,'Learned change')}</div></div>`
      const step=run?(moving?(frame+1)*STEPS/30:STEPS):0,err=run?run.errs[step]:1
      say.innerHTML=Kit.bar(`Share of the target still missed, after ${step} steps`,err,1,Math.round(err*100)+'%',err>.15?8:6)
        +(!run?`<p>Rank ${r} has not been trained. B starts at zero, so the change is nothing yet.</p>`:moving?'<p>Training.</p>'
          :`<p>${r<3?`Rank ${r} can only build ${r===1?'one direction':'two directions'}, and the target has three. More steps would not close the gap.`:r===3?'Rank 3 matches the three directions, so it nearly reaches the target.':'Rank 6 has room to spare. The extra directions mostly copy the noise, so a lower error here isn’t all real learning.'} Trained ${num(2*N*r)} numbers, against ${N*N} for the full grid.</p>`)
      const tried=Object.keys(done).map(Number)
      if(tried.length&&!moving)Kit.drawChart(plot,{lines:tried.map(k=>({pts:done[k].errs.filter((_,i)=>i%5===0).map((v,i)=>[i*5,v*100]),c:{1:8,2:7,3:6,6:2}[k],t:'Rank '+k})),alt:'Share of the target missed while training'},{x:'Training step',y:'Share missed (%)',xmax:STEPS,ymax:100,h:240})
    }
    count();show()
  }
  Kit.add('lora',4,watch,tryIt);SCENES.lora.math={counts,target,train,missed,mul}
})()
