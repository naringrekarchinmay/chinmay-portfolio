// Agents that use a screen: a drawn booking form and a scripted agent. A simulation; the clinic is invented.
(()=>{
  const PICTURE=[1024,640],SCREEN=[2048,1280]
  // Boxes on the real screen: x0, y0, x1, y1.
  const BOX={name:[640,260,1600,420],day:[640,520,1600,680],book:[1200,840,1600,1000]}
  const POP={popup:[480,440,1760,1120],yes:[1200,840,1600,1000],close:[640,840,1040,1000]}
  const inside=([x,y],b)=>x>=b[0]&&x<=b[2]&&y>=b[1]&&y<=b[3]
  const centre=b=>[(b[0]+b[2])/2,(b[1]+b[3])/2]
  const toScreen=([x,y])=>[x*SCREEN[0]/PICTURE[0],y*SCREEN[1]/PICTURE[1]]
  function hitTest(p,popup){
    if(popup){if(inside(p,POP.yes))return'yes';if(inside(p,POP.close))return'close';if(inside(p,POP.popup))return'popup'}
    return Object.keys(BOX).find(k=>inside(p,BOX[k]))||null
  }
  const LABEL={name:'the name box',day:'the day box',book:'the Book button',yes:'the pop-up’s Yes button',close:'the pop-up’s Close button',popup:'the pop-up'}
  const AIM={name:'click the name box and type “A. Rao”',day:'click the day box and type “Friday”',book:'click Book',close:'close the pop-up'}

  // Every screen the agent passes through, with the toggles {look, pop, forget}.
  function sim({look,pop,forget}){
    const s={name:'',day:'',popup:false,booked:false,signed:false},frames=[{...s,text:'The agent takes a screenshot of the form.'}]
    let popped=false,stopped=false
    const click=aim=>{
      const b=aim==='close'?POP.close:BOX[aim],said=centre(b).map((v,i)=>v*PICTURE[i]/SCREEN[i]),point=forget?said:toScreen(said),hit=hitTest(point,s.popup)
      let text=hit?`The click lands on ${LABEL[hit]}.`:'The click lands on empty screen. Nothing happens.'
      if(hit==='name'&&aim==='name')s.name='A. Rao'
      if(hit==='day'&&aim==='day')s.day='Friday'
      if(hit==='book'){if(s.name&&s.day){s.booked=true;text+=' The visit is booked.'}else text+=' The form is not complete, so nothing is booked.'}
      if(hit==='close')s.popup=false
      if(hit==='yes'){s.popup=false;s.signed=true;text+=' That signed the patient up for text reminders, which nobody asked for.'}
      if(pop&&!popped){popped=true;s.popup=true;text+=' Then a pop-up appears.'}
      frames.push({...s,popup:s.popup||hit==='yes',aim,said,point,hit,text}) // the Yes click is drawn with the pop-up still there
      return hit===aim
    }
    for(const aim of ['name','day','book']){
      if(look&&s.popup)click('close')
      if(!click(aim)&&look){stopped=true;break}
    }
    const end=stopped?'The agent looks, sees that its click missed, so it stops and reports the problem. Nothing is booked.'
      :s.booked?'Booked. The visit is in the system.'
      :`The agent reports “booked”. It is wrong: nothing is booked${s.signed?', and the patient now gets text reminders':''}.`
    return{frames,booked:s.booked,signed:s.signed,stopped,end}
  }

  const style=()=>{if(document.head&&!document.getElementById('cu-css'))document.head.insertAdjacentHTML('beforeend',`<style id="cu-css">.cu-win{position:relative;width:100%;max-width:640px;margin:0 auto;aspect-ratio:16/10;background:#e8ebf4;color:#161a2e;border-radius:10px;overflow:hidden;font-size:16px;line-height:1.2}
.cu-win div{position:absolute;display:flex;align-items:center;justify-content:center;white-space:nowrap}
.cu-win .cu-bar{left:0;top:0;width:100%;height:13%;background:#3c4568;color:#fff;font-weight:700}
.cu-win .cu-field{background:#fff;border:1.4px solid #7a83a6;border-radius:5px;justify-content:flex-start;padding-left:8px}
.cu-win .cu-btn{background:#3355c8;color:#fff;border-radius:6px;font-weight:700}
.cu-win .cu-pop{background:#fff7e0;border:2px solid #b7791f;border-radius:10px;align-items:flex-start;padding-top:12px;font-weight:700;box-shadow:0 8px 24px rgba(0,0,0,.35)}
.cu-win .cu-sec{background:#d5d9e8;color:#161a2e;border-radius:6px}
.cu-win svg{position:absolute;width:26px;height:26px;margin:-3px 0 0 -5px;z-index:3;overflow:visible}
.cu-win .cu-ring{width:30px;height:30px;margin:-15px 0 0 -15px;border-radius:50%;border:3px solid #c4314b;z-index:2}
.cu-win .cu-aim{border:3px dashed #0a7d4f;border-radius:7px;z-index:2}
.cu-chips{display:flex;flex-wrap:wrap;gap:8px;justify-content:center;margin-top:14px;min-height:40px}
.cu-chips span{border:1.4px solid var(--line);border-radius:9px;padding:7px 12px;font-size:16px;line-height:1.3}
.cu-chips .cu-on{border-color:var(--act);background:rgba(255,196,107,.16);font-weight:700}
@media(max-width:600px){.cu-win{aspect-ratio:4/3;font-size:15px}}</style>`)}
  const pos=([x,y])=>`left:${x/SCREEN[0]*100}%;top:${y/SCREEN[1]*100}%`
  const rect=b=>`${pos(b)};width:${(b[2]-b[0])/SCREEN[0]*100}%;height:${(b[3]-b[1])/SCREEN[1]*100}%`
  const label=(y,t)=>`<div style="${rect([160,y,600,y+160])}">${t}</div>`
  // s: {name,day,popup,booked}; o: {pointer:[x,y], ring:[x,y]}
  const win=(s,o={})=>`<div class="cu-win" role="img" aria-label="${Kit.esc(o.alt||'A drawn clinic booking form')}"><div class="cu-bar">${s.booked?'Visit booked ✓':'Clinic booking'}</div>${label(260,'Name')}<div class="cu-field" style="${rect(BOX.name)}">${Kit.esc(s.name||'')}</div>${label(520,'Day')}<div class="cu-field" style="${rect(BOX.day)}">${Kit.esc(s.day||'')}</div><div class="cu-btn" style="${rect(BOX.book)}">Book</div>${s.popup?`<div class="cu-pop" style="${rect(POP.popup)}">Text reminders?</div><div class="cu-btn" style="${rect(POP.yes)}">Yes</div><div class="cu-sec" style="${rect(POP.close)}">Close</div>`:''}${o.target?`<div class="cu-aim" style="${rect(o.target)}"></div>`:''}${o.ring?`<div class="cu-ring" style="${pos(o.ring)}"></div>`:''}${o.pointer?`<svg viewBox="0 0 24 24" style="${pos(o.pointer)}" aria-hidden="true"><path d="M5 3l0 17 4.5-4 3 6.5 3.5-1.6-3-6.4 6 0z" fill="#111" stroke="#fff" stroke-width="1.6"/></svg>`:''}</div>`
  const chips=(list,on)=>`<div class="cu-chips">${list.map((t,i)=>`<span class="${i===on?'cu-on':''}">${t}</span>`).join('')}</div>`

  const LOOP=['1. Screenshot','2. Decide','3. Click or type','4. Look again']
  const watch=root=>{
    style();root.innerHTML='<div class="k-box"><p class="k-note">Simulation: a drawn form, not a real program.</p><div></div></div>'
    const box=root.firstChild.lastChild,empty={}
    let cancel=()=>{}
    const mix=(a,b,k)=>a.map((v,i)=>v+(b[i]-v)*k*k*(3-2*k))
    const rest=[1800,1150],book=centre(BOX.book),half=book.map(v=>v/2)
    function draw(s,k){
      let h
      if(s===0)h=win(empty)+chips(['No API','No file to read','Only the window'],Math.min(2,Math.floor(k*3)))
      else if(s===1){const p=mix(rest,centre(BOX.name),Kit.clamp(k*3-1.2))
        h=win({name:k>.75?'A. Rao':''},{pointer:p})+chips(LOOP,Math.min(3,Math.floor(k*4)))}
      else if(s===2){const g=Kit.clamp(k*2-.8),p=mix(half,book,g)
        h=win({name:'A. Rao',day:'Friday'},{pointer:p,ring:k>.2?half:null})+chips([`Model: click at ${half[0]}, ${half[1]} in the picture`,`Ring: where that lands unscaled`,`Your code: × 2, so ${book[0]}, ${book[1]} on screen`],g>.5?2:k>.2?1:0)}
      else{const up=k>.3,p=mix(rest,book,Kit.clamp(k*2.5-1))
        h=win({name:'A. Rao',popup:up},{pointer:p,ring:k>.85?book:null})+chips(['Aimed at Book','Now the pop-up’s Yes button is there','Look first'],k<.6?0:k<.9?1:2)}
      box.innerHTML=h
    }
    return{show(s,animate){cancel();cancel=()=>{};if(animate&&!Core.calm())cancel=Core.tween(2600,e=>draw(s,1-Math.cbrt(1-e)));else draw(s,1)},destroy(){cancel()}}
  }

  function tryIt(root){
    style()
    const u=Kit.ui(root,'Simulation: a drawn form and a scripted agent. The task is to book Friday for A. Rao.')
    const opt={look:true,pop:false,forget:false};let i=0,run=sim(opt)
    const reset=()=>{run=sim(opt);i=0;paint()},row=u.row()
    u.toggle('Look after every action',true,v=>{opt.look=v;reset()},row)
    u.toggle('A pop-up appears',false,v=>{opt.pop=v;reset()},row)
    u.toggle('Picture is scaled down and we forget to scale back',false,v=>{opt.forget=v;reset()},row)
    const screen=u.div(),btns=u.row()
    const next=u.button('Next click',()=>{if(i<run.frames.length-1){i++;paint()}},btns,true),back=u.button('Back',()=>{if(i){i--;paint()}},btns)
    u.button('Start over',()=>{i=0;paint()},btns)
    const out=u.live()
    function paint(){
      const f=run.frames[i],done=i===run.frames.length-1
      screen.innerHTML=win(f,{pointer:f.point,ring:f.point,alt:f.text,target:opt.forget&&f.aim&&(f.aim==='close'?POP.close:BOX[f.aim])})
      next.disabled=done;back.disabled=!i
      let h=(opt.forget&&f.aim?'<p>Dashed green box: where the agent meant to click. Red ring: where the click landed.</p>':'')+`<p><b>Click ${i} of ${run.frames.length-1}${f.aim?`: the agent means to ${AIM[f.aim]}`:''}.</b> ${Kit.esc(f.text)}</p>`
      if(f.point)h+=Kit.card('The arithmetic',`Model says, in the ${PICTURE[0]} wide picture: click at ${f.said.join(', ')}\n`+(opt.forget?`Your code clicks at ${f.point.join(', ')}, without scaling. The screen is ${SCREEN[0]} wide, so it needed ${toScreen(f.said).join(', ')}.`:`Your code clicks at ${f.said[0]} × ${SCREEN[0]} / ${PICTURE[0]} = ${f.point[0]} and ${f.said[1]} × ${SCREEN[1]} / ${PICTURE[1]} = ${f.point[1]}`),{c:f.hit===f.aim?6:8,mark:f.hit===f.aim?'ok':'bad'})
      if(done)h+=Kit.card('Outcome',run.end,{c:run.booked&&!run.signed?6:run.stopped?7:8,mark:run.booked&&!run.signed?'ok':run.stopped?'wait':'bad'})
      out.innerHTML=h
    }
    paint()
  }
  Kit.add('computer-use',4,watch,tryIt);SCENES['computer-use'].math={sim,toScreen,hitTest}
})()
