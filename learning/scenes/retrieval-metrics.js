// Scoring retrieval: recall@k, reciprocal rank and nDCG over the 16 recorded questions in data/ch5.js.
(()=>{
  const recall=(ranked,rel,k)=>ranked.slice(0,k).filter(d=>rel.includes(d)).length/rel.length
  const rr=(ranked,rel)=>{const i=ranked.findIndex(d=>rel.includes(d));return i<0?0:1/(i+1)}
  function ndcg(ranked,rel,k){
    const gain=i=>1/Math.log2(i+2)
    let dcg=0,best=0
    ranked.slice(0,k).forEach((d,i)=>{if(rel.includes(d))dcg+=gain(i)})
    for(let i=0;i<Math.min(k,rel.length);i++)best+=gain(i)
    return dcg/best
  }
  const METHODS=[['kw','Keyword'],['vec','Meaning'],['mix','Blend'],['re','Blend + rerank']],COL={kw:7,vec:1,mix:3,re:6}
  // Every method's ranked list of note ids, for every question.
  function rankAll(D){
    const stop=new Set(D.stop),tok=s=>(s.toLowerCase().match(/[a-z0-9]+(?:-[a-z0-9]+)*/g)||[]).filter(t=>!stop.has(t)).map(t=>t.replace(/(?<=[a-z]{3})s$/,''))
    const T=D.docs.map(d=>tok(d.title+' '+d.text)),N=T.length,avg=T.reduce((a,t)=>a+t.length,0)/N,ids=D.docs.map(d=>d.id)
    const order=s=>s.map((v,i)=>i).sort((a,b)=>s[b]-s[a])
    return D.qs.map(q=>{
      const bm=T.map(()=>0)
      for(const w of new Set(tok(q.q))){
        const df=T.filter(t=>t.includes(w)).length,idf=Math.log(1+(N-df+.5)/(df+.5))
        T.forEach((t,i)=>{const f=t.filter(x=>x===w).length;bm[i]+=idf*f*2.2/(f+1.2*(.25+.75*t.length/avg))})
      }
      const kw=order(bm).filter(i=>bm[i]>0),vec=order(q.cos),fused=T.map(()=>0)
      for(const list of[vec,kw])list.forEach((i,r)=>fused[i]+=1/(61+r))
      const mix=order(fused),re=mix.slice(0,10).sort((a,b)=>q.ce[b]-q.ce[a]) // the reranker only sees the top 10
      return{q:q.q,rel:q.rel,kw:kw.map(i=>ids[i]),vec:vec.map(i=>ids[i]),mix:mix.map(i=>ids[i]),re:re.map(i=>ids[i])}
    })
  }
  const mean=a=>a.reduce((x,y)=>x+y,0)/a.length
  const score=(R,m,k)=>({recall:mean(R.map(q=>recall(q[m],q.rel,k))),mrr:mean(R.map(q=>rr(q[m],q.rel))),ndcg:mean(R.map(q=>ndcg(q[m],q.rel,k)))})
  const worst=(R,m,k)=>R.map(q=>({q:q.q,at:q.rel.map(d=>q[m].indexOf(d)+1),recall:recall(q[m],q.rel,k),ndcg:ndcg(q[m],q.rel,k),rr:rr(q[m],q.rel)}))
    .filter(x=>x.ndcg<.999).sort((a,b)=>a.ndcg-b.ndcg||a.rr-b.rr)

  // The watch list is the same invented one as the code example.
  const LIST=['d17','d12','d23','d9','d19'],REL=['d12','d9']
  const items=Object.fromEntries(LIST.map(d=>[d,{t:d,s:REL.includes(d)?'right note':'not right',c:REL.includes(d)?6:10}]))
  const ok={d12:'ok',d9:'ok'}
  const watch=Kit.rank({note:'Invented example, the same list as the code below. A person marked d12 and d9 as right.',items,steps:[
    {order:LIST,mark:ok,head:'What the search returned, best first',sum:'2 right notes, in places 2 and 4.'},
    {order:LIST,mark:ok,line:3,out:['d9','d19'],head:'Recall at 3: look only above the line',sum:'1 of the 2 right notes is in the top 3, so recall@3 = 1 ÷ 2 = 0.5'},
    {order:LIST,mark:{d12:'ok'},out:['d23','d9','d19'],score:{d17:'1st',d12:'2nd'},head:'Reciprocal rank: where is the first right note?',sum:'It’s 2nd, so the reciprocal rank is 1 ÷ 2 = 0.5'},
    {order:LIST,mark:ok,score:{d12:'+0.631',d9:'+0.431'},head:'nDCG at 5: each right note earns less the lower it sits',sum:'(0.631 + 0.431) ÷ best possible (1 + 0.631) = 0.651'}
  ]})

  function tryIt(root){
    const D=CH5,R=rankAll(D),u=Kit.ui(root,'Invented notes, real scores for 16 questions. We judged which notes are right. Everything is computed here.')
    let m='mix',k=3
    u.choice('Search method',METHODS,m,v=>{m=v;paint()})
    u.slider('k: how many notes the model reads',{min:1,max:10,value:k},v=>{k=v;paint()})
    const out=u.live(),name=id=>D.docs.find(d=>d.id===id).title
    function paint(){
      const s=score(R,m,k),w=worst(R,m,k),label=METHODS.find(x=>x[0]===m)[1]
      out.innerHTML=Kit.bar(`Recall@${k}: share of right notes in the top ${k}`,s.recall,1,s.recall.toFixed(3),COL[m])
        +Kit.bar('Mean reciprocal rank (does not depend on k)',s.mrr,1,s.mrr.toFixed(3),COL[m])
        +Kit.bar(`nDCG@${k}: right notes, discounted by position`,s.ndcg,1,s.ndcg.toFixed(3),COL[m])
        +'<h3 class="k-h rm-gap">Recall against k, all four methods</h3><div class="rm-chart"></div>'
        +`<h3 class="k-h rm-gap">Worst questions for ${Kit.esc(label.toLowerCase())} at k = ${k}</h3>`
        +(w.length?`<p>${w.length} of 16 questions score below a perfect nDCG. The lowest first:</p>`+w.slice(0,5).map(x=>{
          const q=R.find(r=>r.q===x.q)
          return Kit.card(x.q,q.rel.map((d,i)=>`${name(d)}: ${x.at[i]?'place '+x.at[i]:'not in the list'}`).join(', ')+` · recall@${k} ${x.recall.toFixed(2)} · nDCG@${k} ${x.ndcg.toFixed(2)}`,{c:x.recall<1?8:7})
        }).join(''):'<p>Every question has its right notes at the very top.</p>')
      Kit.drawChart(out.querySelector('.rm-chart'),{alt:'Recall from k 1 to 10 for the four methods',
        lines:METHODS.map(([id,t])=>({t,c:COL[id],dash:id==='re',pts:Array.from({length:10},(_,i)=>[i+1,score(R,id,i+1).recall])})),
        marks:[{x:k,y:s.recall,c:COL[m],t:s.recall.toFixed(2)}]},{x:'k',y:'recall@k',xmin:1,xmax:10,ymin:.5,ymax:1,h:280,xfmt:v=>v%1?'':String(v)})
    }
    paint()
  }
  Kit.add('retrieval-metrics',4,watch,tryIt);SCENES['retrieval-metrics'].math={recall,rr,ndcg,rankAll,score,worst}
  document.head?.insertAdjacentHTML('beforeend','<style>.rm-gap{margin-top:20px}</style>')
})()
