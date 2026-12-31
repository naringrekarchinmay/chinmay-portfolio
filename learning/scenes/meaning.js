// Meaning scene, on real Qwen3.5 9B input vectors (data/words.js).
(()=>{
  const CAT_ID=7993 // " cat", with its leading space, as the vectors were looked up
  const GROUPS={animals:['animals','var(--c6,#7ddc74)'],food:['food','var(--c7,#ffb454)'],transport:['transport','var(--c4,#5fa8ff)'],
    feelings:['feelings','var(--c8,#ff6f7d)'],royals:['people and royals','var(--c9,#c08bff)']}
  const esc=t=>Core.esc(t)
  const clamp=x=>Math.max(0,Math.min(1,x))
  const score=x=>x.toFixed(3)
  const degrees=c=>Math.round(Math.acos(Math.max(-1,Math.min(1,c)))*180/Math.PI)
  const index=w=>window.WORDS.words.findIndex(o=>o.w===w)
  // Every other word, most similar first: [index, score].
  const rank=i=>window.WORDS.cos[i].map((s,j)=>[j,s]).filter(([j])=>j!==i).sort((a,b)=>b[1]-a[1])
  // One word per grid cell, as close to its t-SNE spot as possible, so labels can never overlap.
  function layout(words,cols,rows,cw,ch){
    const want=words.map(o=>[o.x*(cols-1)*cw,o.y*(rows-1)*ch])
    const cells=Array.from({length:cols*rows},(_,n)=>[n%cols*cw,Math.floor(n/cols)*ch])
    const cost=(i,c)=>(want[i][0]-cells[c][0])**2+(want[i][1]-cells[c][1])**2
    const used=new Map(),at=[]
    words.forEach((_,i)=>{let best=-1;cells.forEach((_,c)=>{if(!used.has(c)&&(best<0||cost(i,c)<cost(i,best)))best=c});used.set(best,i);at[i]=best})
    for(let pass=0,moved=true;moved&&pass<40;pass++){moved=false
      words.forEach((_,i)=>cells.forEach((_,c)=>{
        const a=at[i],j=used.get(c);if(c===a)return
        const gain=cost(i,a)-cost(i,c)+(j===undefined?0:cost(j,c)-cost(j,a))
        if(gain<=1e-9)return
        at[i]=c;used.set(c,i)
        if(j===undefined)used.delete(a);else{at[j]=a;used.set(a,j)}
        moved=true}))
    }
    return at.map(c=>cells[c])
  }
  // Grid that fits a map this wide.
  const grid=width=>{const cols=Math.max(4,Math.min(8,Math.floor(width/78))),rows=cols<6?13:cols<8?10:9
    return{cols,rows,cw:width/cols,ch:48}}

  const CSS=`<style>
.mg-box{color:var(--text,#e9ecfa);max-width:720px;margin:auto}
.mg-box p{margin:0;max-width:none}
.mg-note{font-size:16px;color:var(--soft,#b9c1e0);line-height:1.45}
.mg-box .mg-note{margin:0 0 12px}
.mg-lookup{display:flex;flex-direction:column;align-items:center;gap:10px;text-align:center}
.mg-token{font-size:26px;font-weight:700;border:2px solid var(--c2,#a58bff);background:rgba(165,139,255,.18);border-radius:12px;padding:6px 26px}
.mg-token small{display:block;font-size:16px;font-weight:400;color:var(--soft,#b9c1e0)}
.mg-arrow{font-size:24px;line-height:1;color:var(--soft,#b9c1e0)}
.mg-table{width:100%;max-width:420px;padding:0 14px}
.mg-tr{display:grid;grid-template-columns:76px 1fr;align-items:center;gap:10px;height:30px;font-size:15px;color:var(--soft,#b9c1e0);font-variant-numeric:tabular-nums;text-align:right}
.mg-tr i{height:18px;border-radius:4px;border:1.4px solid #46507a;background:repeating-linear-gradient(90deg,rgba(122,167,255,.14) 0 12px,transparent 12px 15px)}
.mg-tr.mg-hit{color:var(--act,#ffc46b);font-weight:700}
.mg-hit i{border-color:var(--act,#ffc46b);background:repeating-linear-gradient(90deg,rgba(255,196,107,.6) 0 12px,transparent 12px 15px)}
.mg-nums{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:8px;width:100%;max-width:420px}
.mg-num{border:1.4px solid var(--c2,#a58bff);border-radius:10px;background:var(--panel,#141931);padding:6px 2px;font-weight:700;font-size:17px;font-variant-numeric:tabular-nums}
.mg-well{display:block;position:relative;height:64px}
.mg-well:before{content:"";position:absolute;left:12%;right:12%;top:32px;border-top:1.4px solid #46507a}
.mg-well i{position:absolute;left:34%;right:34%;border:1.4px solid;border-radius:3px}
.mg-legend{display:flex;flex-wrap:wrap;gap:4px 16px;margin:0 0 10px;font-size:16px}
.mg-legend span{display:inline-flex;align-items:center;gap:6px}
.mg-legend i{width:12px;height:12px;border-radius:3px}
.mg-frame{border:1px solid var(--line,#262d4d);border-radius:14px;background:#0f1430;padding:4px}
.mg-map{position:relative}
.mg-map svg{position:absolute;inset:0;width:100%;height:100%;pointer-events:none}
.mg-box .mg-word{position:absolute;height:44px;min-width:44px;padding:0 2px;margin:0;display:grid;place-items:center;border-radius:10px;border:1.4px solid var(--g);background:#161c38;color:var(--text,#e9ecfa);font-family:inherit;font-size:16px;font-weight:600;line-height:1}
.mg-box button.mg-word{cursor:pointer}
.mg-box .mg-word.mg-dim{color:#9aa3c7;border-color:#333a60;background:#121734;font-weight:500}
.mg-box .mg-word.mg-near{background:#2b2f55;border-width:2.5px}
.mg-box .mg-word.mg-sel{background:var(--act,#ffc46b);border-color:var(--act,#ffc46b);color:var(--act-ink,#1c1405);font-weight:700}
.mg-rows{margin:0;padding:0;list-style:none}
.mg-box .mg-rows li{display:grid;grid-template-columns:88px minmax(0,1fr) 56px;gap:10px;align-items:center;min-height:36px;margin:0;max-width:none;font-size:17px;font-variant-numeric:tabular-nums}
.mg-rows i{display:block;height:18px;border-radius:4px;border:1.4px solid var(--g,#8a93bd);position:relative;overflow:hidden}
.mg-rows i:before{content:"";position:absolute;inset:0;right:auto;width:var(--w);background:var(--g,#8a93bd);opacity:.65}
.mg-rows b{text-align:right}
.mg-rows .mg-ref{color:var(--soft,#b9c1e0);border-top:1px dashed #46507a;padding-top:4px}
.mg-dial{display:block;width:100%;max-width:380px;margin:auto;font-size:18px;font-weight:700}
.mg-big{text-align:center;font-size:20px;font-weight:700;line-height:1.5}
.mg-big .mg-note{font-weight:400}
.mg-h{font-size:19px;font-weight:700}
.mg-box .mg-h{margin:26px 0 8px}
.mg-pick{display:grid;grid-template-columns:1fr 1fr;gap:12px;margin:0 0 8px}
.mg-pick label{font-size:16px;color:var(--soft,#b9c1e0)}
.mg-pick select{display:block;width:100%;min-height:44px;border-radius:10px;border:1px solid var(--line,#262d4d);background:var(--panel,#141931);padding:6px 10px;color:var(--text,#e9ecfa);font-size:17px}
.mg-box button.mg-go{min-height:48px;padding:10px 18px;border:0;border-radius:10px;background:var(--act,#ffc46b);color:var(--act-ink,#1c1405);font:inherit;font-weight:700;cursor:pointer}
.mg-say{margin-top:10px}
.mg-box .mg-say p{margin:8px 0 0}
</style>`

  const legend=`<div class="mg-legend">${Object.values(GROUPS).map(([n,c])=>`<span><i style="background:${c}"></i>${n}</span>`).join('')}</div>`
  const bars=(list,max,k=1)=>`<ul class="mg-rows">${list.map((o,n)=>{const g=clamp(k*1.6-n*.1)
    return`<li class="${o.ref?'mg-ref':''}" style="--g:${o.c};--w:${(Math.max(0,o.s)/max*100*g).toFixed(1)}%"><span>${esc(o.w)}</span><i></i><b>${g?score(o.s):''}</b></li>`}).join('')}</ul>`
  const colour=i=>GROUPS[window.WORDS.words[i].g][1]
  const neighbours=(i,n)=>rank(i).slice(0,n).map(([j,s])=>({w:window.WORDS.words[j].w,s,c:colour(j)}))

  // Two arrows from one point at the true angle for their cosine. len scales the second arrow only.
  function dial(a,b,cos,{len=1,grow=1,random=false,colourB='var(--act,#ffc46b)'}={}){
    const O=[70,190],L=140
    const arrow=(deg,l,c,name,dash)=>{const r=deg*Math.PI/180,x=O[0]+l*Math.cos(r),y=O[1]-l*Math.sin(r)
      const head=[-1,1].map(s=>`${x-11*Math.cos(r+s*.45)},${y+11*Math.sin(r+s*.45)}`).join(' ')
      return`<line x1="${O[0]}" y1="${O[1]}" x2="${x}" y2="${y}" stroke="${c}" stroke-width="4" ${dash?'stroke-dasharray="6 5"':''}/><polygon points="${x},${y} ${head}" fill="${c}"/><text x="${deg<45?x+8:x}" y="${deg<45?y+6:y-10}" text-anchor="${deg<45?'start':'middle'}" fill="${c}">${esc(name)}</text>`}
    const deg=degrees(cos)*grow,r=34,end=[O[0]+r*Math.cos(deg*Math.PI/180),O[1]-r*Math.sin(deg*Math.PI/180)]
    return`<svg class="mg-dial" viewBox="0 0 300 208" role="img" aria-label="Arrows for ${esc(a)} and ${esc(b)}, ${degrees(cos)} degrees apart">
<path d="M${O[0]+r} ${O[1]}A${r} ${r} 0 0 0 ${end[0]} ${end[1]}" fill="none" stroke="#fff" stroke-width="2"/>
${random?arrow(degrees(.01),L,'#8a93bd','random token',true):''}${arrow(0,L,'var(--c2,#a58bff)',a)}${arrow(deg,L*len,colourB,b)}
<text x="${O[0]+40}" y="${O[1]-24}" fill="#fff">${Math.round(deg)}°</text></svg>`
  }

  function makeMap(host,tap){
    const words=window.WORDS.words,width=Math.max(280,host.clientWidth||600),g=grid(width),pos=layout(words,g.cols,g.rows,g.cw,g.ch),H=g.rows*g.ch
    const tag=tap?'button type="button" aria-pressed="false"':'span',end=tap?'button':'span'
    host.innerHTML=`<svg viewBox="0 0 ${width} ${H}" preserveAspectRatio="none" aria-hidden="true"></svg>`+words.map((o,i)=>`<${tag} class="mg-word" data-i="${i}" style="--g:${GROUPS[o.g][1]};left:${(pos[i][0]+2).toFixed(1)}px;top:${pos[i][1]+2}px;width:${(g.cw-4).toFixed(1)}px">${esc(o.w)}</${end}>`).join('')
    host.style.height=H+'px'
    return{els:[...host.querySelectorAll('.mg-word')],svg:host.querySelector('svg'),width,H,centre:i=>[pos[i][0]+g.cw/2,pos[i][1]+24],pos}
  }
  // Calls redraw when the width changes. Returns a cleanup.
  function onResize(el,redraw){
    if(!window.ResizeObserver)return()=>{}
    let w=el.clientWidth
    const o=new ResizeObserver(()=>{if(el.clientWidth&&el.clientWidth!==w){w=el.clientWidth;redraw()}});o.observe(el)
    return()=>o.disconnect()
  }

  function watch(root){
    root.innerHTML=CSS+`<div class="mg-box"></div>`
    const box=root.querySelector('.mg-box'),W=window.WORDS,cat=index('cat'),dog=index('dog')
    let step=0,last=1,cancel=()=>{},map=null
    function build(){
      if(step===0){
        const rows=[CAT_ID-2,CAT_ID-1,CAT_ID,CAT_ID+1,CAT_ID+2]
        box.innerHTML=`<div class="mg-lookup"><div class="mg-token">cat<small>token ID ${CAT_ID}</small></div><div class="mg-arrow" aria-hidden="true">↓</div>
<div class="mg-table"><p class="mg-note">The model’s table, one row per token</p>${rows.map(r=>`<div class="mg-tr${r===CAT_ID?' mg-hit':''}"><span>${r}</span><i></i></div>`).join('')}</div>
<div class="mg-arrow" aria-hidden="true">↓</div><div class="mg-nums">${W.words[cat].v.map(v=>`<div class="mg-num"><span class="mg-well"><i></i></span><span>${v.toFixed(4)}</span></div>`).join('')}</div>
<p class="mg-note">6 of 4,096 real numbers. 4,090 more follow.</p></div>`
      }else if(step===1){
        box.innerHTML=legend+`<div class="mg-frame"><div class="mg-map" role="img" aria-label="Map of 40 words. Words from the same group sit near each other."></div></div><p class="mg-note">A flattened picture of the real similarities. Distances between far groups mean little.</p>`
        map=makeMap(box.querySelector('.mg-map'))
      }else if(step===2){
        box.innerHTML=`<div class="mg-dialhost"></div><p class="mg-big"></p><p class="mg-note">Arrows drawn flat. The real ones point through 4,096 numbers; the angles are the real ones.</p>`
      }else{
        box.innerHTML=`<p class="mg-h">Closest to “cat” among the 40 words</p><div class="mg-list"></div>`
      }
    }
    function render(k){
      last=k
      if(step===0){
        box.querySelector('.mg-token').style.opacity=clamp(k*5)
        box.querySelector('.mg-hit').style.transform=`scale(${1+.07*clamp(k*3-.8)})`
        box.querySelectorAll('.mg-num').forEach((n,i)=>{
          const g=clamp((k-.45-i*.05)*4),v=W.words[cat].v[i],h=Math.abs(v)/.03*30*g,b=n.querySelector('.mg-well i')
          n.style.opacity=.15+.85*g
          b.style.cssText=`height:${Math.max(2,h).toFixed(1)}px;top:${(v<0?32:32-h).toFixed(1)}px;background:${v<0?'rgba(255,180,84,.55)':'rgba(122,167,255,.55)'};border-color:${v<0?'#ffb454':'#7aa7ff'}`
        })
      }else if(step===1){
        map.els.forEach((el,i)=>{
          const g=clamp((k-Math.floor(i/8)*.13-(i%8)*.01)/.41),// one group at a time
          e=g*g*(3-2*g),[x,y]=map.pos[i]
          el.style.transform=`translate(${((map.width/2-35-x)*(1-e)).toFixed(1)}px,${((map.H/2-22-y)*(1-e)).toFixed(1)}px)`
          el.style.opacity=clamp(g*3)
        })
      }else if(step===2){
        const stretch=1+.45*Math.sin(clamp((k-.45)/.55)*Math.PI),cos=W.cos[cat][dog]
        box.querySelector('.mg-dialhost').innerHTML=dial('cat','dog',cos,{grow:clamp(k/.4),len:.72*stretch,random:k>.4})
        box.querySelector('.mg-big').innerHTML=`cat · dog: ${score(cos)}<br><span class="mg-note">a random pair of tokens: about 0.01</span>`
      }else{
        box.querySelector('.mg-list').innerHTML=bars([...neighbours(cat,6),{w:'random pair',s:.01,c:'#8a93bd',ref:true}],rank(cat)[0][1],k)
      }
    }
    const stop=()=>{cancel();cancel=()=>{}}
    const calmed=()=>{if(Core.calm()){stop();render(1)}}
    addEventListener('motionchange',calmed)
    const off=onResize(root,()=>{if(step===1){stop();build();render(1)}})
    return{
      show(s,animate){stop();step=s;build();if(animate)cancel=Core.tween([2200,1900,2300,1400][s],render);else render(1)},
      destroy(){stop();off();removeEventListener('motionchange',calmed)}
    }
  }

  function tryIt(root){
    const W=window.WORDS,opts=sel=>W.words.map((o,i)=>`<option value="${i}"${o.w===sel?' selected':''}>${esc(o.w)}</option>`).join('')
    root.innerHTML=CSS+`<div class="mg-box"><p class="mg-note">Real vectors from Qwen3.5 9B. Tap a word to see its nearest neighbours. The map is a flattened picture, so judge by the scores.</p>
${legend}<div class="mg-frame"><div class="mg-map"></div></div><div class="mg-say mg-neigh" aria-live="polite"></div>
<p class="mg-h">Compare any two words</p><div class="mg-pick"><label>First word<select class="mg-a">${opts('cat')}</select></label><label>Second word<select class="mg-b">${opts('car')}</select></label></div>
<div class="mg-dialhost"></div><p class="mg-big mg-cmp" aria-live="polite"></p>
<p class="mg-h">Can you do sums with words?</p><button type="button" class="mg-go">Is king - man + woman = queen?</button><div class="mg-say mg-sum" aria-live="polite"></div></div>`
    const q=s=>root.querySelector(s),host=q('.mg-map')
    let sel=index('cat'),map,c1=()=>{},c2=()=>{},c3=()=>{}
    function pick(i,animate){
      sel=i;c1()
      const near=rank(i).slice(0,5),ids=near.map(n=>n[0]),name=W.words[i].w
      map.els.forEach((el,j)=>{el.className='mg-word'+(j===i?' mg-sel':ids.includes(j)?' mg-near':' mg-dim');el.setAttribute('aria-pressed',j===i)})
      const draw=k=>{const[x,y]=map.centre(i)
        map.svg.innerHTML=near.map(([j,s])=>{const[a,b]=map.centre(j);return`<line x1="${x}" y1="${y}" x2="${x+(a-x)*k}" y2="${y+(b-y)*k}" stroke="#ffc46b" stroke-width="${(1+s*14).toFixed(1)}" stroke-opacity=".75"/>`}).join('')
        q('.mg-neigh').firstElementChild&&(q('.mg-neigh .mg-list').innerHTML=bars(neighbours(i,5),near[0][1],k))}
      q('.mg-neigh').innerHTML=`<p class="mg-h">Nearest to “${esc(name)}”</p><div class="mg-list"></div>`
      if(animate)c1=Core.tween(700,draw);else draw(1)
    }
    function build(){
      map=makeMap(host,true)
      map.els.forEach((el,i)=>el.onclick=()=>pick(i,true))
      pick(sel,false)
    }
    function compare(animate){
      const a=+q('.mg-a').value,b=+q('.mg-b').value,cos=a===b?1:W.cos[a][b],x=W.words[a].w,y=W.words[b].w
      c2()
      const draw=k=>q('.mg-dialhost').innerHTML=dial(x,y,cos,{grow:k,colourB:colour(b)})
      if(animate)c2=Core.tween(700,draw);else draw(1)
      q('.mg-cmp').textContent=a===b?`${x} with itself: 1.000, the same direction.`:`${x} · ${y}: ${score(cos)}, an angle of ${degrees(cos)}°.`
    }
    let excluded=false
    function sum(animate){
      const list=W.analogy.filter(([w])=>!excluded||!['king','man','woman'].includes(w)).map(([w,s])=>({w,s,c:w==='queen'?'var(--act,#ffc46b)':'#8a93bd'}))
      const max=W.analogy[0][1],win=list[0].w
      q('.mg-sum').innerHTML=`<p><strong>${excluded?`With the input words left out, ${esc(win)} comes first of these 40 words.`:`Not here. Of these 40 words, the closest to the result is ${esc(win)}.`}</strong></p><div class="mg-list"></div>
<p class="mg-note">${excluded?'This is how the famous example is usually scored: king, man and woman are not allowed as answers.':'queen is only third. The result still sits closest to the word you started from.'}</p>
<p><button type="button" class="mg-go mg-ex">${excluded?'Allow the input words again':'Leave out king, man and woman'}</button></p>`
      const draw=k=>q('.mg-sum .mg-list').innerHTML=bars(list,max,k)
      c3();if(animate)c3=Core.tween(900,draw);else draw(1)
      q('.mg-ex').onclick=()=>{excluded=!excluded;sum(true);q('.mg-ex').focus()}
    }
    q('.mg-a').onchange=q('.mg-b').onchange=()=>compare(true)
    q('.mg-sum').innerHTML=''
    root.querySelector('.mg-go').onclick=()=>{excluded=false;sum(true)}
    build();compare(false)
    onResize(root,build)
    addEventListener('motionchange',()=>{if(Core.calm()){c1();c2();c3();pick(sel,false);compare(false);if(q('.mg-sum').firstElementChild)sum(false)}})
  }

  window.MeaningMath={CAT_ID,rank,layout,grid,degrees}
  ;(window.SCENES=window.SCENES||{}).meaning={steps:4,watch,try:tryIt}
})()
