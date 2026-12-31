(()=>{
  const page=document.querySelector('#page'),esc=Core.esc

  const motion=document.querySelector('#motion')
  const syncMotion=()=>{
    const sys=matchMedia('(prefers-reduced-motion:reduce)').matches
    motion.setAttribute('aria-checked',String(!Core.calm()))
    motion.setAttribute('aria-disabled',String(sys))
    motion.title=sys?'Your system asks for reduced motion':''
  }
  motion.onclick=()=>{if(motion.getAttribute('aria-disabled')!=='true')Core.setMotion(Core.calm())}
  addEventListener('motionchange',syncMotion);syncMotion()

  const fail=(title,text)=>{page.innerHTML=`<div class="message"><h1>${esc(title)}</h1><p>${esc(text)}</p><a class="btn" href="index.html">Back to home</a></div>`}

  // Only ids listed in the roadmap ever reach a script path.
  // ?draft=1 also opens lessons that are written but not live yet.
  const draft=new URLSearchParams(location.search).get('draft')==='1'
  const open=ROADMAP.flatMap((c,ch)=>c.lessons.map(l=>({...l,id:l.id||(draft?l.draft:undefined),ch})).filter(l=>l.id))
  const asked=new URLSearchParams(location.search).get('l')
  const at=open.findIndex(l=>l.id===asked)
  if(at<0)return fail('There is no lesson here','The link may be old or mistyped, or that lesson has not been written yet.')
  const {id,ch}=open[at],next=open[at+1]
  const DATA=open[at].data||[] // [[file, global], ...]
  window.SCENES=window.SCENES||{}

  const load=src=>new Promise(done=>{const s=document.createElement('script');s.src=src;s.async=false;s.onload=s.onerror=done;document.body.append(s)})
  window.LESSON=null
  Promise.all([...DATA.filter(d=>!window[d[1]]).map(d=>d[0]),`lessons/${id}.js`,`scenes/${id}.js`].map(load)).then(()=>{
    if(!window.LESSON||!SCENES[id]||DATA.some(d=>!window[d[1]]))return fail('This lesson could not load','One of its files is missing or broken. Check that the whole site folder is there, then reload.')
    try{render(window.LESSON,SCENES[id])}catch(e){console.error(e);fail('This lesson could not load','Something in its content is incomplete.')}
  })

  // Plain text with **bold** and `code`. Code is set aside first so its ** stays literal.
  function rich(t){
    const codes=[]
    return esc(t).replace(/`([^`]+)`/g,(_,c)=>`\u0000${codes.push(c)-1}\u0000`)
      .replace(/\*\*([^*]+(?:\*[^*]+)*)\*\*/g,'<strong>$1</strong>')
      .replace(/\u0000(\d+)\u0000/g,(_,i)=>`<code>${codes[i]}</code>`)
  }
  const paras=a=>a.map(p=>`<p>${rich(p)}</p>`).join('')
  const list=a=>`<ul>${a.map(x=>`<li>${rich(x)}</li>`).join('')}</ul>`
  const svg=d=>`<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${d}"/></svg>`
  const PLAY=svg('M7 4.5v15l12-7.5z'),PAUSE=svg('M6 5h4v14H6zM14 5h4v14h-4z'),PREV=svg('M15.5 5 8 12l7.5 7 1.6-1.7L11.4 12l5.7-5.3z'),NEXT=svg('M8.5 5 16 12l-7.5 7-1.6-1.7 5.7-5.3-5.7-5.3z')
  const NAMES={problem:'The problem',watch:'Watch it',try:'Try it',example:'A real example',fit:'Where it fits',check:'Check yourself',deeper:'Go deeper',recap:'Recap'}

  function render(L,scene){
    document.title=`${L.title} | Layerwise`
    const sec=(key,title,body)=>`<section id="${key}" aria-labelledby="h-${key}"><h2 id="h-${key}">${esc(title)}</h2>${body}</section>`
    // A new order each visit, so the place of the right answer can't be learned.
    L.check.forEach(c=>{for(let i=c.options.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[c.options[i],c.options[j]]=[c.options[j],c.options[i]]}})
    const sources=(L.deeper.sources||[]).filter(s=>/^https?:\/\//i.test(s.url))
    page.innerHTML=`<div class="lesson" style="--c:var(--c${ch+1})">
<nav class="toc" aria-label="Sections">${Object.entries(NAMES).map(([k,n])=>`<a href="#${k}">${n}</a>`).join('')}</nav>
<article>
<h1>${esc(L.title)}</h1><p class="lede">${rich(L.lede)}</p><p class="minutes">About ${esc(L.minutes)} minutes</p>
${sec('problem',NAMES.problem,paras(L.problem))}
${sec('watch',L.watch.title,`<div class="player"><div class="stage"></div>
<div class="controls"><button type="button" class="ctl prev" aria-label="Previous step">${PREV}</button><button type="button" class="ctl play" aria-label="Play">${PLAY}</button><button type="button" class="ctl forward" aria-label="Next step">${NEXT}</button>
<div class="steps">${Array.from({length:scene.steps},(_,i)=>`<button type="button" aria-label="Step ${i+1} of ${scene.steps}"><i></i></button>`).join('')}</div></div>
<p class="cap" aria-live="polite"></p></div>`)}
${sec('try',L.try.title,`<p>${rich(L.try.intro)}</p><div class="notice">${list(L.try.notice)}</div><div class="lab"></div>`)}
${sec('example',L.example.title,`<p>${rich(L.example.intro)}</p>${L.example.rows.map(r=>`<div class="row"><pre><code>${esc(r.code)}</code></pre><p>${rich(r.note)}</p></div>`).join('')}<p class="after">${rich(L.example.after)}</p>`)}
${sec('fit',NAMES.fit,`<p>${rich(L.fit.text)}</p><div class="cols"><div><h3>Useful for</h3>${list(L.fit.use)}</div><div><h3>Common mistakes</h3>${list(L.fit.avoid)}</div></div>
<div class="next"><h3>What builds on this</h3><ul>${L.fit.next.map(n=>`<li><strong>${esc(n.title)}</strong>${rich(n.why)}</li>`).join('')}</ul></div>`)}
${sec('check',NAMES.check,L.check.map((c,i)=>`<div class="q"><h3 id="q${i}">${rich(c.q)}</h3><div class="opts" role="group" aria-labelledby="q${i}">${c.options.map((o,j)=>`<button type="button" class="opt" data-q="${i}" data-o="${j}" aria-pressed="false"><span>${rich(o.t)}</span><span></span></button>`).join('')}</div><div class="why" aria-live="polite"></div></div>`).join(''))}
<details id="deeper"><summary><h2>${NAMES.deeper}</h2></summary><div>${paras(L.deeper.paras)}${sources.length?`<ul>${sources.map(s=>`<li><a href="${esc(s.url)}" target="_blank" rel="noopener noreferrer">${esc(s.title)}</a></li>`).join('')}</ul>`:''}</div></details>
${sec('recap',NAMES.recap,`<p>${rich(L.recap)}</p>`)}
<div class="finish"><button type="button" class="btn" id="finish">${next?`Finish and go to ${esc(next.title.split(':')[0])}`:'Finish and go home'}</button></div>
</article></div>`

    player(L,scene)
    const lab=page.querySelector('.lab')
    try{scene.try(lab)}catch(e){console.error(e);lab.textContent='This part could not load.'}
    checks(L);toc()
    page.querySelector('#finish').onclick=()=>{Core.progress.finish(id);location.href=next?'lesson.html?l='+encodeURIComponent(next.id):'index.html'}
    if(location.hash)document.getElementById(location.hash.slice(1))?.scrollIntoView()
  }

  function player(L,scene){
    const box=page.querySelector('.player'),stage=box.querySelector('.stage'),play=box.querySelector('.play'),
      dots=[...box.querySelectorAll('.steps button')],prev=box.querySelector('.prev'),fwd=box.querySelector('.forward')
    let api,step=0,timer=0,wide=0
    try{api=scene.watch(stage)}catch(e){console.error(e);stage.textContent='This animation could not load.';box.querySelector('.controls').hidden=true;return}
    const show=(i,animate)=>{
      step=Math.max(0,Math.min(scene.steps-1,i))
      dots.forEach((d,k)=>{d.className=k<step?'past':k===step?'now':'';k===step?d.setAttribute('aria-current','step'):d.removeAttribute('aria-current')})
      // Keep a focused arrow focusable: aria-disabled, not disabled.
      prev.setAttribute('aria-disabled',String(step===0));fwd.setAttribute('aria-disabled',String(step===scene.steps-1))
      box.querySelector('.cap').innerHTML=rich(L.watch.caps[step]||'')
      // Keep the tallest height seen, so the buttons below do not jump between steps.
      if(stage.offsetWidth!==wide){wide=stage.offsetWidth;stage.style.minHeight=''}
      stage.style.minHeight=Math.max(parseFloat(stage.style.minHeight)||0,stage.offsetHeight)+'px'
      api.show(step,animate&&!Core.calm())
    }
    const stop=()=>{clearTimeout(timer);timer=0;box.classList.remove('playing');play.innerHTML=PLAY;play.setAttribute('aria-label','Play')}
    const tick=()=>{timer=setTimeout(()=>{if(step<scene.steps-1){show(step+1,true);tick()}else stop()},4200)}
    play.onclick=()=>{
      if(timer)return stop()
      // Restart the dot fill and replay the current step, or go back to the start from the end.
      box.classList.add('playing');play.innerHTML=PAUSE;play.setAttribute('aria-label','Pause')
      show(step===scene.steps-1?0:step,true);tick()
    }
    prev.onclick=()=>{stop();if(step>0)show(step-1,true)}
    fwd.onclick=()=>{stop();if(step<scene.steps-1)show(step+1,true)}
    dots.forEach((d,i)=>d.onclick=()=>{stop();show(i,true)})
    addEventListener('motionchange',()=>show(step,false))
    new IntersectionObserver(en=>{if(!en[en.length-1].isIntersecting&&timer)stop()}).observe(box)
    show(0,false)
  }

  function checks(L){
    page.querySelectorAll('.opt').forEach(b=>b.onclick=()=>{
      const c=L.check[b.dataset.q],o=c.options[b.dataset.o],q=b.closest('.q')
      q.querySelectorAll('.opt').forEach(x=>{x.className='opt';x.setAttribute('aria-pressed','false');x.lastChild.textContent=''})
      b.classList.add(o.right?'yes':'no');b.setAttribute('aria-pressed','true');b.lastChild.textContent=o.right?'Right':'Not quite'
      q.querySelector('.why').innerHTML=`<p><span class="sr">${o.right?'Right.':'Not quite.'} </span>${rich(o.why)}</p>${!o.right&&NAMES[c.see]?`<a href="#${c.see}">Go back to "${NAMES[c.see]}"</a>`:''}`
    })
  }

  function toc(){
    const links=[...page.querySelectorAll('.toc a')],parts=Object.keys(NAMES).map(k=>document.getElementById(k))
    let queued=false
    const mark=()=>{
      queued=false
      let cur=-1;parts.forEach((p,i)=>{if(p.getBoundingClientRect().top<innerHeight*.35)cur=i})
      if(innerHeight+scrollY>=document.documentElement.scrollHeight-4)cur=parts.length-1
      links.forEach((a,i)=>i===cur?a.setAttribute('aria-current','true'):a.removeAttribute('aria-current'))
    }
    addEventListener('scroll',()=>{if(!queued){queued=true;requestAnimationFrame(mark)}},{passive:true});mark()
  }
})()
