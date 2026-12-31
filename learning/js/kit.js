// Shared animated scenes and controls for lessons. Every watch scene is a pure function of (step, progress),
// so steps can be shown in any order and reduced motion simply draws progress 1.
window.Kit=(()=>{
  const esc=t=>Core.esc(t),clamp=x=>Math.max(0,Math.min(1,x)),mix=(a,b,k)=>a+(b-a)*k
  const col=c=>typeof c==='number'?`var(--c${c})`:c||'var(--c)'
  const el=(tag,cls,html='')=>{const e=document.createElement(tag);if(cls)e.className=cls;e.innerHTML=html;return e}
  const smooth=k=>k*k*(3-2*k)
  const GOOD={ok:'✓',bad:'✕',wait:'…'}

  // Shared player: runs draw(step,k) with k moving at an even pace.
  function play(spec,root,draw){
    let step=0,cancel=()=>{},shown=1
    const stop=()=>{cancel();cancel=()=>{}}
    const calmed=()=>{if(Core.calm()){stop();draw(step,shown=1)}}
    addEventListener('motionchange',calmed)
    const ro=new ResizeObserver(()=>draw(step,shown));ro.observe(root)
    return{
      show(s,animate){stop();step=s
        if(animate)cancel=Core.tween(spec.steps[s].ms||2200,e=>draw(step,shown=1-Math.cbrt(1-e)));else draw(step,shown=1)},
      destroy(){stop();ro.disconnect();removeEventListener('motionchange',calmed)}}
  }
  const frame=(root,spec,cls)=>{
    root.innerHTML=`<div class="k-box">${spec.note?`<p class="k-note">${esc(spec.note)}</p>`:''}<div class="${cls}"></div></div>`
    return root.querySelector('.k-box').lastElementChild
  }
  // A value given as [value, when] switches on at progress `when`.
  const due=(v,k)=>Array.isArray(v)?(k>=v[1]?v[0]:undefined):v
  // Point where the line from a rectangle's centre towards (x,y) leaves the rectangle.
  const edge=(r,x,y,pad=4)=>{
    const cx=r.x+r.w/2,cy=r.y+r.h/2,dx=x-cx,dy=y-cy
    if(!dx&&!dy)return[cx,cy]
    const s=Math.min(1,Math.min(dx?(r.w/2+pad)/Math.abs(dx):1e9,dy?(r.h/2+pad)/Math.abs(dy):1e9))
    return[cx+dx*s,cy+dy*s]
  }

  // flow: glass blocks joined by lines, with messages travelling between them.
  // {note,h,mh,nodes:{id:{at:[left%,top px,width%],m:[...],t,s,c,k}},links:[[a,b]],
  //  steps:[{ms,hide,dim,hot,say:{id:text|[text,when]},mark:{id:'ok'|'bad'|'wait'|[..]},cut:[[a,b]],send:[{a,b,t,c,from,to,rest,fail}]}]}
  const flow=spec=>root=>{
    const box=frame(root,spec,'k-flow'),ids=Object.keys(spec.nodes)
    box.innerHTML='<svg class="k-wires" aria-hidden="true"></svg>'
    const svg=box.firstChild,N={}
    ids.forEach(id=>{const n=spec.nodes[id],e=el('div','k-n k-'+(n.k||'block'),`<b>${esc(n.t)}</b><span></span><em></em>`)
      e.style.setProperty('--c',col(n.c));box.append(e);N[id]=e})
    const packs=[];let narrow=null
    const rects=()=>Object.fromEntries(ids.map(id=>{const e=N[id];return[id,{x:e.offsetLeft,y:e.offsetTop,w:e.offsetWidth,h:e.offsetHeight}]}))
    function place(){
      const now=box.offsetWidth<520;if(now===narrow)return;narrow=now
      box.style.height=(now?spec.mh||spec.h:spec.h)+'px'
      ids.forEach(id=>{const[x,y,w]=now&&spec.nodes[id].m||spec.nodes[id].at;Object.assign(N[id].style,{left:x+'%',top:y+'px',width:w+'%'})})
    }
    return play(spec,box,(s,k)=>{
      place()
      const S=spec.steps[s],sends=S.send||[]
      ids.forEach(id=>{const e=N[id],m=due(S.mark&&S.mark[id],k),say=due(S.say&&S.say[id],k),off=(S.hide||[]).includes(id)
        e.style.visibility=off?'hidden':'';e.classList.toggle('k-dim',(S.dim||[]).includes(id));e.classList.toggle('k-hot',(S.hot||[]).includes(id))
        e.children[1].textContent=say===undefined?spec.nodes[id].s||'':say
        e.dataset.mark=m||'';e.children[2].textContent=m?GOOD[m]:''})
      const R=rects(),gone=S.hide||[]
      // Blocks grow with their text, so let the stage grow with them.
      box.style.height=Math.max(narrow?spec.mh||spec.h:spec.h,...ids.filter(id=>!gone.includes(id)).map(id=>R[id].y+R[id].h+8))+'px'
      const path=(a,b)=>{const A=R[a],B=R[b],ca=[A.x+A.w/2,A.y+A.h/2],cb=[B.x+B.w/2,B.y+B.h/2];return[edge(A,...cb),edge(B,...ca)]}
      const same=(l,a,b)=>(l[0]===a&&l[1]===b)||(l[0]===b&&l[1]===a)
      const T=sends.map((m,i)=>({...m,from:m.from??i/sends.length,to:m.to??(i+1)/sends.length}))
      svg.innerHTML=(spec.links||[]).filter(l=>!gone.includes(l[0])&&!gone.includes(l[1])).map(l=>{
        const[p,q]=path(l[0],l[1]),used=T.find(m=>same(l,m.a,m.b)&&k>m.from),cut=(S.cut||[]).some(c=>same(l,c[0],c[1]))
        return`<line class="${cut?'k-cut':used?'k-used':''}" ${used?`style="--c:${col(used.c||spec.nodes[used.a].c)}"`:''} x1="${p[0]}" y1="${p[1]}" x2="${q[0]}" y2="${q[1]}"/>`}).join('')
      while(packs.length<T.length){const p=el('div','k-pack');box.append(p);packs.push(p)}
      packs.forEach((p,i)=>{const m=T[i];if(!m){p.style.display='none';return}
        const g=clamp((k-m.from)/(m.to-m.from||1)),end=m.rest??(m.fail?.55:1),live=k>=m.from&&(g<1||m.rest!==undefined||m.fail)
        p.style.display=live?'':'none';if(!live)return
        p.textContent=m.t||'';p.style.setProperty('--c',col(m.fail&&g===1?8:m.c||spec.nodes[m.a].c));p.classList.toggle('k-fail',!!m.fail&&g===1)
        const[a,b]=path(m.a,m.b),t=smooth(g)*end,x=mix(a[0],b[0],t),y=mix(a[1],b[1],t),w=p.offsetWidth/2
        p.style.transform=`translate(${Math.max(w,Math.min(box.offsetWidth-w,x))-w}px,${y-p.offsetHeight/2}px)`})
    })
  }

  // lanes: work drawn against time. {note,max,unit,ticks,lanes:[names],steps:[{max?,lanes?,bars:[{l,a,b,t,c,k}],marks:[{x,t,c}],sum}]}
  // k: 'wait' hatched, 'bad' failed.
  const lanes=spec=>root=>{
    const box=frame(root,spec,'k-lanes')
    return play(spec,box,(s,k)=>{
      const S=spec.steps[s],names=S.lanes||spec.lanes,max=S.max||spec.max,now=k*max,n=S.ticks||spec.ticks||4,pc=x=>(x/max*100).toFixed(2)+'%'
      box.innerHTML=names.map((name,l)=>`<div class="k-lane"><b>${esc(name)}</b><div class="k-track">${S.bars.filter(b=>b.l===l&&b.a<now+1e-9&&(b.a||k>0)).map(b=>{const e=Math.min(b.b,now)
        return`<i class="k-bar k-b-${b.k||'work'}" style="--c:${col(b.c)};left:${pc(b.a)};width:${pc(e-b.a)}">${b.t&&e>=b.b-1e-9?`<span>${esc(b.t)}</span>`:''}</i>`}).join('')}${(S.marks||[]).filter(m=>m.l===undefined||m.l===l).filter(m=>m.x<=now+1e-9).map(m=>`<u style="--c:${col(m.c||7)};left:${pc(m.x)}"></u>`).join('')}</div></div>`).join('')+
        `<div class="k-lane k-axis"><b></b><div class="k-track">${Array.from({length:n+1},(_,i)=>`<span style="left:${i/n*100}%">${+(max*i/n).toFixed(2)}${i===n?' '+esc(spec.unit||'s'):''}</span>`).join('')}</div></div>`+
        ((S.marks||[]).length?`<ul class="k-key">${S.marks.map(m=>`<li class="${m.x<=now+1e-9?'':'k-ghost'}" style="--c:${col(m.c||7)}">${esc(m.t)}</li>`).join('')}</ul>`:'')+
        `<p class="k-sum ${k>=1?'':'k-ghost'}">${esc(S.sum||'')}</p>`
    })
  }

  // rank: cards that reorder. {note,items:{id:{t,s,c}},steps:[{from?:[ids],order:[ids],score:{id:number|text},max?,mark:{id:'ok'|'bad'},out:[ids],line:n,head,sum}]}
  const rank=spec=>root=>{
    const box=frame(root,spec,'k-rank'),ids=Object.keys(spec.items),E={}
    const head=el('p','k-head'),area=el('div','k-area'),sum=el('p','k-sum'),rule=el('div','k-rule')
    box.append(head,area,sum);area.append(rule)
    ids.forEach(id=>{const i=spec.items[id],e=el('div','k-card',`<div><b>${esc(i.t)}</b>${i.s?`<span>${esc(i.s)}</span>`:''}</div><em></em><strong></strong><i></i>`);e.style.setProperty('--c',col(i.c));area.append(e);E[id]=e})
    return play(spec,box,(s,k)=>{
      const S=spec.steps[s],from=S.from||S.order,rows=Math.max(...spec.steps.map(x=>x.order.length)),H=Math.max(...ids.map(id=>E[id].offsetHeight))+8,g=smooth(clamp(k*1.4))
      area.style.height=rows*H+'px';head.textContent=S.head||'';sum.textContent=S.sum||'';sum.classList.toggle('k-ghost',k<1)
      rule.style.display=S.line?'':'none';if(S.line)rule.style.top=S.line*H-5+'px'
      ids.forEach(id=>{const e=E[id],b=S.order.indexOf(id),a=from.indexOf(id);e.style.visibility=b<0?'hidden':''
        if(b<0)return
        const v=S.score&&S.score[id],m=S.mark&&k>.6?S.mark[id]:'',num=typeof v==='number'
        e.style.transform=`translateY(${mix(a<0?b:a,b,g)*H}px)`;e.style.opacity=a<0?g:''
        e.classList.toggle('k-dim',(S.out||[]).includes(id)&&k>.6);e.dataset.mark=m||'';e.children[1].textContent=m?GOOD[m]:''
        e.children[2].textContent=v===undefined?'':num?(k<1?v*g:v).toFixed(S.dp??2):v
        e.children[3].style.width=num?clamp(v/(S.max||1))*g*100+'%':'0'})
    })
  }

  // map: labelled points in a space. {note,h,mh,points:{id:{x,y,t,c}} (x,y 0-100),steps:[{hide,dim,hot,lines:[[a,b]],at:{id:[x,y]},was:{id:[x,y]},rings:[{x,y,r,c}],areas:[{x,y,w,h,t,c}],sum}]}
  const map=spec=>root=>{
    const box=frame(root,spec,'k-mapw'),area=el('div','k-map','<svg class="k-wires" aria-hidden="true"></svg>'),sum=el('p','k-sum'),ids=Object.keys(spec.points),P={}
    box.append(area,sum);const svg=area.firstChild
    ids.forEach(id=>{const p=spec.points[id],e=el('div','k-pt'+(p.k?' k-pt-'+p.k:''),`<i></i>${p.t?`<span>${esc(p.t)}</span>`:''}`);e.style.setProperty('--c',col(p.c));area.append(e);P[id]=e})
    return play(spec,box,(s,k)=>{
      const S=spec.steps[s],w=area.offsetWidth,h=box.offsetWidth<520?spec.mh||spec.h:spec.h,g=smooth(k),xy={}
      area.style.height=h+'px';sum.textContent=S.sum||'';sum.classList.toggle('k-ghost',k<1)
      ids.forEach(id=>{const p=spec.points[id],b=S.at&&S.at[id]||[p.x,p.y],a=S.was&&S.was[id]||b,x=mix(a[0],b[0],g)/100*w,y=mix(a[1],b[1],g)/100*h,e=P[id];xy[id]=[x,y]
        e.style.visibility=(S.hide||[]).includes(id)?'hidden':'';e.style.transform=`translate(${x}px,${y}px)`;e.classList.toggle('k-left',x>w*.72)
        e.classList.toggle('k-dim',(S.dim||[]).includes(id));e.classList.toggle('k-hot',(S.hot||[]).includes(id))})
      const L=S.lines||[]
      svg.innerHTML=(S.areas||[]).map(a=>`<rect class="k-areaBox" style="--c:${col(a.c)}" rx="12" x="${a.x/100*w}" y="${a.y/100*h}" width="${a.w/100*w}" height="${a.h/100*h}" opacity="${g}"/>`).join('')
        +(S.rings||[]).map(r=>`<circle class="k-ring" style="--c:${col(r.c)}" cx="${r.x/100*w}" cy="${r.y/100*h}" r="${r.r/100*w*g}"/>`).join('')
        +L.map(([a,b],i)=>{const q=clamp(k*L.length-i),A=xy[a],B=xy[b];return q?`<line class="k-used" style="--c:${col(S.lineC||7)}" x1="${A[0]}" y1="${A[1]}" x2="${mix(A[0],B[0],q)}" y2="${mix(A[1],B[1],q)}"/>`:''}).join('')
    })
  }

  // script: a prompt, chat or log, line by line. {note,steps:[{keep:n (lines already there),lines:[{who,t,c,mark,out,mono,type}],sum}]}
  const script=spec=>root=>{
    const box=frame(root,spec,'k-script')
    return play(spec,box,(s,k)=>{
      const S=spec.steps[s],keep=S.keep||0,fresh=S.lines.length-keep,p=k*fresh
      box.innerHTML=`<ol>${S.lines.map((l,i)=>{const g=i<keep?1:clamp(p-(i-keep)),t=l.type&&g<1?l.t.slice(0,Math.floor(l.t.length*g)):l.t,on=k>.75||i<keep&&!l.late
        return`<li class="${g?'':'k-ghost'} ${l.out&&on?'k-out':''} ${l.mono?'k-mono':''}" data-mark="${l.mark&&on?l.mark:''}" style="--c:${col(l.c)};${l.type?'':`opacity:${g}`}"><b>${esc(l.who||'')}</b><span>${esc(t)}</span><em>${l.mark&&on?GOOD[l.mark]:''}</em></li>`}).join('')}</ol><p class="k-sum ${k>=1?'':'k-ghost'}">${esc(S.sum||'')}</p>`
    })
  }

  // chart: lines or columns. {note,x,y,xmax,ymax,xmin,ymin,steps:[{lines:[{pts:[[x,y]],c,t}],cols:[{t,v,c}],marks:[{x,y,t,c}],sum}]}
  function chartSvg(S,o,k,W){
    const H=o.h||300,L=56,B=44,T=16,R=14,x0=o.xmin||0,y0=o.ymin||0,X=x=>L+(x-x0)/(o.xmax-x0)*(W-L-R),Y=y=>H-B-(clamp((y-y0)/(o.ymax-y0)))*(H-B-T),f=v=>o.fmt?o.fmt(v):+v.toPrecision(3)
    const grid=[0,.25,.5,.75,1].map(q=>{const v=y0+(o.ymax-y0)*q;return`<line class="k-grid" x1="${L}" x2="${W-R}" y1="${Y(v)}" y2="${Y(v)}"/><text x="${L-8}" y="${Y(v)+5}" text-anchor="end">${esc(f(v))}</text>`}).join('')
    const cols=(S.cols||[]).map((c,i,a)=>{const bw=(W-L-R)/a.length,top=Y(c.v*k);return`<rect class="k-colr" style="--c:${col(c.c)}" x="${L+bw*i+bw*.16}" width="${bw*.68}" y="${top}" height="${H-B-top}" rx="3"/><text x="${L+bw*(i+.5)}" y="${H-B+22}" text-anchor="middle">${esc(c.t)}</text>${k===1?`<text class="k-val" x="${L+bw*(i+.5)}" y="${top-6}" text-anchor="middle">${esc(c.s??f(c.v))}</text>`:''}`}).join('')
    const lines=(S.lines||[]).map(l=>{const n=Math.max(1,Math.ceil((l.pts.length-1)*k)),p=l.pts.slice(0,n+1);return`<polyline style="--c:${col(l.c)}" class="k-lineg ${l.dash?'k-dash':''}" points="${p.map(q=>X(q[0]).toFixed(1)+','+Y(q[1]).toFixed(1)).join(' ')}"/>`}).join('')
    const marks=(S.marks||[]).map(m=>`<circle class="k-dot" style="--c:${col(m.c||7)}" cx="${X(m.x)}" cy="${Y(m.y)}" r="${6*Math.min(1,k*2)}"/>${m.t&&k===1?`<text class="k-val" x="${X(m.x)+(X(m.x)>W*.65?-10:10)}" y="${Y(m.y)-10}" text-anchor="${X(m.x)>W*.65?'end':'start'}">${esc(m.t)}</text>`:''}`).join('')
    const ticks=o.xmax!==undefined&&!(S.cols||[]).length?[0,.5,1].map(q=>{const v=x0+(o.xmax-x0)*q;return`<text x="${X(v)}" y="${H-B+22}" text-anchor="${q===1?'end':q?'middle':'start'}">${esc(o.xfmt?o.xfmt(v):+v.toPrecision(3))}</text>`}).join(''):''
    const key=(S.lines||[]).filter(l=>l.t)
    return`<svg class="k-chart" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" role="img" aria-label="${esc(S.alt||S.sum||o.y||'Chart')}">${grid}${ticks}${cols}${lines}${marks}<text x="${(L+W-R)/2}" y="${H-2}" text-anchor="middle">${esc(o.x||'')}</text></svg>${o.y?`<p class="k-note k-ylab">${esc(o.y)}</p>`:''}${key.length?`<ul class="k-key">${key.map(l=>`<li style="--c:${col(l.c)}">${esc(l.t)}</li>`).join('')}</ul>`:''}`
  }
  const chart=spec=>root=>{
    const box=frame(root,spec,'k-chartw')
    return play(spec,box,(s,k)=>{const S=spec.steps[s];box.innerHTML=chartSvg(S,{...spec,...S},k,Math.max(260,box.offsetWidth||640))+`<p class="k-sum ${k>=1?'':'k-ghost'}">${esc(S.sum||'')}</p>`})
  }
  // Draw a chart inside a try panel: Kit.drawChart(element,{lines|cols|marks},{x,y,xmax,ymax})
  const drawChart=(e,S,o)=>{e.innerHTML=chartSvg(S,o,1,Math.max(260,e.offsetWidth||640))}

  // Join different kinds of scene: Kit.mix([[scene,step],...]) shows one of several scenes per step.
  const mixScenes=parts=>root=>{
    const box=el('div'),made=new Map;root.append(box)
    parts.forEach(([sc])=>{if(!made.has(sc)){const h=el('div');box.append(h);made.set(sc,[h,sc(h)])}})
    return{show(s,an){const[sc,i]=parts[s];made.forEach(([h],key)=>h.hidden=key!==sc);made.get(sc)[1].show(i,an)},destroy(){made.forEach(([,a])=>a.destroy&&a.destroy())}}
  }

  // ui: accessible controls for try panels. Every maker appends to root and returns {value, set(v)} or the element.
  let uid=0
  function ui(root,note){
    const box=el('div','k-box k-ui',note?`<p class="k-note">${esc(note)}</p>`:'');root.append(box)
    const put=(e,to)=>((to||box).append(e),e)
    return{
      box,
      row(cls=''){return put(el('div','k-row '+cls))},
      div(cls='',to){return put(el('div',cls),to)},
      head(t,to){return put(el('h3','k-h',esc(t)),to)},
      live(cls='',to){const e=el('div','k-live '+cls);e.setAttribute('aria-live','polite');return put(e,to)},
      button(t,fn,to,main){const b=el('button','k-btn'+(main?' k-main':''),esc(t));b.type='button';b.onclick=fn;return put(b,to)},
      // opts: [[value,label],...]
      choice(label,opts,value,fn,to){
        const name='k'+ ++uid,f=el('fieldset','k-choice',`<legend>${esc(label)}</legend><div>${opts.map(([v,t],i)=>`<label><input type="radio" name="${name}" value="${i}" ${v===value?'checked':''}><span>${esc(t)}</span></label>`).join('')}</div>`),o={value,el:f,set(v){o.value=v;f.querySelectorAll('input').forEach((x,i)=>x.checked=opts[i][0]===v)}}
        f.onchange=e=>{o.value=opts[+e.target.value][0];fn(o.value)};put(f,to);return o},
      slider(label,{min,max,step=1,value,fmt=String},fn,to){
        const id='k'+ ++uid,f=el('div','k-slider',`<label for="${id}">${esc(label)}</label><output for="${id}">${esc(fmt(value))}</output><input id="${id}" type="range" min="${min}" max="${max}" step="${step}" value="${value}" aria-valuetext="${esc(fmt(value))}">`),i=f.lastChild
        const o={value,el:f,set(v){o.value=v;i.value=v;f.children[1].textContent=fmt(v);i.setAttribute('aria-valuetext',fmt(v))}}
        i.oninput=()=>{o.set(+i.value);fn(o.value)};put(f,to);return o},
      toggle(label,value,fn,to){
        const f=el('label','k-toggle',`<input type="checkbox" ${value?'checked':''}><span>${esc(label)}</span>`),o={value,el:f,set(v){o.value=v;f.firstChild.checked=v}}
        f.onchange=()=>{o.value=f.firstChild.checked;fn(o.value)};put(f,to);return o},
      text(label,value,fn,to,area){
        const id='k'+ ++uid,f=el('div','k-text',`<label for="${id}">${esc(label)}</label>${area?`<textarea id="${id}" rows="3" spellcheck="false"></textarea>`:`<input id="${id}" type="text" spellcheck="false" autocomplete="off">`}`),i=f.lastChild;i.value=value
        const o={value,el:f,set(v){o.value=v;i.value=v}};i.oninput=()=>{o.value=i.value;fn(o.value)};put(f,to);return o}
    }
  }
  // Small pieces for try panels, returned as HTML. Text is escaped.
  const pill=(t,c)=>`<span class="k-pill" style="--c:${col(c)}">${esc(t)}</span>`
  const bar=(label,v,max,text,c)=>`<div class="k-meter" style="--c:${col(c)}"><span>${esc(label)}</span><b>${esc(text)}</b><i style="width:${(clamp(v/max)*100).toFixed(2)}%"></i></div>`
  const card=(title,text,{c,mark,mono}={})=>`<div class="k-say ${mono?'k-mono':''}" data-mark="${mark||''}" style="--c:${col(c)}">${title?`<b>${esc(title)}</b>`:''}<span>${esc(text)}</span>${mark?`<em>${GOOD[mark]}</em>`:''}</div>`
  const table=(head,rows)=>`<div class="k-tablew" tabindex="0"><table class="k-table"><thead><tr>${head.map(h=>`<th>${esc(h)}</th>`).join('')}</tr></thead><tbody>${rows.map(r=>`<tr>${r.map(c=>`<td>${c&&c.html!==undefined?c.html:esc(c)}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`
  // Seeded random numbers, so simulations repeat.
  const rng=s=>()=>{s|=0;s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}
  const add=(id,steps,watch,tryIt)=>{(window.SCENES=window.SCENES||{})[id]={steps,watch,try:tryIt}}
  return{flow,lanes,rank,map,script,chart,mix:mixScenes,drawChart,ui,pill,bar,card,table,rng,add,clamp,esc}
})()
