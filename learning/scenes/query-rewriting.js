// Fixing bad questions: the same search with three different query texts. Queries, ranks and scores are recorded in data/ch5.js.
(()=>{
  const METHODS=['Original question','Rewritten question','Pretend answer (HyDE)']
  const query=(c,m)=>[c.q,c.rw,c.hyde][m]
  const nth=n=>n+(n%10===1&&n!==11?'st':n%10===2&&n!==12?'nd':n%10===3&&n!==13?'rd':'th')

  const watch=root=>{
    const D=CH5,c=D.rewrite[1],title=id=>D.docs.find(d=>d.id===id).title,items={}
    c.top.forEach(t=>t.forEach(([id])=>items[id]={t:title(id),c:id===c.rel?6:10,s:id===c.rel?'the right note':''}))
    const step=(m,head,sum)=>{
      const order=c.top[m].map(x=>x[0]),score=Object.fromEntries(c.top[m])
      if(!order.includes(c.rel)){order.push(c.rel);score[c.rel]=nth(c.rank[m])}
      return{order,score,head,sum,line:4,max:1,dp:3,mark:{[c.rel]:c.rank[m]>4?'bad':'ok'}}
    }
    const a=step(0,`Searching with: “${c.q}”`,`The right note came ${nth(c.rank[0])}. That’s outside the top 4 recorded, above the line.`)
    const b={...step(1,`Searching with: “${c.rw}”`,`The right note is now ${nth(c.rank[1])}.`),from:a.order}
    const h={...step(2,`Searching with a pretend answer: “${c.hyde}”`,`The right note is ${nth(c.rank[2])}. The pretend answer is not from the handbook.`),from:b.order}
    const rank=Kit.rank({note:`Recorded. The chat so far: ${c.hist}`,items,steps:[a,b,h]})
    const flow=Kit.flow({note:'What goes to the final prompt. The note titles are from the recorded search.',h:290,mh:420,
      nodes:{
        fake:{at:[1,30,24],m:[2,24,42],t:'Pretend answer',s:'used to search, then dropped',c:8,k:'doc'},
        found:{at:[1,180,24],m:[54,24,42],t:'Notes it found',s:c.top[2].slice(0,3).map(x=>title(x[0]).replace('Battery ','')).join(', ')+' …',c:6,k:'db'},
        prompt:{at:[39,106,23],m:[2,210,42],t:'Final prompt',s:'notes and the question',c:3},
        model:{at:[75,106,21],m:[54,320,42],t:'Model',s:'answers',c:2}
      },
      links:[['found','prompt'],['fake','prompt'],['prompt','model']],
      steps:[{dim:['fake'],cut:[['fake','prompt']],mark:{fake:['bad',.2]},say:{fake:['thrown away',.2]},hot:['found','prompt'],
        send:[{a:'found',b:'prompt',t:'notes',from:.15,to:.55},{a:'prompt',b:'model',t:'prompt',from:.6,to:.95}]}]})
    return Kit.mix([[rank,0],[rank,1],[rank,2],[flow,0]])(root)
  }

  function tryIt(root){
    const D=CH5,u=Kit.ui(root,'Recorded: the rewrites, pretend answers, scores and places. The shop and handbook are invented.')
    let at=1
    u.choice('Question',D.rewrite.map((c,i)=>[i,c.q]),at,v=>{at=v;paint()})
    const out=u.live()
    function paint(){
      const c=D.rewrite[at],doc=id=>D.docs.find(d=>d.id===id),r=c.rank
      const cols=METHODS.map((name,m)=>{
        const inTop=c.top[m].some(x=>x[0]===c.rel)
        return`<div>${Kit.card(`${name}: searched with`,`“${query(c,m)}”`,{c:m===2?7:m?3:10})}<p><b>Right note: ${nth(r[m])}${inTop?'':', not in the top four'}</b></p>`
          +c.top[m].map(([id,s])=>Kit.bar(`${id===c.rel?'✓ ':''}${doc(id).title}`,s,1,s.toFixed(3),id===c.rel?6:10)).join('')+'</div>'
      }).join('')
      const word=m=>r[m]<r[0]?`moved it up to ${nth(r[m])}`:r[m]>r[0]?`moved it down to ${nth(r[m])}`:`left it ${nth(r[m])}`
      out.innerHTML=Kit.card(c.hist?'The chat so far':'No chat before this question',c.hist||'The customer’s first message.',{c:5})
        +`<p><b>With the original question the right note, ${Kit.esc(doc(c.rel).title)}, came ${nth(r[0])}. The rewrite ${word(1)}. The pretend answer ${word(2)}.</b></p>`
        +(at===0?'<p>This pretend answer says the shop doesn’t deliver that far. The handbook says it does, for 35. It still found the delivery note, so never show it to the customer.</p>':'')
        +`<div class="k-two qr-three">${cols}</div>`
    }
    paint()
  }
  Kit.add('query-rewriting',4,watch,tryIt);SCENES['query-rewriting'].math={query,nth}
  document.head?.insertAdjacentHTML('beforeend','<style>.qr-three{grid-template-columns:repeat(auto-fit,minmax(min(100%,180px),1fr))}</style>')
})()
