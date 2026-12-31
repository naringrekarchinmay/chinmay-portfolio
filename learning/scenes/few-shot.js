// Teaching by example: the same eight messages under different prompts. Replies are recorded in data/ch3.js.
(()=>{
  const NAMES={'0':'0 examples','1':'1 example','3':'3 examples','6':'6 examples',rule:'rule','rule+6':'rule + 6'}
  const shots=key=>key==='rule'?0:+key.replace('rule+','')
  const score=(outs,tests)=>outs.filter((o,i)=>o===tests[i][1]).length
  // The exact text that was sent, ending where the model has to carry on.
  const prompt=(few,key,msg)=>'Label the support message with our team code. Reply with the code only.'+(key.startsWith('rule')?' '+few.rule:'')+'\n\n'
    +few.examples.slice(0,shots(key)).map(([m,c])=>`Message: ${m}\nCode: ${c}\n\n`).join('')+`Message: ${msg}\nCode:`

  // Short names for the recorded messages, in the order of the data.
  const TEST=['app closes','charged twice','dark theme','reset email','yearly plan','Excel export','old address','slow pages']
  const EX=['can’t log in','refund','Spanish','search box','price rise','calendar']
  const KIND={T1:'broken',B2:'money',F3:'new feature'}
  const STEPS=['0','1','6','rule']

  const watch=root=>{
    const D=CH3.few
    let cancel=()=>{}
    function draw(s,k){
      const key=STEPS[s],outs=D.runs[key],n=shots(key)
      const given=n?D.examples.slice(0,n).map(([,c],i)=>Kit.pill(`${EX[i]} → ${c}`,3)).join('')
        :key==='rule'?Kit.pill('T1 = something is broken',3)+Kit.pill('B2 = money, invoices or plans',3)+Kit.pill('F3 = a request for something new',3)
        :'<span class="fs-none">no examples and no rule</span>'
      let i=0
      const rows=Object.keys(KIND).map(code=>`<div class="fs-row"><b>Should be ${code} (${KIND[code]})</b><div>${D.tests.map(([,want],j)=>{
        if(want!==code)return''
        const ok=outs[j]===want,seen=k>(i++)/11
        return`<div class="fs-tile ${ok?'fs-ok':'fs-bad'} ${seen?'':'k-ghost'}"><strong>${Kit.esc(outs[j])} <em>${ok?'✓':'✕'}</em></strong><span>${TEST[j]}</span></div>`}).join('')}</div></div>`).join('')
      root.innerHTML=`<div class="k-box"><p class="k-note">Each tile is the recorded reply to one test message.</p><div class="fs-given"><b>${n?`The prompt shows ${NAMES[key]}`:key==='rule'?'The prompt states the rule':'The prompt only asks for a code'}</b><div>${given}</div></div>${rows}<p class="k-sum ${k>=1?'':'k-ghost'}">${score(outs,D.tests)} of ${D.tests.length} right</p></div>`
    }
    return{show(s,animate){cancel();cancel=()=>{};if(animate)cancel=Core.tween(2200,e=>draw(s,e));else draw(s,1)},destroy(){cancel()}}
  }

  const SAY={
    '0':'With nothing to copy, it makes up its own labels.',
    '1':'One example showed T1, yet it mostly answers T2, a code the team doesn’t have.',
    '3':'It copied the shape, a letter then a number, without the meaning: T4, C4, D4.',
    '6':'The format is right now. Every new feature request still comes back as T1.',
    rule:'Saying the rule worked where examples didn’t, on these eight.',
    'rule+6':'The same score as the rule alone, with a much longer prompt.'
  }

  function tryIt(root){
    const D=CH3.few,u=Kit.ui(root,'Replies recorded from Qwen3.5 9B at temperature 0. Eight messages is a tiny test.')
    u.choice('Prompt',Object.entries(NAMES),'0',v=>paint(v))
    const out=u.live(),res=u.div(),sent=u.div()
    function paint(key){
      const outs=D.runs[key],text=prompt(D,key,'(one test message)')
      out.innerHTML=`<p><b>${NAMES[key]}: ${score(outs,D.tests)} of ${D.tests.length} right.</b> ${Kit.esc(SAY[key])}</p>`
      res.innerHTML=Kit.table(['Test message','Wanted','Reply'],D.tests.map(([m,c],i)=>[m,c,{html:`<span class="fs-re ${outs[i]===c?'fs-ok':'fs-bad'}">${Kit.esc(outs[i])} ${outs[i]===c?'✓':'✕'}</span>`}]))
      sent.innerHTML=Kit.card(`The prompt, sent once per message (${text.length} characters)`,text,{c:3,mono:true})
    }
    paint('0')
  }
  Kit.add('few-shot',4,watch,tryIt);SCENES['few-shot'].math={score,prompt}
  document.head?.insertAdjacentHTML('beforeend',`<style>
.fs-given{text-align:center;min-height:104px;margin-bottom:6px}.fs-given>b{display:block;font-size:16px;margin-bottom:4px}.fs-none{color:var(--soft);font-size:16px}
.fs-row{margin-top:10px}.fs-row>b{display:block;font-size:15px;color:var(--soft);margin-bottom:5px}.fs-row>div{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:8px}
.fs-tile{border:1.4px solid var(--c);border-radius:9px;background:color-mix(in srgb,var(--c) 18%,transparent);padding:7px 4px;text-align:center;line-height:1.3;min-width:0}
.fs-tile strong{display:block;font-size:17px;overflow-wrap:anywhere}.fs-tile span{display:block;font-size:15px;color:#d5dbf5}.fs-tile em{font-style:normal;color:var(--c)}
.lesson .fs-row~.k-sum{margin-top:14px}@media(max-width:600px){.fs-tile strong{font-size:15px}.fs-tile{padding:7px 2px}.fs-tile em{display:block}}
.fs-ok{--c:var(--c6)}.fs-bad{--c:var(--c8)}.fs-bad.fs-tile{border-style:dashed}.fs-re{font-weight:700;color:var(--c);white-space:nowrap}
</style>`)
})()
