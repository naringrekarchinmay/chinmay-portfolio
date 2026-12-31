// Semantic caching: reuse an answer when a new question means the same. Similarities are real, from data/ch9.js.
(()=>{
  const PT={
    a:{x:12,y:18,t:'“How long to return?”',c:6},b:{x:36,y:38,t:'“Return time limit?”',k:'q'},
    r:{x:12,y:64,t:'“Ride in rain?”',c:6},n:{x:36,y:84,t:'“Not ride in rain?”',k:'q'}
  }
  const note='The similarity numbers are real (nomic-embed-text). The positions are drawn by hand.'
  const map=Kit.map({note,h:260,mh:260,points:PT,steps:[
    {hide:['r','n'],hot:['b'],sum:'Exact cache: the words differ, so it’s a miss'},
    {hide:['r','n'],lines:[['b','a']],hot:['b'],sum:'Similarity 0.944: close enough, reuse the answer'},
    {dim:['a','b'],lines:[['n','r']],hot:['n','r'],sum:'0.952, the highest of all 12 pairs. Opposite answers.'}
  ]})
  const gates=Kit.script({note:'An invented request passing through a careful cache.',steps:[{lines:[
    {who:'Question',t:'A new question arrives. Is a wrong answer harmless here? Personal or live answers skip the cache.',c:10},
    {who:'Strict limit',t:'Is a stored question very close in meaning?',c:7},
    {who:'Check',t:'Do numbers, days, codes and “not” match?',c:3},
    {who:'Reuse',t:'Only now send the stored answer. Anything else goes to the model.',c:6,mark:'ok'}
  ],sum:'Any “no” sends the question to the model'}]})
  const watch=Kit.mix([[map,0],[map,1],[map,2],[gates,0]])

  // Words that change the answer: numbers and codes, days, and negation.
  const keys=q=>(q.toLowerCase().match(/[a-z]*-?\d+|\b(mon|tues|wednes|thurs|fri|satur|sun)day\b|\bnot\b|\bno\b|\bnever\b|n['’]t\b/g)||[]).sort().join(' ')
  const sameKeys=p=>keys(p.a)===keys(p.b)
  function judge(pairs,limit,check){
    const rows=[...pairs].sort((x,y)=>y.cos-x.cos).map(p=>{
      const blocked=check&&!sameKeys(p),reuse=p.cos>=limit&&!blocked
      return{...p,blocked,reuse,kind:reuse?(p.same?'right reuse':'wrong reuse'):(p.same?'missed reuse':'right miss')}
    })
    const n=k=>rows.filter(r=>r.kind===k).length
    return{rows,right:n('right reuse'),wrong:n('wrong reuse'),missed:n('missed reuse'),miss:n('right miss')}
  }

  function tryIt(root){
    const u=Kit.ui(root,'12 question pairs with real similarity scores. Whether one answer serves both is our judgement.')
    let limit=.85,check=false
    u.slider('Threshold: reuse if similarity is at least',{min:.7,max:1,step:.005,value:limit,fmt:v=>v.toFixed(3)},v=>{limit=v;paint()})
    u.toggle('Check: numbers, days, codes and not must match',false,v=>{check=v;paint()})
    const out=u.live()
    const C={'right reuse':6,'wrong reuse':8,'missed reuse':7,'right miss':1}
    function paint(){
      const r=judge(CH9.pairs,limit,check),all=judge(CH9.pairs,0,check)
      const bad=Math.max(...all.rows.filter(x=>!x.same&&!x.blocked).map(x=>x.cos)),good=Math.min(...all.rows.filter(x=>x.same).map(x=>x.cos))
      const above=all.rows.filter(x=>x.same&&x.cos>bad).length
      const say=check?`The check blocks rain or not rain, Saturday or Sunday, and E-204 or E-240. It can’t see full or basic service, winter or summer, bike or helmet. A threshold above ${bad.toFixed(3)} now reuses ${above} of the 6 good pairs with no wrong reuse, on these 12 pairs only.`
        :`No threshold separates them: the highest wrong pair (${bad.toFixed(3)}) is above every right one, and the lowest right pair is ${good.toFixed(3)}. A threshold that blocks every wrong reuse blocks every right one too.`
      const row=x=>[{html:`${Kit.esc(x.a)}<br>${Kit.esc(x.b)}`},{html:`${x.cos.toFixed(3)}<br><span style="white-space:nowrap">${Kit.pill(x.kind,C[x.kind])}</span>${x.blocked&&x.cos>=limit?'<br>blocked by the check':''}`}]
      const rows=r.rows.map(row),at=r.rows.filter(x=>x.cos>=limit).length
      rows.splice(at,0,[{html:`<b>Threshold ${limit.toFixed(3)}</b>: pairs above this line are close enough`},''])
      out.innerHTML=`<div class="k-two">${Kit.card('Right reuse',String(r.right),{c:6,mark:'ok'})}${Kit.card('Wrong reuse',String(r.wrong),{c:8,mark:r.wrong?'bad':'ok'})}${Kit.card('Missed reuse',String(r.missed),{c:7})}${Kit.card('Right miss',String(r.miss),{c:1})}</div>`
        +`<p>${say}</p>`+Kit.table(['Stored question and new question','Score and result'],rows)
      out.querySelectorAll('tbody tr')[at].style.borderTop='3px dashed var(--act)'
    }
    paint()
  }
  Kit.add('semantic-cache',4,watch,tryIt);SCENES['semantic-cache'].math={keys,sameKeys,judge}
})()
