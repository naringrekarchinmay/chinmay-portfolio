(()=>{
  const $=s=>document.querySelector(s),esc=Core.esc
  // Same order as ROADMAP.
  const ABOUT=['What a model is, and how it improves from its mistakes.','What happens between your question and the next word.','Prompts, tools, reliable JSON and what a request costs.','The parts that keep an app standing when people use it.','Answering from your own documents, with sources.','Finding out whether a change made things better.','Models that plan, use tools and know when to stop.','Attacking your own system before someone else does.','Speed, cost and safe releases for real users.','When to run a model yourself, and how to afford it.']
  const all=ROADMAP.flatMap((c,ch)=>c.lessons.map(l=>({...l,ch})))
  const open=all.filter(l=>l.id)
  const narrow=matchMedia('(max-width:600px)')
  let done={},sel=null

  const motion=$('#motion')
  const syncMotion=()=>{
    const sys=matchMedia('(prefers-reduced-motion:reduce)').matches
    motion.setAttribute('aria-checked',String(!Core.calm()))
    motion.setAttribute('aria-disabled',String(sys))
    motion.title=sys?'Your system asks for reduced motion':''
  }
  motion.onclick=()=>{if(motion.getAttribute('aria-disabled')!=='true')Core.setMotion(Core.calm())}
  addEventListener('motionchange',syncMotion)

  function stack(){
    // Narrow screens get a smaller block, bigger type and rows at least 44px tall.
    const g=narrow.matches?{w:80,d:32,h:34,dy:84,lx:214,W:590}:{w:155,d:62,h:26,dy:52,lx:384,W:640}
    const x=30,n=ROADMAP.length,base=g.d+8+(n-1)*g.dy,H=base+g.d+g.h+12
    const svg=$('#stack');svg.setAttribute('viewBox',`0 0 ${g.W} ${H}`)
    svg.innerHTML=ROADMAP.map((c,i)=>{
      const y=base-i*g.dy,k=c.lessons.filter(l=>l.id&&done[l.id]).length/c.lessons.length,block=Core.slab(x,y,g.w,g.d,g.h),mid=y+g.h/2
      return`<g class="slab" style="--c:var(--c${i+1});--i:${i}" tabindex="0" role="button" data-i="${i}" aria-label="Chapter ${i+1}: ${esc(c.title)}, ${c.lessons.length} lessons, ${Math.round(k*100)}% done"><rect class="hit" x="0" y="${mid-g.dy/2}" width="${g.W}" height="${g.dy}"/><g class="move">${block}${k?`<clipPath id="f${i}"><rect x="${x}" y="${y-g.d}" width="${2*g.w*k}" height="${2*g.d+g.h}"/></clipPath><g class="fill" clip-path="url(#f${i})">${block}</g>`:''}</g><line x1="${x+2*g.w+6}" y1="${mid}" x2="${g.lx-10}" y2="${mid}"/><text x="${g.lx}" y="${mid+7}">${esc(c.title)}</text></g>`
    }).join('')+[0,1,2,3,4].map(k=>`<circle class="sig" style="--d:${k}" cx="${x+g.w*(.65+k*.18)}" cy="${base+g.d}" r="3"/>`).join('')
    svg.querySelectorAll('.slab').forEach(s=>{
      s.onclick=()=>select(+s.dataset.i)
      s.onkeydown=e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();select(+s.dataset.i)}}
    })
    select(sel)
  }

  function select(i){
    sel=i
    document.querySelectorAll('.slab').forEach((s,k)=>{s.classList.toggle('on',k===i);s.setAttribute('aria-pressed',String(k===i))})
    const c=ROADMAP[i],core=c.lessons.filter(l=>l.core).length
    $('#live').textContent=`${c.title}. ${ABOUT[i]}`
    $('#chapter').innerHTML=`<h2>${esc(c.title)}</h2><p>${esc(ABOUT[i])} ${c.lessons.length} lessons${core<c.lessons.length?`. ${c.lessons.length-core} optional ones can wait`:''}.</p>${c.build?`<p><strong>Project idea:</strong> ${esc(c.build)}</p>`:''}<ol>${c.lessons.map(l=>l.id
      ?`<li><a href="lesson.html?l=${encodeURIComponent(l.id)}">${esc(l.title)}</a><small>${done[l.id]?'Done':l.core?'Ready':'Optional'}</small></li>`
      :`<li><span class="later">${esc(l.title)}</span><small>Coming later</small></li>`).join('')}</ol>`
  }

  function render(){
    done=Core.progress.get().done
    const next=open.find(l=>!done[l.id]),go=next||open[0],count=all.filter(l=>l.id&&done[l.id]).length
    $('#count').textContent=`${count} of ${all.length} lessons`
    $('#go').textContent=`${next?(count?'Continue':'Start'):'Review'}: ${go.title.split(':')[0]}`
    $('#go').href='lesson.html?l='+encodeURIComponent(go.id)
    if(sel===null)sel=go.ch
    stack()
  }

  // The entrance plays once per visit to the page, not on every redraw.
  $('#stack').classList.add('intro');setTimeout(()=>$('#stack').classList.remove('intro'),1800)
  syncMotion();render()
  narrow.addEventListener('change',stack)
  addEventListener('pageshow',e=>{if(e.persisted)render()}) // back button keeps the old page
  new IntersectionObserver(en=>$('#stack').classList.toggle('offscreen',!en[0].isIntersecting)).observe($('#stack'))
})()
