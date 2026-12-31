// Docker: an image is a stack of cached layers, a container is a running copy of it.
(()=>{
  if(document.head)document.head.insertAdjacentHTML('beforeend',`<style>.dk-stack{display:flex;flex-direction:column;gap:12px;padding:14px 12px 4px 0}
.dk-l{position:relative;display:flex;justify-content:space-between;align-items:center;gap:10px;min-height:50px;padding:8px 14px;border:1.4px solid var(--c);background:color-mix(in srgb,var(--c) 20%,var(--panel));line-height:1.3;font-size:16px}
.dk-l:before,.dk-l:after{content:"";position:absolute;border:1.4px solid var(--c)}
.dk-l:before{left:-1.4px;right:-1.4px;bottom:100%;height:9px;border-bottom:0;background:color-mix(in srgb,var(--c) 40%,var(--panel));transform:skewX(-45deg);transform-origin:0 100%}
.dk-l:after{top:-1.4px;bottom:-1.4px;left:100%;width:9px;border-left:0;background:color-mix(in srgb,var(--c) 10%,var(--panel));transform:skewY(-45deg);transform-origin:0 0}
.dk-l code{font-size:15px;overflow-wrap:anywhere}
.dk-l em{font-style:normal;font-weight:700;text-align:right;color:var(--c)}
.dk-try{display:grid;grid-template-columns:minmax(0,1fr) auto;gap:10px 18px;align-items:center;margin-top:12px}
.dk-try .k-btn{min-width:64px;padding:6px 10px}
@media(max-width:600px){.dk-try{grid-template-columns:minmax(0,1fr);gap:6px}.dk-try .dk-l{flex-direction:column;align-items:flex-start;gap:2px;margin-right:9px}}</style>`)

  const BOTH=['lap','srv'],REST=['img','a','b','d','os']
  const flow=Kit.flow({note:'Invented example.',h:340,mh:400,
    nodes:{lap:{at:[2,60,27],m:[2,40,42],t:'Your laptop',s:'Python 3.13, PDF library installed',c:3},
      srv:{at:[69,60,27],m:[54,40,42],t:'The server',s:'',c:8},
      img:{at:[37,26,24],m:[24,26,52],t:'Image',s:'app, libraries, system files',c:2,k:'doc'},
      a:{at:[2,175,25],m:[2,150,42],t:'Container on your laptop',s:'',c:3},
      b:{at:[37,175,25],m:[54,150,42],t:'Container on a test server',s:'',c:4},
      d:{at:[72,175,25],m:[2,280,42],t:'Container on the real server',s:'',c:5},
      os:{at:[37,268,24],m:[54,292,42],t:'Each uses its host’s kernel',s:'',c:1,k:'plain'}},
    links:[['lap','srv'],['img','a'],['img','b'],['img','d']],steps:[
    {hide:REST,mark:{lap:['ok',.1],srv:['bad',.75]},say:{srv:['older Python, no PDF library: crash',.75]},send:[{a:'lap',b:'srv',t:'your code',c:10,from:.15,to:.7}]},
    {hide:BOTH,mark:{a:['ok',.75],b:['ok',.85],d:['ok',.95]},send:[{a:'img',b:'a',t:'run',from:.05,to:.6},{a:'img',b:'b',t:'run',from:.2,to:.75},{a:'img',b:'d',t:'run',from:.35,to:.9}]}]})

  const LAYERS=[['Start command',5],['Your code',10],['Installed libraries',2],['requirements.txt',7],['Base image: Debian and Python',1]]
  function stack(root){
    const box=document.createElement('div');box.className='k-box';root.append(box)
    let cancel=()=>{},step=0
    function draw(s,k){
      step=s
      box.innerHTML=`<p class="k-note">${s?'You change one line of your code, then build again.':'An image is a stack of layers. Each step adds one.'}</p><div class="dk-stack">${LAYERS.map(([t,c],i)=>{
        const up=LAYERS.length-1-i
        if(!s){const g=Kit.clamp(k*5.5-up);return`<div class="dk-l" style="--c:var(--c${c});opacity:${g};transform:translateY(${(g-1)*18}px)"><span>${t}</span></div>`}
        const hit=i<2,on=k>(hit?.55+(1-i)*.2:.1+up*.1),col=on?(hit?7:6):c
        return`<div class="dk-l" style="--c:var(--c${col})"><span>${t}</span><em>${on?(hit?(i?'changed, rebuilt':'rebuilt'):'reused'):''}</em></div>`}).join('')}</div>
        <p class="k-sum ${k>=1?'':'k-ghost'}">${s?'The slow library install is not repeated.':'Five layers, one image.'}</p>`
    }
    const stop=()=>{cancel();cancel=()=>{}}
    return{show(s,animate){stop();if(animate&&!Core.calm())cancel=Core.tween(2200,e=>draw(s,1-Math.cbrt(1-e)));else draw(s,1)},destroy:stop}
  }
  const watch=Kit.mix([[flow,0],[stack,0],[stack,1],[flow,1]])

  const STEPS={base:['Base image','FROM python:3.13-slim',20],reqs:['Copy requirements','COPY requirements.txt .',1],install:['Install libraries','RUN pip install -r requirements.txt',90],code:['Copy code','COPY . .',1],start:['Start command','CMD ["python", "app.py"]',0]}
  // Which layers are reused after a change. COPY . . takes requirements.txt along with the code.
  function build(order,changed){
    if(order[0]!=='base')return{error:'The base image has to come first. Until then there is nothing to add files to or run commands in.'}
    const at=id=>order.indexOf(id)
    if(at('install')<at('reqs')&&at('install')<at('code'))return{error:'“Install libraries” comes before the requirements file is in the image, so pip has no list to read.'}
    const touched={code:['code'],reqs:['reqs','code'],nothing:[]}[changed]
    let broken=false
    const layers=order.map(id=>{broken=broken||touched.includes(id);return{id,rebuilt:broken,secs:broken?STEPS[id][2]:0}})
    return{layers,total:layers.reduce((s,l)=>s+l.secs,0)}
  }

  function tryIt(root){
    const u=Kit.ui(root,'Made-up build times: base 20 s, copying 1 s, installing 90 s. The image was built once before.')
    let order=Object.keys(STEPS),changed='code'
    u.choice('What did you change?',[['code','My code'],['reqs','The requirements'],['nothing','Nothing']],changed,v=>{changed=v;paint()})
    u.head('Your Dockerfile, first step on top')
    const list=u.div('dk-list'),out=u.live()
    function move(id,d){
      const i=order.indexOf(id);[order[i],order[i+d]]=[order[i+d],order[i]];paint()
      const b=list.querySelector(`[data-b="${id}${d}"]`);(b.disabled?list.querySelector(`[data-b="${id}${-d}"]`):b).focus()
    }
    u.button('Reset the order',()=>{order=Object.keys(STEPS);paint()})
    function paint(){
      const r=build(order,changed)
      list.innerHTML=''
      order.forEach((id,i)=>{
        const l=r.layers&&r.layers[i],row=u.div('dk-try',list),c=!l?2:l.rebuilt?7:6
        row.innerHTML=`<div class="dk-l" style="--c:var(--c${c})"><span><b>${Kit.esc(STEPS[id][0])}</b><br><code>${Kit.esc(STEPS[id][1])}</code></span><em>${!l?'':l.rebuilt?`rebuilt, ${l.secs} s`:'reused'}</em></div>`
        const btns=u.div('k-row',row)
        ;[[-1,'Up'],[1,'Down']].forEach(([d,t])=>{const b=u.button(t,()=>move(id,d),btns);b.setAttribute('aria-label',`Move ${STEPS[id][0]} ${t.toLowerCase()}`);b.dataset.b=id+d;b.disabled=!order[i+d]})
      })
      if(r.error){out.innerHTML=Kit.card('This build fails',r.error,{c:8,mark:'bad'});return}
      const again=r.layers.some(l=>l.id==='install'&&l.rebuilt)
      out.innerHTML=Kit.card(`Rebuild time: ${r.total} s`,changed==='nothing'?'Nothing changed, so every layer comes from the cache.'
        :changed==='reqs'?'The library list changed, so the libraries really do need installing again.'
        :again?'The libraries are installed again although only your code changed. The code is copied before the install, and every step after a changed one is rebuilt.'
        :'The libraries are reused, because the code is added after them.',{c:again&&changed==='code'?7:6,mark:again&&changed==='code'?'wait':'ok'})
    }
    paint()
  }
  Kit.add('docker',4,watch,tryIt);SCENES.docker.math={build}
})()
