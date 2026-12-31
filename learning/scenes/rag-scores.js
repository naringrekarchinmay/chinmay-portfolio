// Scoring a RAG answer: four scores by counting hand-labelled pieces. Invented example; claim checks recorded in data/ch6.js.
(()=>{
  const esc=Kit.esc,RIGHT='d1'
  // support: the notes that state the claim.
  const CLAIMS={days:['You have 30 days to return it if you rode less than 50 km.',['d1']],receipt:['You need the receipt.',['d1','d2']],
    refund:['We refund the money within a week.',[]],service:['New bikes get a free check after six weeks.',['d10']]}
  function score(o){
    const found=['d2','d1','d10'].filter(id=>!(o.remove&&id===RIGHT)).concat(o.extra?['d8','d14']:[])
    const claims=(o.other?['service']:['days','receipt']).concat(o.claim?['refund']:[]).map(k=>({k,t:CLAIMS[k][0],ok:CLAIMS[k][1].some(n=>found.includes(n))}))
    const hit=found.includes(RIGHT)?1:0
    return{found,claims,recall:[hit,1],precision:[hit,found.length],faith:[claims.filter(c=>c.ok).length,claims.length],relevance:[o.other?0:1,1]}
  }
  const frac=([a,b])=>b?a/b:0,pct=x=>Math.round(frac(x)*100)+'%'
  const NAMES=[['recall','Context recall','Right note found'],['precision','Context precision','Found notes that are useful'],['faith','Faithfulness','Claims backed by the notes'],['relevance','Answer relevance','Answers the question']]

  const CSS=`<style>.rs-cols{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,190px),1fr));gap:10px}
.rs-col{border:1.4px solid var(--line);border-radius:10px;padding:9px;font-size:15px;line-height:1.35}
.rs-col.rs-hot{border:2.4px solid var(--act);background:rgba(255,196,107,.08)}
.rs-col>b{display:block;font-size:16px;margin-bottom:2px}
.rs-i{display:flex;justify-content:space-between;gap:8px;border:1.4px solid var(--c);background:color-mix(in srgb,var(--c) 14%,transparent);border-radius:7px;padding:7px 9px;margin-top:8px}
.rs-i em{font-style:normal;font-weight:800;color:var(--c);font-size:17px}
.rs-s{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,150px),1fr));gap:10px;margin-top:12px}
.rs-s div{border:1.4px solid var(--c);border-radius:9px;padding:8px 10px;text-align:center;font-size:15px;line-height:1.3;background:color-mix(in srgb,var(--c) 13%,transparent)}
.rs-s strong{display:block;font-size:30px;line-height:1.2}
.rs-go .rs-in{animation:rs-in .45s both;animation-delay:var(--d)}
@keyframes rs-in{from{opacity:0;transform:translateY(8px)}}</style>`
  const scores=(r,keys)=>`<div class="rs-s">${NAMES.filter(n=>keys.includes(n[0])).map(([k,t,w],i)=>`<div class="rs-in" style="--c:var(--c${frac(r[k])===1?6:frac(r[k])?7:8});--d:${.5+i*.25}s">${t}<strong>${r[k][0]} of ${r[k][1]}</strong>${w}</div>`).join('')}</div>`
  // marks: which column gets ticks.
  function parts(r,{notes,claims,hot=[]}={}){
    const d=CH6,item=(t,c,m,i)=>`<div class="rs-i rs-in" style="--c:var(--c${c});--d:${(i*.15).toFixed(2)}s"><span>${esc(t)}</span>${m?`<em>${m}</em>`:''}</div>`
    const col=(k,t,h)=>`<div class="rs-col ${hot.includes(k)?'rs-hot':''}"><b>${t}</b>${h}</div>`
    return`<div class="rs-cols">${col('q','Question',item('How long do I have to return a bike?',10,'',0))
      +col('n','Notes found',r.found.length?r.found.map((id,i)=>item(`${d.notes[id].title}, ${d.notes[id].year}`,notes?(id===RIGHT?6:8):5,notes?(id===RIGHT?'✓':'✕'):'',i)).join(''):'<p>Nothing</p>')
      +col('a','Answer',r.claims.map((c,i)=>item(c.t,claims?(c.ok?6:8):2,claims?(c.ok?'✓':'✕'):'',i)).join(''))}</div>`
  }
  function draw(s){
    const base=score({}),r=s>=2?score({claim:true}):base
    if(s===0)return parts(r,{hot:['n','a']})+'<p class="k-sum">Two places to go wrong: finding the notes, and writing from them.</p>'
    if(s===1)return parts(r,{notes:true,hot:['n']})+scores(r,['recall','precision'])
    if(s===2)return parts(r,{claims:true,hot:['a']})+scores(r,['faith'])
    const off=score({other:true})
    return parts(off,{hot:['q','a']})+scores(off,['faith','relevance'])+'<p class="k-sum">Backed by a note, but it answers something else.</p>'
  }
  const watch=root=>{
    const box=root.appendChild(document.createElement('div'));box.className='k-box'
    return{show(s,an){box.classList.toggle('rs-go',!!an&&!Core.calm());box.innerHTML=CSS+'<p class="k-note">Invented example: notes from our test set, answer written by us.</p>'+draw(s)},destroy(){}}
  }

  function tryIt(root){
    const d=CH6,u=Kit.ui(root,'Invented example. The scores are counted from our own labels, with no model. Break it and watch which score drops.')
    const o={},row=u.row()
    for(const[k,t]of[['remove','Remove the right note'],['extra','Add two unrelated notes'],['claim','Add an unsupported claim'],['other','Answer a different question']])u.toggle(t,false,v=>{o[k]=v;paint()},row)
    const css=u.div();css.innerHTML=CSS
    const out=u.live()
    function paint(){
      const r=score(o),fix=[]
      if(!r.recall[0])fix.push('The right note is missing: fix the search (retrieval). No prompt can fix that.')
      else if(frac(r.precision)<1)fix.push('The right note is there, among others that don’t help. To cut the noise, return fewer notes or rerank them.')
      if(frac(r.faith)<1)fix.push('A claim isn’t in the notes that were found: fix the prompt or the model.')
      if(!r.relevance[0])fix.push('The answer is about something else, even if it’s backed by a note: fix the prompt or the model.')
      out.innerHTML=parts(r,{notes:true,claims:true})+scores(r,NAMES.map(n=>n[0]))
        +`<p>${NAMES.map(([k,t])=>`${t} ${pct(r[k])}`).join(' · ')}</p>`+Kit.card('What to fix',fix.join('\n')||'Nothing. All four scores are full.',{c:fix.length?7:6})
    }
    paint()
    u.head('A model checking claims (recorded)')
    u.div().innerHTML=d.claims.map(c=>Kit.card(`“${c.q}” Notes: ${c.top.map(id=>d.notes[id].title).join(', ')}`,c.claims.map(([t,v])=>`${v==='yes'?'✓ yes':'✕ no'}: ${t}`).join('\n'),{c:5})).join('')
    const n=d.claims.reduce((s,c)=>s+c.claims.length,0)
    u.div('k-note').textContent=`The model was asked if the notes state each claim. All ${n} verdicts were right here, which is a tiny test. The answers were written by us.`
  }
  Kit.add('rag-scores',4,watch,tryIt);SCENES['rag-scores'].math={score,frac}
})()
