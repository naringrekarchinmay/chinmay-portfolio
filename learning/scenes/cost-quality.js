// Quality against cost and speed: real runs of the same 20 questions (data/ch6.js). Prices are made up.
(()=>{
  const label=m=>m.name+(m.think&&!/thinking/i.test(m.name)?' thinking':'')
  const short=m=>label(m).replace(', thinking',' thinking').replace('Qwen3.5','Qwen').replace('Gemma 4 E4B','Gemma 4')
  // a beats b: at least as good on both, and better on one.
  const beats=(a,b)=>a.right>=b.right&&a.s<=b.s&&(a.right>b.right||a.s<b.s)
  const frontier=list=>list.filter(m=>!list.some(o=>beats(o,m))).sort((a,b)=>a.s-b.s)
  // Dollars per 1,000 answers, from prices per million input and output tokens.
  const cost=(pin,pout,tokIn,tokOut)=>(pin*tokIn+pout*tokOut)/1000
  function judge(list,{min,wait,pin,pout,tokIn}){
    const rows=list.map(m=>{const c=cost(pin,pout,tokIn,m.out),why=[m.right<min?'too few right':'',m.s>wait?'too slow':''].filter(Boolean)
      return{m,cost:c,ok:!why.length,why:why.join(' and ')}})
    const pick=rows.filter(r=>r.ok).sort((a,b)=>a.cost-b.cost||a.m.s-b.m.s)[0]||null
    return{rows,pick}
  }

  // A very slow set-up would squash the rest, so anything far past the typical time is drawn at the right edge.
  const limit=list=>{const t=list.map(m=>m.s).sort((a,b)=>a-b);return t[(t.length-1)>>1]*4}
  function spec(){
    const M=CH6.models,F=frontier(M),ymin=Math.max(0,20-4*Math.ceil((21-Math.min(...M.map(m=>m.right)))/4)),near=M.filter(m=>m.s<=limit(M)),xmax=Math.ceil(Math.max(...near.map(m=>m.s))*1.7)
    const GOOD=18,best=F.find(m=>m.right>=GOOD)
    const X=m=>near.includes(m)?m.s:xmax*.97
    const mark=(m,c,t=short(m))=>({x:X(m),y:m.right,c,t:near.includes(m)||!t?t:`${t}: ${Math.round(m.s)} s, off scale`})
    const line={pts:F.map(m=>[X(m),m.right]),c:6,t:'frontier'}
    const out=M.filter(m=>!F.includes(m))
    return{note:'Real runs of the same 20 questions, marked by us. The laptop was busy, so times are rough.',x:'seconds per answer (lower is better)',y:'Answers right, out of 20',xmin:0,xmax,ymin,ymax:20,
      steps:[
        {marks:M.map(m=>mark(m,2)),sum:'Each set-up is one point. Up and left is better.'},
        {marks:M.map(m=>F.includes(m)?mark(m,6):mark(m,8,'✕ '+short(m))),sum:`Drop ${out.length}: each is beaten by one that is faster and gets more right.`},
        {marks:M.map(m=>mark(m,F.includes(m)?6:'#5a638c',F.includes(m)?short(m):'')),lines:[line],sum:'On the frontier, more right answers cost more time.'},
        {marks:M.map(m=>mark(m,m===best?7:'#5a638c',m===best?'pick: '+short(m):'')),lines:[line,{pts:[[0,GOOD],[xmax,GOOD]],c:7,dash:true,t:`good enough: ${GOOD} of 20`}],
          sum:best?`Need ${GOOD} right? ${label(best)} is the quickest that gets there.`:`Nothing reaches ${GOOD} right.`}
      ]}
  }
  const watch=root=>Kit.chart(spec())(root)

  function tryIt(root){
    const M=CH6.models,tokIn=CH6.runs.v2.reduce((s,r)=>s+r.in,0)/CH6.runs.v2.length
    const u=Kit.ui(root,'Scores, times and output tokens are real. The prices are made up: these models ran on one laptop.')
    let min=14,wait=2,pin=.2,pout=.8
    const top=Math.ceil(Math.max(3,...M.map(m=>m.s).filter(s=>s<=limit(M)))),usd=v=>'$'+v.toFixed(2)
    u.slider('Least acceptable score',{min:10,max:20,value:min,fmt:v=>v+' of 20'},v=>{min=v;paint()})
    u.slider('Longest wait you accept',{min:.5,max:top,step:.1,value:wait,fmt:v=>v.toFixed(1)+' s'},v=>{wait=v;paint()})
    u.slider('Made-up price per million input tokens',{min:.05,max:2,step:.05,value:pin,fmt:usd},v=>{pin=v;paint()})
    u.slider('Made-up price per million output tokens',{min:.05,max:4,step:.05,value:pout,fmt:usd},v=>{pout=v;paint()})
    const out=u.live()
    function paint(){
      const {rows,pick}=judge(M,{min,wait,pin,pout,tokIn}),money=c=>'$'+c.toFixed(3)
      const ok=rows.filter(r=>r.ok).map(r=>r.cost),close=ok.length>1&&Math.max(...ok)<Math.min(...ok)*1.05
      out.innerHTML=Kit.card(pick?`Pick: ${label(pick.m)}`:'Nothing fits',pick?`The cheapest set-up that passes: ${money(pick.cost)} per 1,000 answers, ${pick.m.right} of 20 right, ${pick.m.s} s.`
          :'No set-up is both good enough and fast enough. Lower the score, allow a longer wait, or find a better set-up.',{c:pick?6:8,mark:pick?'ok':'bad'})
        +(close?'<p>The allowed set-ups cost almost the same here, so your score and wait limits matter far more than the price.</p>':'')
        +rows.map(r=>Kit.card(label(r.m),`${r.m.right} of 20 right, ${r.m.s} s. ${r.ok?`${money(r.cost)} per 1,000 answers. ${pick&&r.m===pick.m?'Picked.':'Allowed, but not the cheapest.'}`:`Ruled out: ${r.why}.`}`,{c:r.ok?6:8,mark:r.ok?'ok':'bad'})).join('')
        +`<p>Cost counts about ${Math.round(tokIn)} input tokens per question (as counted by the 9B) plus each set-up’s own output tokens. Every set-up is charged the same two prices, so only the token counts change the cost.</p><p>A gap of one question out of 20 isn’t evidence that one set-up is better.</p>`
    }
    paint()
  }
  Kit.add('cost-quality',4,watch,tryIt);SCENES['cost-quality'].math={beats,frontier,cost,judge,label}
})()
