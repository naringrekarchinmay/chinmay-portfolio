// Reranking: a second model rereads a shortlist. Scores are recorded in data/ch5.js.
(()=>{
  const tokens=(D,t)=>(t.toLowerCase().match(/[a-z0-9]+(?:-[a-z0-9]+)*/g)||[]).filter(w=>!D.stop.includes(w)).map(w=>w.replace(/(?<=[a-z]{3})s$/,''))
  // Note numbers, best first. Ties keep note order.
  const order=s=>s.map((_,i)=>i).sort((a,b)=>s[b]-s[a]||a-b)
  // First stage: meaning and keyword (BM25) lists joined by reciprocal rank fusion.
  function hybrid(D,q){
    const docs=D.docs.map(d=>tokens(D,d.title+' '+d.text)),N=docs.length,avg=docs.reduce((a,d)=>a+d.length,0)/N
    const words=[...new Set(tokens(D,q.q))],df=words.map(w=>docs.filter(d=>d.includes(w)).length)
    const kw=docs.map(d=>words.reduce((s,w,j)=>{const tf=d.filter(x=>x===w).length
      return tf?s+Math.log(1+(N-df[j]+.5)/(df[j]+.5))*tf*2.2/(tf+1.2*(.25+.75*d.length/avg)):s},0))
    const v=order(q.cos),k=order(kw).filter(i=>kw[i]>0),at=(l,i)=>{const r=l.indexOf(i);return r<0?0:1/(61+r)}
    return order(kw.map((_,i)=>at(v,i)+at(k,i)))
  }
  const rerank=(D,q,n)=>hybrid(D,q).slice(0,n).sort((a,b)=>q.ce[b]-q.ce[a])
  const place=(D,q,list)=>list.findIndex(i=>q.rel.includes(D.docs[i].id))+1
  const mrr=(D,list)=>D.qs.reduce((a,q)=>{const r=place(D,q,list(q));return a+(r?1/r:0)},0)/D.qs.length

  const Q='What do I do last thing before going home?'
  const items={d19:{t:'Gift cards',s:'“last 24 months”',c:10},d21:{t:'Delivery',s:'“must be home”',c:10},d17:{t:'Closing the shop',s:'the right note',c:6},
    d12:{t:'Sick leave',c:5},d23:{t:'Accidents at work',c:5},d9:{t:'Chain care',c:3}}
  const FIRST=['d19','d21','d17','d12','d23','d9']
  const rank=Kit.rank({note:'Invented notes, real scores. Top 6 of the 10 candidates are shown.',items,steps:[
    {head:`First search for “${Q}”`,order:FIRST,score:{d19:'1st',d21:'2nd',d17:'3rd',d12:'4th',d23:'5th',d9:'6th'},mark:{d17:'ok'},sum:'Fast, but the right note is only third.'},
    {head:'Sorted again by reranker score',from:FIRST,order:['d17','d12','d23','d9','d19','d21'],score:{d17:'-8.38',d12:'-9.39',d23:'-9.92',d9:'-10.55',d19:'-10.70',d21:'-11.21'},mark:{d17:'ok'},sum:'The closing checklist is now first.'}
  ]})
  const pair=Kit.flow({note:'The reranker reads one question and note pair at a time.',h:260,mh:330,
    nodes:{q:{at:[2,30,26],m:[2,24,42],t:'Question',s:'“last thing before going home?”',c:7},
      n:{at:[2,160,26],m:[54,24,42],t:'One note',s:'Closing the shop',c:6,k:'doc'},
      r:{at:[40,90,22],m:[2,200,42],t:'Reranker',s:'reads both',c:2},
      s:{at:[74,90,22],m:[54,200,42],t:'Score',s:'',c:5}},
    links:[['q','r'],['n','r'],['r','s']],
    steps:[{ms:2400,hot:['r'],say:{s:['-8.38',.85]},send:[{a:'q',b:'r',t:'question',from:0,to:.45},{a:'n',b:'r',t:'note',from:.05,to:.5},{a:'r',b:'s',t:'score',c:5,from:.55,to:.85}]}]})
  // One square per handbook note: 10 are read by the reranker.
  const cost=root=>{
    let cancel=()=>{}
    const draw=k=>{const read=Math.round(k*10)
      root.innerHTML=`<div class="k-box"><p class="k-note">The 28 notes of the handbook. The lit ones were read by the reranker.</p><div class="rr-grid">${Array.from({length:28},(_,i)=>`<i class="${i<read?'rr-on':''}">${i<read?i+1:''}</i>`).join('')}</div><p class="k-sum">${read} model run${read===1?'':'s'} for one question</p><p class="k-note rr-mid ${k>=1?'':'k-ghost'}">All 28 notes would take 28 runs. A library of a million notes would take a million.</p></div>`}
    return{show(s,an){cancel();cancel=()=>{};if(an)cancel=Core.tween(2200,draw);else draw(1)},destroy(){cancel()}}
  }
  const watch=Kit.mix([[rank,0],[pair,0],[rank,1],[cost,0]])

  const ORD=n=>n+(n%100>10&&n%100<14?'th':['th','st','nd','rd'][n%10]||'th')
  function tryIt(root){
    const D=CH5,u=Kit.ui(root,'Invented notes. First search (meaning plus keywords) and reranker scores are real, from a recorded run of ms-marco-MiniLM-L6-v2. Which notes are relevant was judged by us.')
    let qi=9,n=10,keep=4
    u.choice('Question',D.qs.map((q,i)=>[i,q.q]),qi,v=>{qi=v;paint()})
    u.slider('Notes to rerank',{min:3,max:20,value:n},v=>{n=v;paint()})
    u.slider('Notes to keep',{min:1,max:5,value:keep},v=>{keep=v;paint()})
    const out=u.live(),stats=u.div(),chart=u.div()
    const curve=Array.from({length:18},(_,i)=>[i+3,mrr(D,q=>rerank(D,q,i+3))]),base=mrr(D,q=>hybrid(D,q))
    function paint(){
      const q=D.qs[qi],first=hybrid(D,q),cand=first.slice(0,n),after=rerank(D,q,n)
      const rel=i=>q.rel.includes(D.docs[i].id)
      const row=(i,k,score,cls)=>`<li class="${rel(i)?'rr-rel':''} ${cls||''}"><em>${k}</em><span>${Kit.esc(D.docs[i].title)}${rel(i)?' ✓':''}</span><strong>${score}</strong></li>`
      const verdicts=q.rel.map(id=>{
        const i=D.docs.findIndex(d=>d.id===id),was=first.indexOf(i)+1,now=after.indexOf(i)+1,t=D.docs[i].title
        if(!now)return{ok:false,text:`${t} is ${ORD(was)} in the first search, outside the ${n} candidates, so the reranker never reads it. Its recorded score is ${q.ce[i].toFixed(3)}.`}
        return{ok:now<=keep,text:`${t}: ${ORD(was)} in the first search, ${ORD(now)} after reranking (score ${q.ce[i].toFixed(3)}). ${now<=keep?'It’s kept.':`It’s cut, because only ${keep} ${keep===1?'is':'are'} kept.`}`}
      })
      out.innerHTML=verdicts.map(v=>Kit.card(v.ok?'Relevant note survives':'Relevant note is lost',v.text,{c:v.ok?6:8,mark:v.ok?'ok':'bad'})).join('')
        +`<div class="k-two"><div><h3 class="k-h">Before: first search</h3><ol class="rr-list">${cand.map((i,k)=>row(i,k+1,'')).join('')}${q.rel.map(id=>first.findIndex(i=>D.docs[i].id===id)).filter(p=>p>=n).map(p=>row(first[p],p+1,'not read','rr-out')).join('')}</ol></div>
        <div><h3 class="k-h">After: reranker scores</h3><ol class="rr-list">${after.map((i,k)=>row(i,k+1,q.ce[i].toFixed(3),k===keep-1&&after.length>keep?'rr-cut':k>=keep?'rr-out':'')).join('')}</ol></div></div>
        <p>${n} model runs for this question. ${keep<n?`The top ${keep} above the dashed line would go into the prompt.`:`All ${n} would go into the prompt.`} Higher scores are better, and they aren’t probabilities.</p>`
      const now=curve[n-3][1]
      stats.innerHTML=`<h3 class="k-h">Over all 16 questions, reranking ${n} gives a mean reciprocal rank of ${now.toFixed(3)}</h3><p class="k-note">First search alone: ${base.toFixed(3)}. A relevant note outside the candidates counts as 0. On these questions the line is flat from 4 to 10, a touch higher at 11 and 12, then slightly lower.</p>`
      Kit.drawChart(chart,{lines:[{pts:curve,c:5}],marks:[{x:n,y:now,c:7,t:now.toFixed(3)}],alt:'Mean reciprocal rank by number of notes reranked'},{x:'notes reranked',xmin:3,xmax:20,ymin:.8,ymax:1,h:230})
    }
    paint()
  }
  Kit.add('reranking',4,watch,tryIt);SCENES.reranking.math={hybrid,rerank,mrr,place}
  document.head?.insertAdjacentHTML('beforeend',`<style>
.rr-grid{display:grid;grid-template-columns:repeat(7,minmax(0,46px));gap:8px;justify-content:center;margin-top:8px}
.rr-grid i{aspect-ratio:1;border:1.4px solid var(--line);border-radius:7px;display:grid;place-items:center;font-style:normal;font-size:15px;font-weight:700}
.rr-grid i.rr-on{border-color:var(--c2);background:color-mix(in srgb,var(--c2) 38%,var(--panel))}
.lesson .k-box p.rr-mid{text-align:center}
.lesson .rr-list{list-style:none;padding:0;margin:8px 0 0}
.lesson .rr-list li{display:grid;grid-template-columns:26px minmax(0,1fr) auto;gap:8px;max-width:none;margin:0 0 4px;padding:5px 10px;border:1.4px solid var(--line);border-radius:7px;font-size:16px;line-height:1.35}
.lesson .rr-list li.rr-rel{border-color:var(--c6);background:color-mix(in srgb,var(--c6) 20%,transparent);font-weight:650}
.rr-list em{font-style:normal;color:var(--soft)}.rr-list strong{font-variant-numeric:tabular-nums}
.lesson .rr-list li.rr-out{opacity:.6}
.lesson .rr-list li.rr-cut{margin-bottom:17px;position:relative}.rr-cut:after{content:"";position:absolute;left:0;right:0;bottom:-11px;border-top:2px dashed var(--act)}
</style>`)
})()
