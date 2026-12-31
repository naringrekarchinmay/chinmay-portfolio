// A small layered graph search in two dimensions. Everything here is a simulation built from seeded random points.
(()=>{
  const d2=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1])
  // Points in a few loose clumps plus some scattered ones.
  function points(n,seed){
    const r=Kit.rng(seed),hub=Array.from({length:6},()=>[12+r()*76,12+r()*76]),clip=v=>Math.max(2,Math.min(98,v))
    return Array.from({length:n},(_,i)=>{if(i%4===0)return[2+r()*96,2+r()*96]
      const h=hub[Math.floor(r()*6)],a=r()*2*Math.PI,s=Math.sqrt(r())*17
      return[clip(h[0]+Math.cos(a)*s),clip(h[1]+Math.sin(a)*s)]})
  }
  // Layer 0 holds every point, upper layers the first few. Each point links to the m nearest points added before it.
  function build(m,{n=300,seed=7,sizes=[n,40,8]}={}){
    const P=points(n,seed)
    const layers=sizes.map(size=>{const G=Array.from({length:size},()=>[])
      for(let i=1;i<size;i++)G.slice(0,i).map((_,j)=>j).sort((a,b)=>d2(P[i],P[a])-d2(P[i],P[b])).slice(0,m).forEach(j=>{G[i].push(j);G[j].push(i)})
      return G})
    return{P,layers}
  }
  // Greedy walk down the upper layers, then a best-first search of layer 0 that keeps the ef closest points.
  function search(g,q,ef,k=5){
    const seen=new Map,dist=i=>{if(!seen.has(i))seen.set(i,d2(g.P[i],q));return seen.get(i)}
    let at=0;dist(0);const paths=[]
    for(let l=g.layers.length-1;l>0;l--){
      const path=[at]
      for(;;){let best=at;for(const j of g.layers[l][at])if(dist(j)<dist(best))best=j
        if(best===at)break;path.push(at=best)}
      paths.unshift(path)
    }
    const G=g.layers[0],todo=[at],kept=[at],done=new Set([at]),path=[]
    while(todo.length){
      todo.sort((a,b)=>dist(a)-dist(b));const c=todo.shift()
      if(kept.length>=ef&&dist(c)>dist(kept[kept.length-1]))break
      path.push(c)
      for(const j of G[c]){if(done.has(j))continue;done.add(j);dist(j)
        if(kept.length<ef||dist(j)<dist(kept[kept.length-1])){todo.push(j);kept.push(j);kept.sort((a,b)=>dist(a)-dist(b));if(kept.length>ef)kept.pop()}}
    }
    paths.unshift(path)
    return{found:[...seen.keys()].sort((a,b)=>dist(a)-dist(b)).slice(0,k),compared:seen.size,seen:[...seen.keys()],paths}
  }
  const truth=(g,q,k=5)=>g.P.map((p,i)=>i).sort((a,b)=>d2(g.P[a],q)-d2(g.P[b],q)).slice(0,k)
  const QUERIES=(()=>{const r=Kit.rng(99);return Array.from({length:50},()=>[5+r()*90,5+r()*90])})()
  const hits=(found,want)=>want.filter(i=>found.includes(i)).length
  const recall=(g,ef,qs=QUERIES)=>qs.reduce((a,q)=>a+hits(search(g,q,ef).found,truth(g,q))/5,0)/qs.length

  // Watch: three glass planes. x and y run 0 to 100 on each plane, tilted into a parallelogram.
  const TOP=[262,142,22]
  const W={g:build(3,{n:70,seed:34,sizes:[70,18,6]}),q:[90,80]}
  const NAMES=['Layer 0: every point','Layer 1: fewer points','Layer 2: a few, long links']
  const watch=root=>{
    let cancel=()=>{}
    function draw(s,k){
      const{g,q}=W,R=search(g,q,1),clamp=Kit.clamp
      // The bottom plane fills the stage while it is alone, then settles to make room for the layers above.
      const tilt=s<2?0:s>2?1:Kit.clamp(k*2)
      const xy=([x,y],l)=>[70+x*4.4+(100-y)*1.3,l?TOP[l]+y*.86:60+(TOP[0]-60)*tilt+y*(2.6-1.74*tilt)]
      const seg=(a,b,l,cls,f=1)=>{const A=xy(a,l),B=xy(b,l);return`<line class="${cls}" x1="${A[0]}" y1="${A[1]}" x2="${A[0]+(B[0]-A[0])*f}" y2="${A[1]+(B[1]-A[1])*f}"/>`}
      const dot=(p,l,cls,r)=>{const[x,y]=xy(p,l);return`<circle class="${cls}" cx="${x}" cy="${y}" r="${r}"/>`}
      const layers=s>=2?[2,1,0]:[0]
      // The walk as a list of moves: hops on a layer, then drops between layers.
      const moves=[]
      if(s===3)for(let l=2;l>=0;l--){
        const p=l?R.paths[l]:R.paths[0];if(l<2)moves.push({drop:l,i:p[0]})
        if(l)for(let j=1;j<p.length;j++)moves.push({l,a:p[j-1],b:p[j]})
        else{let at=p[0];for(const c of p.slice(1))if(d2(g.P[c],q)<d2(g.P[at],q)){moves.push({l,a:at,b:c});at=c}}
      }
      const upto=k*moves.length
      let h=''
      for(const l of [2,1,0]){
        const show=layers.includes(l),size=g.layers[l].length
        const c=[[0,0],[100,0],[100,100],[0,100]].map(p=>xy(p,l).join(',')).join(' ')
        h+=`<g class="hn-layer" opacity="${show?(s===2&&l?clamp(k*2.2-(l-1)*.6):1):.0}"><polygon class="hn-plane" points="${c}"/>`
        if(s>0){let edges=[];g.layers[l].forEach((ns,i)=>ns.forEach(j=>{if(j>i)edges.push([i,j])}))
          const n=s===1?Math.round(k*edges.length):edges.length
          h+=edges.slice(0,n).map(([i,j])=>seg(g.P[i],g.P[j],l,'hn-link')).join('')}
        if(s===0&&l===0)h+=g.P.slice(0,Math.round(k*g.P.length)).map(p=>seg(q,p,0,'hn-ray')).join('')
        h+=g.P.slice(0,size).map((p,i)=>dot(p,l,'hn-pt'+(s===3&&l===0&&k>=1&&R.seen.includes(i)?' hn-seen':''),l?5:4)).join('')
        if(show){const[x,y]=xy(q,l);h+=`<path class="hn-q" d="M${x} ${y-9}l9 9l-9 9l-9 -9z"/>`}
        h+='</g>'
      }
      moves.slice(0,Math.ceil(upto)).forEach((m,i)=>{const f=clamp(upto-i)
        if(m.drop!==undefined){const A=xy(g.P[m.i],m.drop+1),B=xy(g.P[m.i],m.drop);h+=`<line class="hn-drop" x1="${A[0]}" y1="${A[1]}" x2="${A[0]+(B[0]-A[0])*f}" y2="${A[1]+(B[1]-A[1])*f}"/>`}
        else h+=seg(g.P[m.a],g.P[m.b],m.l,'hn-walk',f)})
      if(s===3){h+=dot(g.P[0],2,'hn-start',8);if(k>=1)h+=dot(g.P[R.found[0]],0,'hn-hit',9)}
      const sum=['70 points, 70 comparisons. Twice the points, twice the work.','Now a search can move from neighbour to neighbour.','The same points again, thinned out, with longer links.',
        `Compared ${R.compared} of 70 points, and ${R.found[0]===truth(g,q,1)[0]?'found':'missed'} the nearest one.`][s]
      root.innerHTML=`<div class="k-box"><p class="k-note">Simulation: 70 random points in 2 dimensions. The diamond is the query.</p><svg class="hn-stack" viewBox="0 0 640 360" role="img" aria-label="${sum}">${h}</svg>
        <ul class="hn-key">${layers.map(l=>`<li>${NAMES[l]}</li>`).join('')}</ul><p class="k-sum ${k>=1?'':'k-ghost'}">${sum}</p></div>`
    }
    return{show(s,an){cancel();cancel=()=>{};if(an)cancel=Core.tween(s===3?3000:2200,e=>draw(s,1-Math.cbrt(1-e)));else draw(s,1)},destroy(){cancel()}}
  }

  const SPOTS=[[22,28],[74,20],[50,52],[30,78],[84,72]]
  function tryIt(root){
    const u=Kit.ui(root,'Simulation: 300 random points in 2 dimensions, with a simplified HNSW built in your browser. Real embeddings have 768 dimensions, so this is only an aid.')
    let q=SPOTS[2],ef=1,m=4,g=build(m),curve=null
    const qc=u.choice('Query',SPOTS.map((_,i)=>[i,`Query ${i+1}`]),2,v=>{q=SPOTS[v];paint()})
    u.slider('ef: how many candidates the search keeps',{min:1,max:40,value:ef},v=>{ef=v;paint()})
    u.slider('links per point',{min:2,max:12,value:m},v=>{m=v;g=build(m);curve=null;paint()})
    const map=u.div('hn-map')
    u.div('k-note').textContent='Click the map to put the query anywhere. Purple: points compared. Amber line: the walk, dashed on the upper layers. Dashed ring: where every search starts. Green rings: the true 5 nearest. Green dots: the ones found.'
    const out=u.live(),chart=u.div()
    map.onclick=e=>{const r=map.firstChild.getBoundingClientRect();q=[(e.clientX-r.left)/r.width*100,(e.clientY-r.top)/r.height*100];qc.el.querySelectorAll('input').forEach(x=>x.checked=false);paint()}
    function paint(){
      const R=search(g,q,ef),want=truth(g,q),n=hits(R.found,want),P=g.P.map(p=>[p[0]*6,p[1]*4])
      curve=curve||Array.from({length:40},(_,i)=>[i+1,recall(g,i+1)])
      let h=''
      g.layers[0].forEach((ns,i)=>ns.forEach(j=>{if(j>i)h+=`<line class="hn-link" x1="${P[i][0]}" y1="${P[i][1]}" x2="${P[j][0]}" y2="${P[j][1]}"/>`}))
      h+=R.paths.map((path,l)=>l?path.slice(1).map((b,j)=>`<line class="hn-walk hn-long" x1="${P[path[j]][0]}" y1="${P[path[j]][1]}" x2="${P[b][0]}" y2="${P[b][1]}"/>`).join(''):'').join('')
      // On layer 0 draw the link that led to each new best point.
      let at=R.paths[0][0];for(const c of R.paths[0].slice(1))if(d2(g.P[c],q)<d2(g.P[at],q)){h+=`<line class="hn-walk" x1="${P[at][0]}" y1="${P[at][1]}" x2="${P[c][0]}" y2="${P[c][1]}"/>`;at=c}
      const seen=new Set(R.seen)
      h+=P.map(([x,y],i)=>`<circle class="hn-pt${R.found.includes(i)&&want.includes(i)?' hn-got':seen.has(i)?' hn-seen':''}" cx="${x}" cy="${y}" r="${seen.has(i)?4.6:3}"/>`).join('')
      h+=want.map(i=>`<circle class="hn-hit" cx="${P[i][0]}" cy="${P[i][1]}" r="8"/>`).join('')
      h+=`<circle class="hn-start" cx="${P[0][0]}" cy="${P[0][1]}" r="9"/><path class="hn-q" d="M${q[0]*6} ${q[1]*4-11}l11 11l-11 11l-11 -11z"/>`
      map.innerHTML=`<svg viewBox="0 0 600 400" role="img" aria-label="Map of 300 points with the search walk">${h}</svg>`
      const rec=curve[ef-1][1]
      out.innerHTML=Kit.bar('Comparisons this search made',R.compared,300,`${R.compared}`,5)+Kit.bar('A full scan',300,300,'300',10)
        +Kit.card(n===5?'Found all of the true 5 nearest':`Found ${n} of the true 5 nearest`,n===5?'The same answer as a full scan, for less work.':'It missed some. No error is raised: you’d only know by checking against a full scan.',{c:n===5?6:8,mark:n===5?'ok':'bad'})
        +`<p><b>Recall over 50 queries: ${(rec*100).toFixed(0)}%</b></p>`
      Kit.drawChart(chart,{lines:[{pts:curve,c:6}],marks:[{x:ef,y:rec,c:7,t:`${(rec*100).toFixed(0)}%`}],alt:'Recall rises as ef rises'},{x:'ef',xmin:0,xmax:40,ymin:.5,ymax:1,h:220,fmt:v=>Math.round(v*100)+'%'})
    }
    paint()
  }
  Kit.add('hnsw',4,watch,tryIt);SCENES.hnsw.math={build,search,truth,recall,QUERIES,SPOTS,W}
  document.head?.insertAdjacentHTML('beforeend',`<style>
.hn-stack{display:block;width:100%;max-width:700px;height:auto;margin:6px auto 0;overflow:visible}
.hn-plane{fill:rgba(140,160,255,.08);stroke:rgba(190,205,255,.45);stroke-width:1.4}
.hn-stack .hn-link{stroke:#7d89c4;stroke-width:1.3}.hn-ray{stroke:var(--act);stroke-width:1;opacity:.45}
.hn-pt{fill:#aab4e6}.hn-seen{fill:var(--c2)}.hn-got{fill:var(--c6)}
.hn-q{fill:var(--act)}.hn-walk{stroke:var(--act);stroke-width:4;stroke-linecap:round}.hn-drop{stroke:var(--act);stroke-width:2.4;stroke-dasharray:5 5}
.hn-long{stroke-width:2.4;stroke-dasharray:7 6}
.hn-hit{fill:none;stroke:var(--c6);stroke-width:2.6}.hn-start{fill:none;stroke:var(--text);stroke-width:2;stroke-dasharray:3 3}
.lesson .hn-key{list-style:none;display:flex;flex-wrap:wrap;justify-content:center;gap:2px 18px;padding:0;margin:8px 0 0}.lesson .hn-key li{margin:0;font-size:15px;color:var(--soft)}
.hn-map{cursor:crosshair}.hn-map svg{display:block;width:100%;max-width:720px;height:auto;margin:0 auto;background:rgba(255,255,255,.025);border-radius:10px}
.hn-map .hn-link{stroke:#353e68;stroke-width:1}
</style>`)
})()
