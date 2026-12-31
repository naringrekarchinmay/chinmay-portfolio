// Tokens scene: a real byte-level BPE (window.Tokenizer) over window.QTOK, then the watch and try views.
(()=>{
// GPT-2 byte-to-unicode map: printable bytes stand for themselves, the rest move to U+0100 onwards.
const BYTE=[];for(let b=0,n=0;b<256;b++)BYTE[b]=String.fromCharCode((b>=33&&b<=126)||(b>=161&&b<=172)||b>=174?b:256+n++)
// The split pattern from the brief. White_Space matches the original's \s more closely than JS \s.
const SPLIT=/'(?:[sSſ]|[tT]|[rR][eE]|[vV][eE]|[mM]|[lL][lL]|[dD])|[^\r\n\p{L}\p{N}]?[\p{L}\p{M}]+|\p{N}| ?[^\p{White_Space}\p{L}\p{M}\p{N}]+[\r\n]*|\p{White_Space}*[\r\n]+|\p{White_Space}+(?!\P{White_Space})|\p{White_Space}+/gu
const utf8=new TextEncoder(),loose=new TextDecoder('utf-8',{ignoreBOM:true}),strict=new TextDecoder('utf-8',{fatal:true,ignoreBOM:true})
let ranks,ids,cache=new Map()
function table(){
  if(ranks)return
  const q=window.QTOK;ranks=new Map();for(let i=0;i<q.merges.length;i++)ranks.set(q.merges[i],i)
  ids=new Map(q.bytes.map((c,i)=>[c,i]))
}
const mergeId=i=>{const r=window.QTOK.runs;let lo=0,hi=r.length-1;while(lo<hi){const m=(lo+hi+1)>>1;r[m][0]<=i?lo=m:hi=m-1}return i+r[lo][1]}

// One split piece: merge the best-ranked neighbouring pair (leftmost on ties) until none is listed.
function bpe(piece){
  let out=cache.get(piece);if(out)return out
  const bytes=Array.from(utf8.encode(piece)),parts=bytes.map((b,i)=>({s:BYTE[b],a:i,z:i+1,id:ids.get(BYTE[b])})),merges=[]
  for(;;){
    let best=Infinity,at=-1
    for(let i=0;i<parts.length-1;i++){const r=ranks.get(parts[i].s+' '+parts[i+1].s);if(r<best){best=r;at=i}}
    if(at<0)break
    const l=parts[at],r=parts[at+1];merges.push({rank:best,a:l.a,m:r.a,z:r.z})
    parts.splice(at,2,{s:l.s+r.s,a:l.a,z:r.z,id:mergeId(best)})
  }
  out={bytes,parts,merges}
  if(cache.size>5000)cache.clear()
  cache.set(piece,out);return out
}
function run(text){
  table()
  const norm=String(text).normalize('NFC'),tokens=[],merges=[],words=[];let at=0
  for(const piece of norm.match(SPLIT)||[]){
    const p=bpe(piece)
    words.push([at,at+p.bytes.length])
    for(const t of p.parts){const bytes=p.bytes.slice(t.a,t.z);tokens.push({id:t.id,text:loose.decode(new Uint8Array(bytes)),bytes,a:at+t.a,z:at+t.z})}
    for(const m of p.merges)merges.push({rank:m.rank,a:at+m.a,m:at+m.m,z:at+m.z})
    at+=p.bytes.length
  }
  return{norm,tokens,merges,words}
}
window.Tokenizer={encode:text=>run(text).tokens.map(({id,text,bytes})=>({id,text,bytes}))}

/* ---------- display helpers ---------- */
const show=s=>s.replace(/ /g,'␣').replace(/\r/g,'␍').replace(/\n/g,'↵').replace(/\t/g,'→')
const colour=i=>`var(--c${i%10+1},${['#7aa7ff','#a58bff','#4fd8e0','#5fa8ff','#46d6b0','#7ddc74','#ffb454','#ff6f7d','#c08bff','#ff9ecb'][i%10]})`
const num=n=>n.toLocaleString('en-US')
const CSS=`<style>
.tk-root{color:var(--text,#e9ecfa);min-width:0;max-width:100%}
.tk-mono,.tk-g,.tk-t{font-family:ui-monospace,SFMono-Regular,Menlo,"Noto Sans Mono",monospace}
.tk-stage{position:relative;width:100%}
.tk-b,.tk-g,.tk-id{position:absolute;left:0;top:0}
.tk-glass{box-sizing:border-box;border:1.4px solid var(--k);background:var(--panel,#141931);background:color-mix(in srgb,var(--k) 17%,transparent);position:relative}
.tk-glass:before,.tk-glass:after{content:"";position:absolute;box-sizing:border-box;border:1.4px solid var(--k);background:color-mix(in srgb,var(--k) 30%,transparent)}
.tk-glass:before{left:-1.4px;width:100%;width:calc(100% + 1.4px);height:7px;top:-7px;transform-origin:bottom left;transform:skewX(-45deg)}
.tk-glass:after{top:-1.4px;height:calc(100% + 2.8px);width:7px;left:100%;transform-origin:top left;transform:skewY(-45deg)}
.tk-b{position:absolute;transition:transform .3s cubic-bezier(.3,1.3,.5,1),width .3s cubic-bezier(.3,1.3,.5,1),opacity .2s,border-color .3s,background-color .3s}
.tk-b:before,.tk-b:after{transition:border-color .3s,background-color .3s}
.tk-g{width:1em;text-align:center;line-height:1;transition:transform .3s cubic-bezier(.3,1.3,.5,1);white-space:pre;pointer-events:none}
.tk-sp{color:var(--act,#ffc46b)}
.tk-id{text-align:center;font:650 17px/1.3 ui-monospace,Menlo,monospace;transition:opacity .35s,translate .35s;opacity:0;translate:0 -10px}
.tk-id.tk-on{opacity:1;translate:0 0}
.tk-now .tk-b,.tk-now .tk-b:before,.tk-now .tk-b:after,.tk-now .tk-g,.tk-now .tk-id{transition:none!important}
.tk-under{display:grid;align-content:start}
.tk-under>*{grid-area:1/1}
.tk-log{display:flex;flex-wrap:wrap;gap:6px;align-content:flex-start;margin:10px 0 0;padding:0;font-size:15px;line-height:1.3;color:var(--soft,#b9c1e0)}
.tk-log>b{width:100%;font-weight:600}
.tk-log details{width:100%}
.tk-log summary{min-height:44px;line-height:44px;cursor:pointer}
.tk-log details div{display:flex;flex-wrap:wrap;gap:6px}
.tk-log span{border:1px solid var(--line,#262d4d);border-radius:6px;padding:3px 7px;white-space:nowrap}
.tk-log span.tk-fresh{border-color:var(--act,#ffc46b);color:var(--text,#e9ecfa)}
.tk-out{margin:10px 0 0;min-height:3.2em;font-size:17px;overflow-wrap:anywhere}
.tk-out code{font-size:18px;color:var(--act,#ffc46b)}
.tk-root label{display:block;font-weight:650;margin-bottom:8px}
.tk-root textarea{box-sizing:border-box;display:block;width:100%;min-height:96px;resize:vertical;padding:12px 14px;font:inherit;font-size:18px;line-height:1.5;color:inherit;background:var(--bg,#0a0d1c);border:1px solid var(--line,#262d4d);border-radius:10px}
.tk-root textarea:focus-visible,.tk-presets button:focus-visible,.tk-list:focus-visible{outline:3px solid var(--act,#ffc46b);outline-offset:2px}
.tk-hint{margin:6px 0 0;font-size:15px;color:var(--soft,#b9c1e0)}
.tk-presets{display:flex;flex-wrap:wrap;gap:8px;margin:14px 0}
.tk-presets button{min-height:44px;min-width:44px;padding:8px 14px;font:inherit;font-size:16px;color:inherit;background:transparent;border:1px solid var(--line,#262d4d);border-radius:10px;cursor:pointer}
.tk-presets button[aria-pressed=true]{border-color:var(--act,#ffc46b);color:var(--act,#ffc46b)}
.tk-counts{display:flex;flex-wrap:wrap;gap:6px 24px;margin:0 0 10px;font-size:17px;color:var(--soft,#b9c1e0)}
.tk-counts b{font-size:28px;color:var(--text,#e9ecfa);font-variant-numeric:tabular-nums;margin-right:4px}
.tk-list{display:flex;flex-wrap:wrap;gap:18px 14px;list-style:none;margin:0;padding:10px 10px 4px 2px;max-height:460px;overflow:auto}
.tk-list li{display:flex;flex-direction:column;align-items:center;gap:5px;max-width:calc(100% - 8px)}
.tk-t{display:block;min-width:44px;padding:9px 10px;font-size:19px;line-height:1.35;text-align:center;white-space:pre-wrap;overflow-wrap:anywhere}
.tk-part{font-size:15px}
.tk-n{font:15px/1.2 ui-monospace,Menlo,monospace;color:var(--soft,#b9c1e0)}
.calm .tk-root *,.calm .tk-root *:before,.calm .tk-root *:after{transition:none!important}
@media(prefers-reduced-motion:reduce){.tk-root *,.tk-root *:before,.tk-root *:after{transition:none!important}}
</style>`

/* ---------- watch ---------- */
const TEXT='The cat untangled spaghetti'
function watch(root){
  const {tokens,merges,words}=run(TEXT)
  merges.sort((a,b)=>a.rank-b.rank) // ranks only rise inside a word, so this is the order one global pass would take
  const chars=[...TEXT],n=chars.length,total=window.QTOK.merges.length,owner=i=>tokens.findIndex(t=>i>=t.a&&i<t.z)
  root.innerHTML=CSS+`<div class="tk-root"><div class="tk-stage" role="img"></div><div class="tk-under"><div class="tk-log"></div><p class="tk-out"></p></div></div>`
  const stage=root.querySelector('.tk-stage'),log=root.querySelector('.tk-log'),under=root.querySelector('.tk-under'),out=root.querySelector('.tk-out')
  const el=(cls,text='')=>{const e=document.createElement('div');e.className=cls;e.textContent=text;stage.appendChild(e);return e}
  const boxes=chars.map(()=>el('tk-b tk-glass')),glyphs=chars.map(c=>el('tk-g'+(c===' '?' tk-sp':''),show(c))),labels=tokens.map(t=>el('tk-id',t.id))
  const BEATS=6,bound=k=>Math.round(k*merges.length/BEATS)
  let step=0,timers=[],width=0
  const stop=()=>{timers.forEach(clearTimeout);timers=[]},later=(ms,f)=>timers.push(setTimeout(f,ms))
  const segments=done=>{ // [start,end) of every block after the first "done" merges
    const s=new Map(chars.map((_,i)=>[i,i+1]))
    for(const m of merges.slice(0,done)){s.set(m.a,m.z);s.delete(m.m)}
    return[...s].sort((a,b)=>a[0]-b[0])
  }
  function size(){
    const W=stage.clientWidth||600,longest=Math.max(...words.map(w=>w[1]-w[0])),g=4
    const cw=Math.max(20,Math.min(44,Math.floor((W-10-(longest-1)*g)/longest))),fs=Math.max(17,Math.min(30,cw*.8))
    return{W,cw,fs,g,h:Math.round(fs*2.1)}
  }
  // Greedy rows of items with widths, each row centred.
  function rows(items,gap,W){
    const out=[[]];let used=0
    for(const it of items){if(used&&used+gap+it.w>W-8){out.push([]);used=0}used+=(used?gap:0)+it.w;out.at(-1).push(it)}
    return out.map(r=>({r,x:(W-8-r.reduce((s,i)=>s+i.w,(r.length-1)*gap))/2}))
  }
  function layout(mode,done){
    const {W,cw,fs,g,h}=size(),pos=[];let height
    if(mode<2){
      const segs=segments(done),a=cw*.66,wide=len=>len===1?cw:len*a+12
      // Rows are fixed by the widest state (all single characters) so words never jump between rows.
      const lines=rows(words.map(([s,e])=>({s,e,w:(e-s)*cw+(e-s-1)*g})),14,W)
      lines.forEach(({r},row)=>{
        const inRow=r.map(({s,e})=>segs.filter(([x])=>x>=s&&x<e))
        let x=(W-8-inRow.reduce((t,ws)=>t+ws.reduce((u,[p,q])=>u+wide(q-p)+g,-g)+14,-14))/2
        for(const ws of inRow){for(const [p,q] of ws){pos.push({a:p,z:q,x,y:12+row*(h+22),w:wide(q-p),h,adv:a});x+=wide(q-p)+g}x+=14-g}
      })
      height=lines.length*(h+22)
    }else{
      const a=fs*.66,items=tokens.map((t,k)=>({k,w:Math.max((t.z-t.a)*a+22,String(t.id).length*10.5+8)}))
      const lines=rows(items,18,W),rh=h+52
      lines.forEach(({r,x},row)=>{for(const it of r){const t=tokens[it.k];pos.push({a:t.a,z:t.z,k:it.k,x,y:12+row*rh,w:it.w,h,adv:a});x+=it.w+18}})
      height=lines.length*rh
    }
    return{pos,height,fs}
  }
  const chip=(m,fresh)=>`<span class="tk-mono${fresh?' tk-fresh':''}">${Core.esc(show(TEXT.slice(m.a,m.m)))} + ${Core.esc(show(TEXT.slice(m.m,m.z)))}</span>`
  function paint(mode,done,fresh=0){
    const {pos,fs}=layout(mode,done)
    stage.style.height=Math.max(...[[0,0],[1,merges.length],[3,0]].map(a=>layout(...a).height))+'px'
    stage.style.fontSize=fs+'px'
    for(const s of pos){
      const b=boxes[s.a],span=s.z-s.a
      b.style.cssText=`transform:translate(${s.x}px,${s.y}px);width:${s.w}px;height:${s.h}px;opacity:1;--k:${mode<2?(fresh&&merges.slice(done-fresh,done).some(m=>m.a===s.a)?'var(--act,#ffc46b)':colour(0)):colour(s.k)}`
      for(let i=s.a;i<s.z;i++){
        const cx=span===1?s.x+s.w/2:s.x+(s.w-span*s.adv)/2+(i-s.a+.5)*s.adv
        glyphs[i].style.transform=`translate(${cx-fs/2}px,${s.y+(s.h-fs)/2}px)`
        if(i>s.a){boxes[i].style.cssText=`transform:translate(${cx-s.adv/2}px,${s.y}px);width:${s.adv}px;height:${s.h}px;opacity:0;--k:${colour(0)}`}
      }
    }
    labels.forEach((l,k)=>{
      const s=mode<2?null:pos.find(p=>p.k===k)
      if(s){l.style.left=s.x+'px';l.style.top=s.y+s.h+9+'px';l.style.width=s.w+'px'}
      l.style.transitionDelay=mode===3?k*.22+'s':'0s';l.classList.toggle('tk-on',mode===3)
    })
    // Only the latest beat's merges are on show, so the space under the blocks stays small.
    const last=Math.max(0,...Array.from({length:BEATS},(_,k)=>bound(k)).filter(b=>b<done))
    const head=mode===0?`${n} characters, spaces included (␣).`:mode===2?`After ${merges.length} merges, ${tokens.length} tokens are left.`:done?`Merges ${last+1} to ${done} of ${merges.length}. Best-ranked pair first, from a list of ${num(total)}.`:`${merges.length} merges to go.`
    log.innerHTML=mode===3?'':`<b>${head}</b>`+(mode===1?merges.slice(last,done).map(m=>chip(m,fresh>0)).join('')+(done===merges.length&&!fresh?`<details><summary>All ${done} merges in order</summary><div>${merges.map(m=>chip(m)).join('')}</div></details>`:''):'')
    out.innerHTML=mode===3?`The model receives only this list:<br><code>[${tokens.map(t=>t.id).join(', ')}]</code>`:''
    stage.setAttribute('aria-label',mode===0?`The sentence "${TEXT}" as ${n} separate characters`:mode===1&&done<merges.length?'Neighbouring characters joining into larger pieces':`${tokens.length} tokens: ${tokens.map(t=>show(t.text)+(mode===3?' is '+t.id:'')).join(', ')}`)
  }
  const still=f=>{stage.classList.add('tk-now');f();stage.offsetWidth;stage.classList.remove('tk-now')}
  function go(i,animate){
    stop();step=i
    const end=()=>paint(i,merges.length*(i>0))
    if(!animate||Core.calm())return still(end)
    if(i===0)return end()
    if(i===1){
      still(()=>paint(0,0));paint(1,0)
      for(let k=1;k<=BEATS;k++)later(100+(k-1)*330,()=>paint(1,bound(k),bound(k)-bound(k-1)))
      later(100+BEATS*330,end)
    }else{still(()=>paint(i-1,merges.length));end()}
  }
  // Hold the height of the tallest text under the blocks so the page does not jump.
  const reserve=()=>{under.style.minHeight='';still(()=>paint(1,merges.length));under.style.minHeight=under.offsetHeight+'px';width=stage.clientWidth}
  const ro=new ResizeObserver(()=>{if(stage.clientWidth&&stage.clientWidth!==width){reserve();go(step,false)}})
  const motion=()=>{if(Core.calm())go(step,false)}
  reserve();go(0,false);ro.observe(stage);addEventListener('motionchange',motion)
  return{show:go,destroy(){stop();ro.disconnect();removeEventListener('motionchange',motion)}}
}

/* ---------- try ---------- */
const MAX=500
const PRESETS=[['English','How are you today?'],['Hindi','आज आप कैसे हैं?'],['strawberry','strawberry'],['␣strawberry',' strawberry','strawberry with a space in front'],['Digits of pi','3.14159265358979'],['Python loop','for i in range(10):\n    print(i)'],['Emoji','👩‍🚀🚀']]
const graphemes=s=>window.Intl&&Intl.Segmenter?[...new Intl.Segmenter().segment(s)].map(x=>x.segment):[...s]
const wordCount=s=>window.Intl&&Intl.Segmenter?[...new Intl.Segmenter(undefined,{granularity:'word'}).segment(s)].filter(x=>x.isWordLike).length:(s.match(/\S+/g)||[]).length
// What to print on each block. A token that holds only some of a character's bytes is "part of" it.
function faces(norm,tokens){
  let at=0;const chars=graphemes(norm).map(g=>({g,a:at,z:at+=utf8.encode(g).length}));let first=0
  return tokens.map(t=>{
    while(chars[first]&&chars[first].z<=t.a)first++
    const hit=[];for(let i=first;chars[i]&&chars[i].a<t.z;i++)hit.push(chars[i])
    let text;try{text=strict.decode(new Uint8Array(t.bytes))}catch{}
    const emoji=hit.some(c=>(c.a<t.a||c.z>t.z)&&/\p{Extended_Pictographic}|\p{Regional_Indicator}/u.test(c.g))
    if(text===undefined||emoji)return{part:hit.map(c=>show(c.g)).join('')}
    text=show(text).replace(/^\p{M}/u,'◌$&').replace(/[\p{Cc}\p{Cf}\p{Zs}\p{Zl}\p{Zp}]/gu,c=>c==='\u200c'||c==='\u200d'?c:'U+'+c.codePointAt(0).toString(16).toUpperCase().padStart(4,'0'))
    return{text}
  })
}
function tryIt(root){
  root.innerHTML=CSS+`<div class="tk-root"><label for="tk-in">Type or paste text</label><textarea id="tk-in" maxlength="${MAX}" dir="auto" spellcheck="false" aria-describedby="tk-hint"></textarea>
<p class="tk-hint" id="tk-hint"></p><div class="tk-presets" role="group" aria-label="Examples">${PRESETS.map((p,i)=>`<button type="button" data-i="${i}" ${p[2]?`aria-label="${p[2]}"`:''}>${p[0]}</button>`).join('')}</div>
<div class="tk-counts" aria-live="polite">Loading the tokenizer...</div><ol class="tk-list" aria-label="Tokens and their IDs" tabindex="0"></ol>
<p class="tk-hint">␣ is a space, ↵ a new line. “Part of” means one character is split across several tokens.</p></div>`
  const box=root.querySelector('textarea'),counts=root.querySelector('.tk-counts'),list=root.querySelector('.tk-list'),hint=root.querySelector('.tk-hint'),buttons=[...root.querySelectorAll('.tk-presets button')]
  let timer
  function update(){
    const text=box.value,{norm,tokens}=run(text),f=faces(norm,tokens)
    const count=(n,word)=>`<span><b>${n}</b> ${word}${n===1?'':'s'}</span>`
    counts.innerHTML=count(tokens.length,'token')+count(graphemes(text).length,'character')+count(wordCount(text),'word')
    list.innerHTML=tokens.map((t,i)=>`<li style="--k:${colour(i)}"><span class="tk-t tk-glass${f[i].part!==undefined?' tk-part':''}">${f[i].part!==undefined?'part of '+Core.esc(f[i].part):Core.esc(f[i].text)}</span><span class="tk-n">${t.id}</span></li>`).join('')
    hint.textContent=box.value.length>=MAX?`You have reached the ${MAX} character limit. Anything longer is cut off.`:`Up to ${MAX} characters. It runs in your browser; nothing is sent anywhere.`
    buttons.forEach((b,i)=>b.setAttribute('aria-pressed',PRESETS[i][1]===text))
  }
  box.oninput=()=>{clearTimeout(timer);timer=setTimeout(update,120)}
  buttons.forEach((b,i)=>b.onclick=()=>{clearTimeout(timer);box.value=PRESETS[i][1];update()})
  box.value=PRESETS[0][1]
  setTimeout(update,30) // building the merge table takes a moment, so let the page paint first
}

window.SCENES=window.SCENES||{}
window.SCENES.tokens={steps:4,watch,try:tryIt}
})()
