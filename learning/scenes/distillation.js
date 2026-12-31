// Distillation on a toy: a formula plays the teacher, and two small models learn from it, one from single labels and one from the full chances.
(()=>{
  const SIZES=[6,12,30,100],SEEDS=40,STEPS=300,LR=.5,FRESH=500,NAMES=['cat','fox','car']
  const{exp,max}=Math // local, so the training loop skips global lookups
  const softmax=s=>{const m=max(s[0],s[1],s[2]),a=exp(s[0]-m),b=exp(s[1]-m),c=exp(s[2]-m),t=a+b+c;return[a/t,b/t,c/t]}
  // The teacher has gently curved borders, so a small straight-line student can't copy it exactly.
  const teacher=([x,y])=>softmax([2.5*x+1.5*y*y-.5,-2.5*x+1.5*y*y-.5,3*y+1.5*x*x-.3].map(v=>v*1.6))
  const top=p=>p.indexOf(Math.max(...p))
  const points=(n,seed)=>{const R=Kit.rng(seed);return Array.from({length:n},()=>[R()*2-1,R()*2-1])}
  const predict=(w,p)=>{const x=p[0],y=p[1],a=w[0],b=w[1],c=w[2];return softmax([a[0]*x+a[1]*y+a[2],b[0]*x+b[1]*y+b[2],c[0]*x+c[1]*y+c[2]])}
  // Plain softmax regression, full batch gradient descent.
  function fit(X,targets){
    const w=[[0,0,0],[0,0,0],[0,0,0]]
    for(let s=0;s<STEPS;s++){const g=[[0,0,0],[0,0,0],[0,0,0]]
      for(let i=0;i<X.length;i++){const p=X[i],q=predict(w,p),t=targets[i];for(let c=0;c<3;c++){const e=q[c]-t[c];g[c][0]+=e*p[0];g[c][1]+=e*p[1];g[c][2]+=e}}
      for(let c=0;c<3;c++)for(let j=0;j<3;j++)w[c][j]-=LR*g[c][j]/X.length}
    return w
  }
  const FRESHP=points(FRESH,9999),TRUTH=FRESHP.map(p=>top(teacher(p)))
  const agree=w=>FRESHP.reduce((n,p,i)=>n+(top(predict(w,p))===TRUTH[i]),0)/FRESH
  function run(n,seed){
    const X=points(n,seed*101+n),T=X.map(teacher),hard=fit(X,T.map(p=>p.map((_,c)=>+(c===top(p))))),soft=fit(X,T)
    return{X,hard,soft,h:agree(hard),s:agree(soft)}
  }
  const cache={}
  // Mean over seeds. The verdict needs the gap to be twice its standard error and at least half a point.
  function study(n){
    if(cache[n])return cache[n]
    const runs=Array.from({length:SEEDS},(_,i)=>run(n,i+1)),mean=a=>a.reduce((x,y)=>x+y,0)/a.length
    const d=runs.map(r=>r.s-r.h),gap=mean(d),se=Math.sqrt(d.reduce((a,x)=>a+(x-gap)**2,0)/(SEEDS-1)/SEEDS)
    return cache[n]={hard:mean(runs.map(r=>r.h)),soft:mean(runs.map(r=>r.s)),gap,se,softWins:d.filter(x=>x>0).length,hardWins:d.filter(x=>x<0).length,
      verdict:Math.abs(gap)<Math.max(2*se,.005)?'same':gap>0?'soft':'hard'}
  }
  const pc=v=>(v*100).toFixed(1)+'%'

  const flowNodes={
    q:{at:[1,120,22],m:[2,30,42],t:'Questions',s:'real ones',c:6,k:'doc'},
    big:{at:[38,30,23],m:[54,30,42],t:'Teacher',s:'big and slow',c:2},
    small:{at:[38,210,23],m:[54,220,42],t:'Student',s:'small and fast',c:3},
    job:{at:[76,120,21],m:[2,220,42],t:'New cases',s:'',c:7,k:'doc'}
  }
  const watch=(()=>{
    const flow=Kit.flow({note:'An invented example.',h:310,mh:340,nodes:flowNodes,links:[['q','big'],['big','small'],['small','job']],steps:[
      {hot:['big','small'],hide:['q','job'],say:{big:'gives good answers',small:['knows nothing about the task',.4]},mark:{small:['wait',.5]}},
      {hot:['q','big'],hide:['job'],say:{big:['answers each one',.4],small:'waiting'},send:[{a:'q',b:'big',t:'questions',from:0,to:.4},{a:'big',b:'small',t:'answers',from:.5,to:1}]},
      {},
      {hot:['small','job'],dim:['big','q'],say:{job:'the same job, and other work',small:['good at this job, weaker elsewhere',.6]},mark:{small:['ok',.6]},send:[{a:'small',b:'job',t:'answers',from:.05,to:.6}]}
    ]})
    const chart=Kit.chart({note:'Invented chances for one picture.',h:270,steps:[
      {y:'Chance the teacher gives (%)',ymax:100,fmt:v=>Math.round(v),cols:[{t:'cat',v:70,c:3,s:'70%'},{t:'fox',v:25,c:7,s:'25%'},{t:'car',v:.1,c:8,s:'0.1%'}],sum:'One label would say only “cat”. The full list also says a fox is close and a car is far.'}
    ]})
    return Kit.mix([[flow,0],[flow,1],[chart,0],[flow,3]])
  })()

  // A square of the toy world coloured by which class a model picks.
  function area(title,score,f,X){
    const M=24,cell=i=>-1+(i+.5)*2/M
    let s=''
    for(let j=0;j<M;j++)for(let i=0;i<M;i++){const p=f([cell(i),-cell(j)]),c=top(p);s+=`<rect x="${i*10}" y="${j*10}" width="10.4" height="10.4" style="fill:var(--c${[3,7,2][c]});opacity:${(.12+.55*p[c]).toFixed(2)}"/>`}
    const dots=(X||[]).map(p=>`<circle cx="${(p[0]+1)*120}" cy="${(1-p[1])*120}" r="4.5" style="fill:var(--c${[3,7,2][top(teacher(p))]});stroke:#fff;stroke-width:1.5"/>`).join('')
    return`<figure style="margin:0;text-align:center"><figcaption style="font-weight:650;font-size:16px">${title}</figcaption><svg viewBox="0 0 240 240" style="display:block;width:100%;max-width:240px;margin:6px auto" role="img" aria-label="${title}: which class it picks across the square">${s}${dots}</svg><span class="k-note">${score}</span></figure>`
  }
  function tryIt(root){
    const u=Kit.ui(root,'A toy. The teacher is a formula over points on a square, with three classes: '+NAMES.join(', ')+'. Each student is a tiny model. A different toy could give different results.')
    let n=6,seed=1
    u.choice('Training points',SIZES.map(v=>[v,v+' points']),n,v=>{n=v;paint()})
    const head=u.live(),pics=u.div('')
    pics.style.cssText='display:grid;grid-template-columns:repeat(auto-fit,minmax(96px,1fr));gap:8px'
    u.button('Draw another run',()=>{seed=seed%SEEDS+1;paint()})
    const tab=u.div('')
    function paint(){
      const a=study(n),r=run(n,seed)
      const word={soft:`At ${n} points, soft labels matched the teacher more often on average, by ${pc(a.gap).replace('%',' points')}.`,hard:`At ${n} points, hard labels matched the teacher more often on average, by ${pc(-a.gap).replace('%',' points')}.`,same:`At ${n} points, there’s no clear difference between the two.`}[a.verdict]
      head.innerHTML=`<p><b>Average match with the teacher on ${FRESH} fresh points, over ${SEEDS} seeds</b></p>`
        +Kit.bar('Student with hard labels',a.hard,1,pc(a.hard),7)+Kit.bar('Student with soft labels',a.soft,1,pc(a.soft),3)
        +`<p>${word} Soft did better in ${a.softWins} of ${SEEDS} seeds, hard in ${a.hardWins}.</p>`
      pics.innerHTML=area('Teacher',`Dots: run ${seed} training`,teacher,r.X)+area('Hard labels',`This run: ${pc(r.h)}`,p=>predict(r.hard,p),r.X)+area('Soft labels',`This run: ${pc(r.s)}`,p=>predict(r.soft,p),r.X)
      tab.innerHTML='<h3 class="k-h">All four sizes</h3>'+Kit.table(['Points','Hard','Soft'],SIZES.map(k=>{const s=study(k);return[String(k),pc(s.hard),pc(s.soft)]}))
    }
    paint()
  }
  Kit.add('distillation',4,watch,tryIt);SCENES.distillation.math={softmax,teacher,fit,run,study,SIZES,SEEDS}
})()
