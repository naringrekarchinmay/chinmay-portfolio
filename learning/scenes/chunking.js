// Chunk size on one handbook page. Similarity scores and answers are recorded in data/ch5.js.
(()=>{
  // Ranges [from,to) of each chunk, as in the lesson's example: each starts size-overlap after the last.
  const chunk=(n,size,overlap=0)=>{
    const out=[]
    for(let a=0;a<n;a+=size-overlap){out.push([a,Math.min(n,a+size)]);if(a+size>=n)break}
    return out
  }
  const best=list=>list.reduce((b,x,i)=>x[2]>list[b][2]?i:b,0)
  const SECTIONS=[[0,7,'Warranty',3],[7,11,'Winter riding',6],[11,14,'Motor',7]]
  const parent=i=>SECTIONS.find(s=>i>=s[0]&&i<s[1])
  const colour=i=>parent(i)[3]
  const key=`<p class="ch-key">${SECTIONS.map(s=>Kit.pill(s[2],s[3])).join('')}</p>`

  // The page as 14 bars, one per sentence, boxed into chunks.
  function strip(D,groups,{hot=[],dim,outline}={}){
    return`<div class="ch-page">${groups.map(([a,b,label],g)=>`<div class="ch-chunk ${hot.includes(g)?'ch-hot':''} ${dim&&!hot.includes(g)?'k-dim':''} ${outline&&a>=outline[0]&&b<=outline[1]?'ch-par':''}"><div>${D.page.slice(a,b).map((t,i)=>`<i style="--c:var(--c${colour(a+i)});width:${25+t.length}%"></i>`).join('')}</div><b>${label||''}</b></div>`).join('')}</div>`
  }
  const watch=root=>{
    let cancel=()=>{}
    function draw(s,k){
      const D=CH5.chunk,sz=n=>D.sizes[n].map(c=>[c[0],c[1],c[2].toFixed(3)]),it=t=>Kit.esc(t).replace(/^It\b/,'<u>It</u>')
      let page,card,sum
      if(s===0){page=strip(D,sz(14),{hot:k>.5?[0]:[]});card=Kit.card('One vector for the whole page','Warranty, winter riding and motor care are all averaged into the same 768 numbers.',{c:5})+Kit.bar('Similarity to the question',D.sizes[14][0][2]*k,1,D.sizes[14][0][2].toFixed(3),5);sum='Nothing in it stands out.'}
      else if(s===1){const b=best(D.sizes[1]);page=strip(D,sz(1),{hot:k>.4?[b]:[],dim:k>.4})
        card=`<div class="k-say" style="--c:var(--c3)"><b>Best single sentence, ${D.sizes[1][b][2].toFixed(3)}</b><span class="ch-big">${it(D.ctx.sent)}</span></div>`+(k>.7?Kit.card('Asked how long the warranty is, with only this note',D.answers.one,{c:8,mark:'bad'}):'');sum='It finds well, but what is “it”?'}
      else if(s===2){page=strip(D,[[0,1],[1,4],[4,14]],{hot:[1],dim:k>.4})
        card=Kit.card('Sentences 2 to 4, picked by hand',D.page.slice(1,4).join(' '),{c:6})+(k>.6?Kit.card('The same question, with this note',D.answers.three,{c:6,mark:'ok'}):'');sum='“It” now has something to point to.'}
      else{page=strip(D,sz(1),{hot:[3],outline:k>.35?[0,7]:null})
        card=Kit.card('Repair 1: search small, send the parent','Match the one sentence, then give the model its whole warranty section.',{c:3})+(k>.55?Kit.card('Repair 2: add a line of context, then embed',D.ctx.prefix+D.ctx.sent,{c:5})+Kit.bar('Alone',D.ctx.plain,1,D.ctx.plain.toFixed(3),3)+Kit.bar('With the line',D.ctx.with,1,D.ctx.with.toFixed(3),6):'');sum='Keep the search sharp and the meaning whole.'}
      root.innerHTML=`<div class="k-box"><p class="k-note">An invented page, one bar per sentence. Question: “${Kit.esc(D.q)}”</p>${key}<div class="k-two"><div>${page}</div><div>${card}</div></div><p class="k-sum ${k>=1?'':'k-ghost'}">${sum}</p></div>`
    }
    return{show(s,animate){cancel();cancel=()=>{};if(animate)cancel=Core.tween(2200,e=>draw(s,1-Math.cbrt(1-e)));else draw(s,1)},destroy(){cancel()}}
  }

  const SIZES=[1,3,7,14]
  const SAY={1:'Sharp: the sentence about water wins. But it starts with “It”, so it no longer says what isn’t covered.',
    3:'The winner has the water sentence, but the sentence with “two-year battery warranty” is in the chunk before. How you cut decides what stays together.',
    7:'The warranty facts are all in one chunk. It also carries claims and loan batteries, and its score is lower.',
    14:'One blurry chunk. It “wins” only because there’s nothing else to pick.'}
  function tryIt(root){
    const D=CH5.chunk,u=Kit.ui(root,`Invented page, real similarity scores (nomic-embed-text). Question: “${CH5.chunk.q}”`)
    let size=1,overlap=false,small=false,ctx=false
    u.slider('Sentences per chunk',{min:0,max:3,value:0,fmt:i=>String(SIZES[i])},v=>{size=SIZES[v];paint()})
    const row=u.row()
    u.toggle('Overlap by one sentence',false,v=>{overlap=v;paint()},row)
    u.toggle('Search small, send the parent',false,v=>{small=v;paint()},row)
    u.toggle('Add a context line to the water sentence',false,v=>{ctx=v;paint()},row)
    const out=u.live()
    function paint(){
      const scored=D.sizes[size],b=best(scored),lap=overlap&&size>1&&size<14,list=chunk(D.page.length,size,lap?1:0),lo=.4,hi=.8
      let h=`<p><b>${lap?'Without overlap, the best':'Best'} match: chunk ${b+1} of ${scored.length}, similarity ${scored[b][2].toFixed(3)}.</b> ${Kit.esc(SAY[size])}</p>`
      if(overlap)h+=`<p>${lap?`With overlap there are ${list.length} chunks, and each dashed sentence sits in two of them. No scores were recorded for overlapped chunks, so none are shown below.`:size===1?'The overlap has to be smaller than the chunk, so one-sentence chunks can’t overlap.':'With one chunk there is nothing to overlap.'}</p>`
      if(ctx)h+=Kit.card('Embedded with a line of context',D.ctx.prefix+D.ctx.sent,{c:5})+Kit.bar('Sentence alone',D.ctx.plain,1,D.ctx.plain.toFixed(3),3)+Kit.bar('With the context line',D.ctx.with,1,D.ctx.with.toFixed(3),6)
      if(small){const[a,z]=scored[b],s=size===14?[0,14,'whole page']:parent(a)
        h+=Kit.card(`What the model would receive: the ${s[2]==='whole page'?'whole page':s[2]+' section'} (sections marked by us)`,D.page.slice(s[0],s[1]).join(' '),{c:3})}
      h+=key+list.map(([a,z],i)=>{const sc=lap?null:scored[i][2],top=!lap&&i===b,shade=lap?0:Math.round(Math.max(0,Math.min(1,(sc-lo)/(hi-lo)))*45)
        const twice=j=>list.filter(c=>j>=c[0]&&j<c[1]).length>1
        return`<div class="ch-card ${top?'ch-best':''}" style="background:color-mix(in srgb,var(--act) ${shade}%,var(--panel))"><p class="ch-score"><b>Chunk ${i+1}</b><b>${lap?'no score':sc.toFixed(3)+(top?' · best':'')}</b></p><p>${D.page.slice(a,z).map((t,j)=>`<span class="ch-s ${twice(a+j)?'ch-rep':''}" style="--c:var(--c${colour(a+j)})">${Kit.esc(t)}</span>`).join(' ')}</p></div>`}).join('')
      h+=`<h3 class="k-h">Recorded answers: how long is the warranty, and does it cover water?</h3><div class="k-two">${Kit.card('Given only the water sentence',D.answers.one,{c:8,mark:'bad'})}${Kit.card('Given sentences 2 to 4 (picked by hand, not a slider chunk)',D.answers.three,{c:6,mark:'ok'})}</div>`
      out.innerHTML=h
    }
    paint()
  }
  Kit.add('chunking',4,watch,tryIt);SCENES.chunking.math={chunk,best}
  document.head?.insertAdjacentHTML('beforeend',`<style>
.lesson .ch-key{text-align:center;margin-bottom:10px}
.ch-page{min-height:250px}
.ch-chunk{display:flex;align-items:center;gap:10px;border:1.4px solid #46507a;border-radius:6px;padding:2px 8px;margin-bottom:3px;transition:opacity .3s}
.ch-chunk>div{flex:1;min-width:0}.ch-chunk>b{font-size:15px;line-height:1.1;font-variant-numeric:tabular-nums;min-width:3.2em;text-align:right}
.ch-chunk i{display:block;height:8px;margin:4px 0;border-radius:3px;background:var(--c);max-width:100%}
.ch-hot{border-color:var(--act);background:rgba(255,196,107,.18)}.ch-par{border-color:var(--c3);border-width:1.4px 4px}
.ch-big{font-size:19px;font-weight:650}.ch-big u{text-decoration-color:var(--c8);text-decoration-thickness:3px;text-underline-offset:4px}
.ch-card{border:1.4px solid #46507a;border-radius:9px;padding:8px 12px;margin-top:8px}.ch-best{border:2.5px solid var(--act)}
.lesson .ch-score{display:flex;justify-content:space-between;gap:10px;font-size:15px}
.ch-s{border-bottom:3px solid var(--c)}.ch-rep{border:1.4px dashed var(--text);border-radius:4px;padding:0 3px}
</style>`)
})()
