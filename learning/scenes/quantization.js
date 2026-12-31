// Shrinking a model: rounding numbers to a short list. Part B and the last step are real results (data/ch10.js).
(()=>{
  // One scale for the group; every number becomes a whole number from -top to top.
  function quantize(group,bits){
    const top=2**(bits-1)-1,scale=Math.max(...group.map(Math.abs))/top||1
    const codes=group.map(x=>Math.max(-top,Math.min(top,Math.round(x/scale)))+0)
    return{top,scale,codes,back:codes.map(q=>q*scale)}
  }
  const meanError=(groups,bits)=>{const e=groups.flatMap(g=>{const b=quantize(g,bits).back;return g.map((x,i)=>Math.abs(x-b[i]))});return e.reduce((a,b)=>a+b,0)/e.length}
  // Gigabytes: parameters in billions × bits, plus a made-up 15% and 1 GB of working space.
  const need=(params,bits)=>{const weights=params*bits/8;return{weights,total:weights*1.15+1}}
  function sample(seed=5){const R=Kit.rng(seed);return Array.from({length:4},(_,g)=>Array.from({length:8},()=>+((R()+R()+R()-1.5)*[.6,1,.3,.8][g]).toFixed(3)))}

  const esc=Kit.esc,f=v=>(v<0?'−':'')+Math.abs(v).toFixed(3),int=v=>(v<0?'−':'')+Math.abs(v)
  const mb=b=>Math.round(b/1e6).toLocaleString('en-US')
  let styled=false
  function style(){if(styled)return;styled=true
    document.head.insertAdjacentHTML('beforeend',`<style>.qz-grid{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:6px}
.qz-grid span{border:1.4px solid var(--c);background:color-mix(in srgb,var(--c) 22%,var(--panel));border-radius:6px;padding:8px 2px;text-align:center;font-family:var(--mono);font-size:15px;line-height:1.3}
@media(min-width:601px){.qz-grid{grid-template-columns:repeat(8,minmax(0,1fr))}}
.qz-line{position:relative;height:56px;margin:0 9px}
.qz-line s{position:absolute;left:-9px;right:-9px;top:36px;border-top:1.4px solid #5a648c}
.qz-line u{position:absolute;top:28px;height:17px;border-left:1.4px solid var(--soft)}
.qz-line i,.qz-line b{position:absolute;width:12px;height:12px;margin-left:-6px;border-radius:50%}
.qz-line i{top:6px;border:1.6px solid var(--c7)}.qz-line b{background:var(--c6)}
.qz-row{display:grid;grid-template-columns:76px minmax(0,1fr) minmax(0,1fr);gap:6px 12px;align-items:center;margin-top:10px;font-size:15px;line-height:1.3}
.qz-row b{font-size:15px}.qz-bar{display:grid;gap:2px}.qz-bar i{height:12px;min-width:2px;border-radius:3px;border:1.4px solid var(--c);background:color-mix(in srgb,var(--c) 45%,transparent)}
.lesson .k-box p.qz-lab{font-size:16px;font-weight:650;margin:14px 0 6px}.lesson .k-box p.qz-lab:first-child{margin-top:0}
.qz-say{max-height:220px;overflow:auto}</style>`)}

  // A number line: hollow dots are the real values, ticks are the short list, green dots are what is kept. g: how far they've moved.
  function line(group,bits,g=1){
    const q=quantize(group,bits),lim=Math.max(...group.map(Math.abs)),pc=x=>((x/lim+1)*50).toFixed(2)+'%'
    const ticks=Array.from({length:2*q.top+1},(_,i)=>`<u style="left:${pc((i-q.top)*q.scale)};${q.top>20?'opacity:.45':''}"></u>`).join('')
    return`<div class="qz-line" role="img" aria-label="${2*q.top+1} allowed values"><s></s>${ticks}${group.map((x,i)=>`<i style="left:${pc(x)}"></i><b style="left:${pc(x+(q.back[i]-x)*g)};top:${(6+24*g).toFixed(1)}px"></b>`).join('')}</div>`
  }
  const cells=(a,c)=>`<div class="qz-grid">${a.map(t=>`<span style="--c:var(--c${c})">${t}</span>`).join('')}</div>`

  // Perplexity and file size for the five real files.
  function results(k){
    const Q=CH10.quant,big=Q[0],worst=Math.max(...Q.map(x=>x.ppl))
    return`<div class="qz-row"><span></span><b>File size, MB</b><b>Perplexity (lower is better)</b></div>`+Q.map((x,i)=>{const g=Kit.clamp(k*3-i*.45)
      return`<div class="qz-row" style="opacity:${g?1:0}"><b>${esc(x.q)}</b><span class="qz-bar" style="--c:var(--c1)">${mb(x.bytes)}<i style="width:${(x.bytes/big.bytes*100*g).toFixed(1)}%"></i></span><span class="qz-bar" style="--c:var(--c${x.ppl>20?8:x.ppl>16?7:6})">${x.ppl.toFixed(2)}<i style="width:${(x.ppl/worst*100*g).toFixed(1)}%"></i></span></div>`}).join('')
  }

  function watch(root){
    style()
    root.innerHTML='<div class="k-box"><p class="k-note"></p><div></div></div>'
    const note=root.querySelector('.k-note'),box=note.nextElementSibling,G=sample()
    let step=0,shown=1,cancel=()=>{}
    function draw(k){
      shown=k
      note.textContent=step===3?'Real: Qwen3.5 0.8B at five sizes, made with llama.cpp. Perplexity on the opening of one book.':'Made-up numbers, to show the idea. Real formats round in cleverer ways.'
      const g=G[0],lab=t=>`<p class="qz-lab">${t}</p>`
      let h=''
      if(step===0)h=lab('A few of a model’s billions of numbers')+`<div class="qz-grid">${G.flat().slice(0,24).map((v,i)=>`<span style="--c:var(--c1);opacity:${Kit.clamp(k*30-i)}">${f(v)}</span>`).join('')}</div><p class="k-sum ${k<1?'k-ghost':''}">16 bits each. A billion of them is 2 GB.</p>`
      else if(step===1){
        const q=quantize(g,4),m=Kit.clamp(k*1.8-.3)
        h=lab('One group of 8, and a short list of 15 values')+line(g,4,m)+lab(`Kept: 8 small whole numbers, and one scale (${q.scale.toFixed(3)})`)+`<div style="opacity:${k>.7?1:0}">${cells(q.codes.map(int),6)}</div>`
          +`<p class="k-sum ${k<1?'k-ghost':''}">Each value moves to the nearest mark.</p>`
      }else if(step===2)h=[[8,'8 bits: 255 values to choose from'],[4,'4 bits: 15 values'],[2,'2 bits: 3 values']].map(([b,t],i)=>`<div style="opacity:${k*3>i?1:0}">${lab(t)}${line(g,b,Kit.clamp(k*3-i))}</div>`).join('')
      else h=results(k)+`<p class="k-sum ${k<1?'k-ghost':''}">For this model, much smaller cost little, until it suddenly cost everything.</p>`
      box.innerHTML=h
    }
    const calm=()=>{if(Core.calm()){cancel();draw(1)}}
    addEventListener('motionchange',calm)
    const ro=new ResizeObserver(()=>draw(shown));ro.observe(root)
    return{
      show(s,animate){cancel();cancel=()=>{};step=s;if(animate)cancel=Core.tween(2200,e=>draw(1-Math.cbrt(1-e)));else draw(1)},
      destroy(){cancel();ro.disconnect();removeEventListener('motionchange',calm)}}
  }

  function tryIt(root){
    style()
    const u=Kit.ui(root)
    u.head('A. Round 32 numbers yourself')
    u.div('k-note').textContent='Made-up numbers in 4 groups of 8. Each group gets its own scale.'
    const G=sample();let bits=4,group=0
    u.slider('Bits for each number',{min:2,max:8,value:bits},v=>{bits=v;round()})
    u.choice('Group to look at',G.map((_,i)=>[i,'Group '+(i+1)]),0,v=>{group=v;round()})
    const a=u.live()
    function round(){
      const q=quantize(G[group],bits),err=meanError(G,bits)
      a.innerHTML=line(G[group],bits)+`<p class="k-note">Hollow: the real number. Green: where it lands. Ticks: the ${2*q.top+1} values allowed.</p>`
        +Kit.table(['Real','Stored','Read back'],G[group].map((x,i)=>[f(x),int(q.codes[i]),f(q.back[i])]))
        +`<p>Scale for this group: <b>${q.scale.toFixed(4)}</b>. Read back = stored × scale.</p>`
        +Kit.bar(`Average error over all 32 numbers, at ${bits} bits`,err,meanError(G,2),err.toFixed(4),bits<4?8:bits<6?7:6)
    }
    round()
    u.head('B. Five real sizes of one model')
    u.div('k-note').textContent='Qwen3.5 0.8B under llama.cpp on an Apple M4. Speed is one short test on a busy laptop, so it’s rough.'
    let pick=2,ask=0
    u.choice('Size',CH10.quant.map((x,i)=>[i,x.q]),2,v=>{pick=v;real()})
    u.choice('Question',CH10.asks.map((t,i)=>[i,t]),0,v=>{ask=v;real()})
    const b=u.live()
    function real(){
      const x=CH10.quant[pick],base=CH10.quant[0],same=x.out[ask]===base.out[ask]
      const side=(m,c)=>`<div>${Kit.table(['',m.q],[['File size',mb(m.bytes)+' MB'],['Perplexity',m.ppl.toFixed(2)],['Tokens a second',String(m.tps)]])}<div class="k-say qz-say" style="--c:var(--c${c})" tabindex="0"><b>${esc(m.q)} replied</b><span>${esc(m.out[ask])}</span></div></div>`
      b.innerHTML=`<div class="k-two">${side(x,pick===4?8:pick===3?7:6)}${side(base,1)}</div>`
        +`<p>${esc(x.q)} is <b>${Math.round(x.bytes/base.bytes*100)}%</b> of the size of BF16. ${pick===0?'This is the file the others were made from.':same?'On this question it wrote exactly the same text.':'On this question its text differs.'}${ask===1?' The right answer is 24. All five sizes get it wrong, so this tiny model can’t do the sum at any size.':''}</p>`
    }
    real()
    u.head('C. Will it fit?')
    u.div('k-note').textContent='Weights are parameters × bits. The working space (15% more, plus 1 GB) is made up.'
    let params=8,size=16
    u.slider('Parameters',{min:1,max:400,value:params,fmt:v=>v+' billion'},v=>{params=v;room()})
    u.slider('Bits for each number',{min:2,max:16,value:size},v=>{size=v;room()})
    const c=u.live()
    function room(){
      const n=need(params,size),show=v=>v<10?v.toFixed(1):String(Math.round(v))
      c.innerHTML=`<p>Weights <b>${show(n.weights)} GB</b>, about <b>${show(n.total)} GB</b> in use.</p>`+[8,16,24,80].map(m=>Kit.bar(`${m} GB of memory: ${n.total<=m?'fits':'does not fit'}`,n.total,m,`${show(n.total)} of ${m}`,n.total<=m?6:8)).join('')
    }
    room()
  }
  Kit.add('quantization',4,watch,tryIt);SCENES.quantization.math={quantize,meanError,need,sample}
})()
