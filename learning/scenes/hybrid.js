// Keyword plus meaning. Notes and meaning scores are recorded in data/ch5.js; keyword scores are computed here.
(()=>{
  const tokens=(D,t)=>(t.toLowerCase().match(/[a-z0-9]+(?:-[a-z0-9]+)*/g)||[]).filter(w=>!D.stop.includes(w)).map(w=>w.replace(/(?<=[a-z]{3})s$/,''))
  const corpus=D=>{const docs=D.docs.map(d=>tokens(D,d.title+' '+d.text));return{docs,avg:docs.reduce((a,d)=>a+d.length,0)/docs.length}}
  function bm25(D,q){
    const{docs,avg}=corpus(D),N=docs.length,words=[...new Set(tokens(D,q))]
    return docs.map(d=>words.reduce((s,w)=>{const tf=d.filter(x=>x===w).length;if(!tf)return s
      const df=docs.filter(x=>x.includes(w)).length
      return s+Math.log(1+(N-df+.5)/(df+.5))*tf*2.2/(tf+1.2*(.25+.75*d.length/avg))},0))
  }
  // Note numbers, best first. Ties keep note order.
  const order=s=>s.map((_,i)=>i).sort((a,b)=>s[b]-s[a]||a-b)
  // Both lists for a question. cos is null for the reader's own words.
  function lists(D,q,cos){
    const kw=bm25(D,q)
    return{kw,kwList:order(kw).filter(i=>kw[i]>0),vec:cos?order(cos):[]}
  }
  // Reciprocal rank fusion. w weighs keywords and 1-w meaning.
  function fuse(L,w=.5){
    const at=(list,i)=>{const r=list.indexOf(i);return r<0?0:1/(61+r)}
    const s=L.kw.map((_,i)=>(1-w)*at(L.vec,i)+w*at(L.kwList,i))
    return{score:s,list:order(s).filter(i=>s[i]>0)}
  }
  const rankOfRel=(D,q,list)=>list.findIndex(i=>q.rel.includes(D.docs[i].id))+1
  const mrr=(D,w)=>D.qs.reduce((a,q)=>{const r=rankOfRel(D,q,fuse(lists(D,q.q,q.cos),w).list);return a+(r?1/r:0)},0)/D.qs.length

  const NAME={d13:['New parents','never says “time off”',6],d12:['Sick leave','',5],d11:['Holiday leave','',5],d1:['Returns policy','',3],
    d26:['Part NX-4471','front light',6],d25:['Part NX-4417','rear light',7],d28:['Part NX-7441','brake light',10],d27:['Part NX-4117','side reflector',10]}
  const PARTS=['d26','d25','d28','d27']
  const items=Object.fromEntries(Object.entries(NAME).map(([id,[t,s,c]])=>[id,{t,s,c}]))
  const watch=root=>{
    const rank=Kit.rank({note:'Invented handbook notes, real meaning scores. Keyword scores are worked out from the notes.',items,steps:[
      {head:'Meaning search: “time off after having a baby”',order:['d13','d12','d11','d1'],score:{d13:'0.682',d12:'0.622',d11:'0.609',d1:'0.557'},mark:{d13:'ok'},sum:'The right note wins, though it never says “time off”.'},
      {head:'Meaning search: “NX-4471”',order:PARTS,score:{d26:'0.556',d25:'0.548',d28:'0.545',d27:'0.535'},mark:{d26:'ok'},sum:'Four different parts, almost the same score.'},
      {head:'Keyword search (BM25): “NX-4471”',order:PARTS,score:{d26:'2.88',d25:'0',d28:'0',d27:'0'},mark:{d26:'ok'},out:['d25','d28','d27'],sum:'Only one note contains the code.'},
      {head:'Fused: 1/(60+rank) from each list, added',order:PARTS,score:{d26:'.0328',d25:'.0161',d28:'.0159',d27:'.0156'},mark:{d26:'ok'},sum:'First in both lists: 1/61 + 1/61, about twice the others.'}
    ]})
    return rank(root)
  }

  const ORD=n=>n+(n%100>10&&n%100<14?'th':['th','st','nd','rd'][n%10]||'th')
  function tryIt(root){
    const D=CH5,u=Kit.ui(root,`Invented notes, real meaning scores from ${D.model}, recorded for 16 questions. Keyword scores (BM25) are computed in your browser. Which notes are relevant was judged by us.`)
    const OWN=D.qs.length
    let qi=9,method='both',w=.5,own='NX-4417 light'
    const qc=u.choice('Question',[...D.qs.map((q,i)=>[i,q.q]),[OWN,'My own words']],qi,v=>{qi=v;if(v===OWN)mc.set(method='kw');paint()})
    u.text('Your own words',own,v=>{own=v;qc.set(qi=OWN);mc.set(method='kw');paint()})
    const mc=u.choice('Rank by',[['meaning','Meaning'],['kw','Keywords'],['both','Both']],method,v=>{method=v;paint()})
    u.slider('Keyword weight in “Both”',{min:0,max:1,step:.1,value:w,fmt:v=>v.toFixed(1)},v=>{w=v;mc.set(method='both');paint()})
    const out=u.live(),stats=u.div(),chart=u.div()
    const curve=Array.from({length:11},(_,i)=>[i/10,mrr(D,i/10)])
    function paint(){
      const mine=qi===OWN,q=mine?{q:own,rel:[]}:D.qs[qi],L=lists(D,q.q,mine?null:q.cos),F=fuse(L,w),how=mine?'kw':method
      const list=how==='meaning'?L.vec:how==='kw'?L.kwList:F.list
      const words=new Set(tokens(D,q.q)),docs=corpus(D).docs
      const row=(i,r)=>{
        const d=D.docs[i],rel=q.rel.includes(d.id),hit=[...words].filter(x=>docs[i].includes(x))
        const sc=how==='meaning'?q.cos[i].toFixed(3):how==='kw'?L.kw[i].toFixed(2):F.score[i].toFixed(4)
        const pos=(list)=>{const p=list.indexOf(i);return p<0?'not listed':ORD(p+1)}
        return`<li class="${rel?'hy-rel':''}"><em>${r}</em><div><b>${Kit.esc(d.title)}${rel?' <span class="hy-tag">✓ relevant</span>':''}</b><small>${mine?'':`meaning ${pos(L.vec)} · keywords ${pos(L.kwList)}`}${hit.length&&how!=='meaning'?`${mine?'':' · '}matched ${hit.map(x=>`<mark>${Kit.esc(x)}</mark>`).join(' ')}`:''}</small></div><strong>${sc}</strong></li>`}
      let rows=list.slice(0,5).map((i,k)=>row(i,k+1)).join('')
      const r=rankOfRel(D,q,list)
      if(!mine&&r>5)rows+=row(list[r-1],r)
      let say
      if(mine)say=list.length?`${list.length} note${list.length===1?' shares':'s share'} a word with your text. There’s no meaning score for your own words, so this is the keyword list only.`:'No note shares a word with that, so keyword search returns nothing. There’s no meaning score for your own words.'
      else say=r?`The first relevant note is ${ORD(r)}.`:'No relevant note is in this list: it shares none of the words.'
      out.innerHTML=`<p><b>${Kit.esc(say)}</b></p><ol class="hy-list">${rows}</ol>`
      const now=curve[Math.round(w*10)][1]
      stats.innerHTML=`<h3 class="k-h">Over all 16 questions: mean reciprocal rank at keyword weight ${w.toFixed(1)} is ${now.toFixed(3)}</h3><p class="k-note">Reciprocal rank is 1 divided by the position of the first relevant note. Meaning alone (weight 0): ${curve[0][1].toFixed(3)}. Keywords alone (weight 1): ${curve[10][1].toFixed(3)}.</p>`
      Kit.drawChart(chart,{lines:[{pts:curve,c:5}],marks:[{x:w,y:now,c:7,t:now.toFixed(3)}],alt:'Mean reciprocal rank falls as the keyword weight rises'},{x:'keyword weight',xmin:0,xmax:1,ymin:.6,ymax:1,h:230})
    }
    paint()
  }
  Kit.add('hybrid',4,watch,tryIt);SCENES.hybrid.math={tokens,bm25,lists,fuse,mrr}
  document.head?.insertAdjacentHTML('beforeend',`<style>
.lesson .hy-list{list-style:none;padding:0;margin:8px 0 0}
.lesson .hy-list li{display:grid;grid-template-columns:24px minmax(0,1fr) auto;gap:10px;align-items:center;max-width:none;margin:0 0 6px;padding:8px 12px;border:1.4px solid var(--line);border-radius:9px;line-height:1.35}
.lesson .hy-list li.hy-rel{border-color:var(--c6);background:color-mix(in srgb,var(--c6) 16%,transparent)}
.hy-list em{font-style:normal;font-weight:800;color:var(--soft)}.hy-list b{display:block;font-size:16px}
.hy-list small{display:block;font-size:15px;color:var(--soft)}.hy-list strong{font-variant-numeric:tabular-nums;font-size:16px}
.hy-list mark{background:rgba(255,196,107,.3);color:var(--text);border-radius:3px;padding:0 3px}.hy-tag{color:var(--c6);font-size:15px;white-space:nowrap}
</style>`)
})()
