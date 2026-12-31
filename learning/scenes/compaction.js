// Compaction: old messages become a summary, the latest stay. Chat, summaries and answers are recorded in data/ch7.js.
(()=>{
  const lost=a=>a[1].startsWith('The notes do not')
  // Where each of the five facts was said (index into the chat), in the order of the recorded questions.
  const WHERE=[4,6,0,12,8],SHORT=['hotel ruled out','wait for Aisha','budget','driver','3 vegans']
  const TILES=['9 people to Leeds, budget 2,400','Station or river?','Station, step-free','Two hotels listed','Weaver lift broken: ruled out','Station Lodge, 96 a night','Book nothing until Aisha says','Will hold off','Vegan dinner for 3','Copper Pan','Train or minibus?','Minibus 310, train 540','Minibus, Dai drives','Confirmed']
  const MUST=[['Goal','a team trip for 9 people to Leeds'],['Numbers','budget 2,400; 5 twin rooms at 96 a night'],['Decisions and reasons','minibus, as it’s cheaper than the train; Dai drives'],['Ruled out','The Weaver: lift broken until June'],['Not yet','book nothing until Aisha approves']]

  const tile=(i,cls='')=>`<li class="${cls}"><small>${i+1}</small>${TILES[i]}</li>`
  const all=TILES.map((_,i)=>i)
  function frame(s,k){
    if(s===0){
      const n=Math.round(k*14),tok=Math.round(279*n/14),over=tok>250
      return Kit.bar('Tokens in the chat (window of 250, made up)',tok,300,`${tok} of 250`,over?8:6)
        +`<ol class="co-tiles">${all.map(i=>tile(i,i<n?'':'k-ghost')).join('')}</ol><p class="k-sum ${k>=1?'':'k-ghost'}">It no longer fits.</p>`
    }
    if(s===1){
      const done=k>.45
      return`<div class="co-sum ${done?'':'co-pre'}">${done?'<b>Summary</b> of messages 1 to 10, in place of them':'Messages 1 to 10 are squeezed into a summary'}</div>`
        +(done?'':`<ol class="co-tiles" style="opacity:${1-k*1.6}">${all.slice(0,10).map(i=>tile(i)).join('')}</ol>`)
        +`<ol class="co-tiles">${all.slice(10).map(i=>tile(i,'co-keep')).join('')}</ol><p class="k-sum ${k>=1?'':'k-ghost'}">The latest 4 stay word for word.</p>`
    }
    if(s===2){
      const a=CH7.compact.runs.short
      return Kit.card(`One sentence, recorded: ${a.tokens} tokens`,a.summary,{c:7})
        +`<ul class="co-facts">${[0,2,4].map((j,i)=>`<li class="${k>.3+i*.2?'co-gone':''}">${SHORT[j]}${k>.3+i*.2?': gone':''}</li>`).join('')}</ul><p class="k-sum ${k>=1?'':'k-ghost'}">Nothing now says to avoid The Weaver.</p>`
    }
    return`<p class="co-h">What a good summary must keep</p><ul class="co-must">${MUST.map(([a,b],i)=>`<li style="opacity:${Kit.clamp(k*6-i)}"><b>${a}</b><span>${b}</span><em>✓</em></li>`).join('')}</ul><p class="k-sum ${k>=1?'':'k-ghost'}">Asked to keep these, the model wrote ${CH7.compact.runs.good.tokens} tokens that kept the Weaver and the reason.</p>`
  }
  const watch=root=>{
    root.innerHTML='<div class="k-box"><p class="k-note">Invented chat. The recorded summaries cover all 14 messages.</p><div></div></div>'
    const box=root.firstChild.lastChild
    let step=0,cancel=()=>{}
    const stop=()=>{cancel();cancel=()=>{}},draw=k=>box.innerHTML=frame(step,k)
    const calmed=()=>{if(Core.calm()){stop();draw(1)}}
    addEventListener('motionchange',calmed)
    return{show(s,an){stop();step=s;if(an)cancel=Core.tween(2600,e=>draw(1-Math.cbrt(1-e)));else draw(1)},destroy(){stop();removeEventListener('motionchange',calmed)}}
  }

  function tryIt(root){
    const C=CH7.compact,u=Kit.ui(root,'The 14-message chat is invented. Summaries and answers were recorded from Qwen3.5 9B.')
    let mode='short',hi=true,added=false
    const pick=u.choice('How to shorten the chat',[['none','No compaction'],['short','One sentence'],['good','Keep-list']],mode,v=>{mode=v;paint()})
    u.toggle('Highlight where the facts were said',true,v=>{hi=v;paint()})
    u.toggle('Show what the keep-list added',false,v=>{added=v;if(v){mode='good';pick.set(mode)}paint()})
    const out=u.live()
    function paint(){
      const r=C.runs[mode]
      const chat=C.log.map(([who,t],i)=>{const j=WHERE.indexOf(i),gone=r&&j>=0&&lost(r.answers[j])
        return`<li class="${hi&&j>=0?gone?'co-lost':'co-found':''}"><small>${i+1} ${who}</small>${Kit.esc(t)}${hi&&j>=0?`<em>${r?gone?'lost: ':'kept: ':''}${SHORT[j]}</em>`:''}</li>`}).join('')
      let sum
      if(!r)sum=`<p>Nothing changes: all 14 messages are sent again with every request.</p>`
      else{
        let body=Kit.esc(r.summary).replace(/\*\*/g,'')
        if(added&&mode==='good')body=body.replace(/£/g,'<mark>£</mark>')
        sum=`<div class="co-text">${body}</div>`
        if(added&&mode==='good')sum+=Kit.card('Added: a currency nobody gave','The chat says 2,400, 96, 310 and 540. It never says pounds. The summary put £ on all of them.',{c:8,mark:'bad'})
      }
      let h=`<div class="co-two"><div><h3 class="k-h">The chat</h3><ol class="co-chat">${chat}</ol></div><div><h3 class="k-h">${r?'What replaces it':'What is sent'}</h3>`
        +Kit.bar('Before',C.tokens,C.tokens,`${C.tokens} tokens`,5)+Kit.bar('After',r?r.tokens:C.tokens,C.tokens,`${r?r.tokens:C.tokens} tokens`,r?6:5)+sum+'</div></div>'
      h+=`<h3 class="k-h">Five questions${r?`: ${r.answers.filter(a=>!lost(a)).length} of 5 answered`:''}</h3>`
      h+=r?r.answers.map(a=>Kit.card(`${lost(a)?'Lost':'Right'}: ${a[0]}`,a[1],{c:lost(a)?8:6,mark:lost(a)?'bad':'ok'})).join('')
        +(mode==='good'?'<p class="k-note">The vegan answer is grudging, but it does give 3, so we count it as right.</p>':'')
        :`<p>No answers were recorded without compaction, so nothing is marked.</p>`
      out.innerHTML=h
    }
    paint()
  }
  Kit.add('compaction',4,watch,tryIt);SCENES.compaction.math={lost,WHERE}
  document.head?.insertAdjacentHTML('beforeend',`<style>
.lesson .k-ui .k-live>h3{margin-top:18px}
.lesson .co-tiles,.lesson .co-facts,.lesson .co-must,.lesson .co-chat{list-style:none;padding:0;margin:14px 0 0}
.lesson .co-tiles{display:grid;grid-template-columns:repeat(auto-fill,minmax(150px,1fr));gap:8px}
.lesson .co-tiles li{margin:0;max-width:none;padding:8px 10px;border:1.4px solid var(--c5);border-radius:8px;background:color-mix(in srgb,var(--c5) 14%,transparent);font-size:15px;line-height:1.3}
.co-tiles small,.co-chat small{display:block;font-size:15px;color:var(--soft)}
.lesson .co-tiles li.co-keep{border-color:var(--c6);background:color-mix(in srgb,var(--c6) 22%,transparent)}
.co-sum{margin-top:6px;padding:14px;border:1.4px solid var(--c7);border-radius:10px;background:color-mix(in srgb,var(--c7) 20%,transparent);text-align:center;font-size:17px}
.co-sum.co-pre{border-style:dashed;background:none}
.lesson .co-facts{display:flex;flex-wrap:wrap;gap:10px;justify-content:center}
.lesson .co-facts li{margin:0;padding:8px 14px;border:1.4px solid var(--c6);border-radius:9px;font-size:16px}
.lesson .co-facts li.co-gone{border:1.4px dashed var(--c8);background:color-mix(in srgb,var(--c8) 16%,transparent);text-decoration:line-through}
.lesson .k-box p.co-h{font-weight:650;font-size:17px}
.lesson .co-must li{display:grid;grid-template-columns:180px minmax(0,1fr) 20px;gap:12px;max-width:none;margin:0 0 8px;padding:9px 14px;border:1.4px solid var(--c6);border-radius:9px;background:color-mix(in srgb,var(--c6) 12%,transparent);font-size:16px;line-height:1.35}
.co-must em{font-style:normal;font-weight:800;color:var(--c6)}
.co-two{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,300px),1fr));gap:18px;align-items:start}
.lesson .co-chat li{margin:0 0 5px;max-width:none;padding:6px 10px;border:1.4px solid var(--line);border-radius:8px;font-size:15px;line-height:1.35}
.co-chat em{display:block;font-style:normal;font-weight:700;font-size:15px}
.lesson .co-chat li.co-found{border-color:var(--c6);background:color-mix(in srgb,var(--c6) 14%,transparent)}
.lesson .co-chat li.co-lost{border-color:var(--c8);border-style:dashed;background:color-mix(in srgb,var(--c8) 18%,transparent)}
.co-text{white-space:pre-wrap;overflow-wrap:anywhere;margin-top:14px;padding:10px 14px;border:1.4px solid var(--c7);border-radius:9px;font-size:16px;line-height:1.45}
.co-text mark{background:var(--c8);color:var(--bg);font-weight:800;padding:0 3px;border-radius:3px}
@media(max-width:600px){.lesson .co-must li{grid-template-columns:minmax(0,1fr) 20px;gap:2px 8px}.co-must b{grid-column:1/-1}.lesson .co-tiles{grid-template-columns:repeat(2,minmax(0,1fr))}}
</style>`)
})()
