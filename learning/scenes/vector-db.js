// A vector database: nearest neighbours of a question. Scores and the flattened map come from data/ch5.js.
(()=>{
  const DEPT={shop:3,workshop:6,people:5}
  // Highest similarity first, cut at k, then drop anything under the minimum.
  const search=(cos,k,min=0)=>cos.map((s,i)=>[i,s]).sort((a,b)=>b[1]-a[1]).slice(0,k).filter(x=>x[1]>=min)

  const watch=root=>{
    const D=CH5,q=D.qs[3],top=search(q.cos,3),near=top.map(t=>t[0])
    // Points sit at their recorded places; only the label text is offset (see the k-pt-v* styles).
    const NAME={d13:['New parents','vd'],d12:['Sick leave','vb'],d11:['Holiday leave','va']}
    const fit=(x,y)=>({x:4+x*.9,y:4+y*.92}),points={},labels=[],named=[]
    D.docs.forEach((d,i)=>{points[d.id]={...fit(...D.xy[i]),c:DEPT[d.dept]}
      if(near.includes(i)){points['n'+d.id]={...points[d.id],t:NAME[d.id][0],k:NAME[d.id][1]};named.push('n'+d.id)}})
    // Each area label sits above the middle of the notes it names.
    ;[['Leave',11,12,13],['Returns',1,2,3],['Part numbers',25,26,27,28],['Batteries',4,5,6],['Opening, closing',16,17]].forEach(([t,...ids],n)=>{
      const mid=a=>ids.reduce((s,i)=>s+D.xy[i-1][a],0)/ids.length
      points['l'+n]={...fit(mid(0),mid(1)-(t==='Batteries'?3:0)),t,k:'vl'};labels.push('l'+n)})
    points.q={...fit(...D.qxy[3]),t:'the question',c:7,k:'q'}
    const others=D.docs.map(d=>d.id).filter((d,i)=>!near.includes(i))
    const map=Kit.map({note:'28 invented notes, flattened from 768 numbers to 2. Far distances mean little.',h:340,points,steps:[
      {hide:['q',...named],sum:'Colour is the department. Related notes sit together.'},
      {hide:[...labels,...named],hot:['q'],sum:`“${q.q}” gets a vector from the same model.`},
      {hide:labels,dim:others,hot:['q',...near.map(i=>D.docs[i].id)],lines:near.map(i=>['q',D.docs[i].id]),sum:`The 3 highest similarities: ${top.map(t=>t[1].toFixed(3)).join(', ')}.`}
    ]})
    const rows=Kit.script({note:'What comes back for k = 3: not just vectors.',steps:[{lines:top.map(([i,s])=>{const d=D.docs[i];return{who:s.toFixed(3),t:`${d.title} · ${d.dept} · ${d.year} · ${d.access}\n${d.text}`,c:DEPT[d.dept]}}),sum:'Your code reads the text, not the numbers.'}]})
    return Kit.mix([[map,0],[map,1],[map,2],[rows,0]])(root)
  }

  function mapSvg(D,qi,got){
    const p=([x,y])=>[x*4,y*3],[qx,qy]=p(D.qxy[qi]),on=new Set(got.map(g=>g[0]))
    return`<svg class="vd-map" viewBox="0 0 400 300" role="img" aria-label="Map of the notes, with lines to the ones returned">${got.map(([i])=>{const[x,y]=p(D.xy[i]);return`<line x1="${qx}" y1="${qy}" x2="${x}" y2="${y}"/>`}).join('')}${D.docs.map((d,i)=>{const[x,y]=p(D.xy[i]);return`<circle cx="${x}" cy="${y}" r="${on.has(i)?9:5}" style="fill:var(--c${DEPT[d.dept]})" class="${on.has(i)?'':'vd-off'}"/>`}).join('')}<rect x="${qx-7}" y="${qy-7}" width="14" height="14" transform="rotate(45 ${qx} ${qy})"/></svg>`
  }
  function tryIt(root){
    const D=CH5,u=Kit.ui(root,`Invented notes, real similarity scores from ${CH5.model} (${CH5.dims} numbers each). Which notes are relevant was judged by us.`)
    let qi=3,k=3,min=.4
    u.choice('Question',D.qs.map((q,i)=>[i,q.q]),qi,v=>{qi=v;paint()})
    u.slider('How many to fetch (k)',{min:1,max:8,value:k},v=>{k=v;paint()})
    u.slider('Minimum score',{min:.4,max:.9,step:.01,value:min,fmt:v=>v.toFixed(2)},v=>{min=v;paint()})
    const out=u.live()
    function paint(){
      const q=D.qs[qi],got=search(q.cos,k,min),rel=got.filter(([i])=>q.rel.includes(D.docs[i].id)).length
      const other=q.cos.filter((_,i)=>!q.rel.includes(D.docs[i].id)),avg=other.reduce((a,b)=>a+b,0)/other.length
      out.innerHTML=`<p><b>${got.length} note${got.length===1?'':'s'} returned. ${rel} of ${q.rel.length} relevant ${q.rel.length===1?'note is':'notes are'} among them.</b></p>`
        +(got.length?'':'<p>Nothing scores that high, so the model would get no notes at all.</p>')
        +mapSvg(D,qi,got)
        +got.map(([i,s])=>{const d=D.docs[i],yes=q.rel.includes(d.id);return Kit.bar(`${yes?'✓ relevant':'✕ not relevant'}: ${d.title} (${d.dept}, ${d.year})`,s,1,s.toFixed(3),yes?6:10)}).join('')
        +`<p>The notes that aren’t relevant to this question still score ${avg.toFixed(2)} on average, and the highest scores ${Math.max(...other).toFixed(3)}. No single cut-off works for every question.</p>`
    }
    paint()
  }
  Kit.add('vector-db',4,watch,tryIt);SCENES['vector-db'].math={search}
  document.head?.insertAdjacentHTML('beforeend',`<style>
.k-pt-vl{z-index:2;text-shadow:0 0 3px #0a0d1c,0 0 6px #0a0d1c,0 0 8px #0a0d1c}.k-pt-vl i{display:none}.k-pt.k-pt-vl span{left:0;right:auto;top:-34px;transform:translateX(-50%);color:var(--soft)}
.k-pt.k-pt-q span{top:-22px}.k-pt.k-pt-vd span{top:-2px}.k-pt.k-pt-va span{left:auto;right:12px;top:-24px}.k-pt.k-pt-vb span{left:auto;right:12px;top:-4px}
.k-pt-va i,.k-pt-vb i,.k-pt-vd i{width:22px;height:22px;left:-11px;top:-11px;background:var(--c)}
.vd-map{display:block;width:100%;max-width:480px;height:auto;margin:0 auto;background:rgba(255,255,255,.025);border-radius:10px;overflow:visible}
.vd-map line{stroke:var(--act);stroke-width:1.6}.vd-map rect{fill:var(--act)}.vd-off{opacity:.3}
</style>`)
})()
