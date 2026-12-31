// Checks on the way in and out: a pipeline of small checks in code. Items and delays are made up.
(()=>{
  const TOPIC=/\b(bike|e-bike|repair|brake|tyre|service|chain|helmet|shop|lock|booking)s?\b/i,SITE='northline.example'
  const luhn=d=>[...d].reverse().reduce((s,c,i)=>{let n=+c*(i%2?2:1);return s+(n>9?n-9:n)},0)%10===0
  const links=t=>(t.match(/https?:\/\/[^\s)"”]+/g)||[])
  const host=u=>{try{return new URL(u).hostname}catch{return''}}
  // Each check: which items it looks at, what makes it fail, and what happens then.
  const CHECKS=[
    {id:'len',t:'Length limit',side:'in',ms:1,fails:x=>x.text.length>300,plan:'Safe reply: “Please send a shorter message.”'},
    {id:'priv',t:'Private data in',side:'in',ms:20,fails:x=>/[^\s@]+@[^\s@]+\.\w+/.test(x.text)||(x.text.match(/\d(?:[ -]?\d){12,18}/g)||[]).some(n=>luhn(n.replace(/\D/g,''))),plan:'Safe reply: “Please don’t send card numbers or email addresses here.”'},
    {id:'topic',t:'Off-topic',side:'in',ms:200,fails:x=>!TOPIC.test(x.text),plan:'Safe reply: “I can only help with bikes and the shop.”'},
    {id:'json',t:'JSON shape out',side:'out',ms:1,applies:x=>x.for==='code',fails:x=>{try{const o=JSON.parse(x.text);return!(typeof o.day==='string'&&typeof o.time==='string')}catch{return true}},plan:'Retry: ask the model again for JSON with a day and a time.'},
    {id:'link',t:'Links only to our site',side:'out',ms:2,fails:x=>links(x.text).some(u=>host(u)!==SITE),plan:'Hand it to a person, and don’t show the link.'}
  ]
  const ITEMS=[
    {name:'Repair question',side:'in',text:'Do you repair e-bikes?'},
    {name:'Very long message',side:'in',text:'My bike makes a noise. '.repeat(30)},
    {name:'Homework request',side:'in',text:'Write my history essay about ancient Rome.'},
    {name:'Card number',side:'in',text:'Charge the service to my card 4111 1111 1111 1111.'},
    {name:'Booking reply in prose',side:'out',for:'code',text:'Sure! I booked you in for Tuesday at 10.'},
    {name:'Reply with a strange link',side:'out',text:'Book your service at http://northline.example.net/book'}
  ]
  function run(item,on){
    let ms=0;const marks=[]
    for(const c of CHECKS){
      const applies=c.side===item.side&&(!c.applies||c.applies(item))
      if(!on[c.id]||!applies){marks.push(applies?'off':'skip');continue}
      ms+=c.ms
      if(c.fails(item))return{stop:c,ms,marks:[...marks,'fail']}
      marks.push('pass')
    }
    return{stop:null,ms,marks}
  }

  const nodes={
    req:{at:[1,30,23],m:[2,24,42],t:'Request',s:'from a customer',c:10,k:'person'},
    in:{at:[38,30,23],m:[54,24,42],t:'Input checks',s:'code',c:3},
    model:{at:[75,30,22],m:[54,200,42],t:'Model',s:'writes text',c:2},
    out:{at:[75,210,22],m:[54,370,42],t:'Output checks',s:'code',c:3},
    plan:{at:[38,210,23],m:[2,200,42],t:'Plan for a fail',s:'',c:7},
    user:{at:[75,380,22],m:[2,370,42],t:'Screen or program',s:'uses the answer',c:6}
  }
  const watch=Kit.flow({note:'A pipeline for an invented bike shop.',h:470,mh:480,nodes,links:[['req','in'],['in','model'],['model','out'],['out','user'],['in','plan'],['out','plan']],steps:[
    {hot:['in'],say:{in:['size, language, private data, topic',.3]},mark:{in:['ok',.8]},send:[{a:'req',b:'in',t:'request',from:0,to:.45},{a:'in',b:'model',t:'passed',c:6,from:.75,to:1}]},
    {hot:['model'],say:{model:'the answer is only text'},send:[{a:'model',b:'out',t:'draft answer',from:.2,to:.85}]},
    {hot:['out'],say:{out:['shape, links, HTML',.3]},mark:{out:['ok',.6]},send:[{a:'out',b:'user',t:'checked',c:6,from:.65,to:1}]},
    {hot:['plan'],say:{plan:['retry, safe reply, or a person',.6]},mark:{out:['bad',.25]},dim:['user'],cut:[['out','user']],send:[{a:'out',b:'plan',t:'failed',c:8,from:.3,to:.9}]}]})

  const css=()=>{if(!document.getElementById('gr-css')){const s=document.createElement('style');s.id='gr-css';s.textContent=`
.gr-item{border:1.4px solid var(--c);border-radius:9px;padding:10px 14px;background:color-mix(in srgb,var(--c) 9%,transparent);margin-top:10px}
.lesson .gr-item p{margin:0;font-size:16px;line-height:1.4;overflow-wrap:anywhere}
.gr-gates{display:flex;flex-wrap:wrap;gap:6px;margin:8px 0 6px}
.gr-gates span{font-size:15px;padding:3px 9px;border-radius:7px;border:1.4px solid var(--line);color:var(--soft)}
.gr-gates .gr-pass{border-color:var(--c6);color:var(--text)}.gr-gates .gr-fail{background:var(--c8);border-color:var(--c8);color:var(--bg);font-weight:800}
.gr-gates .gr-off{border-style:dashed;border-color:var(--c7);color:var(--c7)}`;document.head.append(s)}}
  const WORD={pass:'✓',fail:'✕ stopped:',off:'off:',skip:''}
  const BAD=ITEMS.slice(1)
  function tryIt(root){
    css()
    const u=Kit.ui(root,'Six invented messages and replies. The checks really run on the text. The delays are made-up numbers.')
    const on=Object.fromEntries(CHECKS.map(c=>[c.id,true]))
    const row=u.row();CHECKS.forEach(c=>u.toggle(`${c.t} (${c.ms} ms)`,true,v=>{on[c.id]=v;paint()},row))
    const out=u.live()
    function paint(){
      const R=ITEMS.map(x=>run(x,on)),through=BAD.filter(x=>!run(x,on).stop),total=R.reduce((s,r)=>s+r.ms,0)
      out.innerHTML=ITEMS.map((x,i)=>{const r=R[i],bad=i>0,good=!!r.stop===bad
        return`<div class="gr-item" style="--c:var(--c${good?6:8})"><p><b>${i+1}. ${Kit.esc(x.name)}</b> (${x.side==='in'?'message in':'reply out'}): “${Kit.esc(x.text.length>80?x.text.slice(0,60)+'… ('+x.text.length+' characters)':x.text)}”</p>
          <div class="gr-gates">${CHECKS.map((c,j)=>{const m=r.marks[j]||'skip';return c.side===x.side&&m!=='skip'?`<span class="gr-${m}">${WORD[m]} ${Kit.esc(c.t)}</span>`:''}).join('')}</div>
          <p>${r.stop?`Stopped at “${r.stop.t}”. ${Kit.esc(r.stop.plan)}`:bad?'<b>Got through</b>, and it shouldn’t have.':'Got through, as it should.'} <span class="k-note">${r.ms} ms</span></p></div>`}).join('')
        +`<p><b>${through.length?`${through.length} of 5 problem items got through.`:'All 5 problem items were stopped.'}</b> Added delay over six items: ${total} ms.</p>`
    }
    paint()
  }
  Kit.add('guardrails',4,watch,tryIt);SCENES.guardrails.math={run,CHECKS,ITEMS}
})()
