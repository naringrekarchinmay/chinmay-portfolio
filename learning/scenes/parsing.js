// Getting text out of a two-column PDF. The extractions and word positions are recorded in data/ch5.js.
(()=>{
  const CITY=['City bikes suit short','trips. They come with','a lock and lights.']
  const norm=t=>t.replace(/\s+/g,' ')
  // Words that share a top edge form a line, read left to right.
  const lines=ws=>[...new Set(ws.map(w=>w[1]))].sort((a,b)=>a-b).map(y=>ws.filter(w=>w[1]===y).sort((a,b)=>a[0]-b[0]))
  const text=ws=>lines(ws).map(l=>l.map(w=>w[4]).join(' ')).join('\n')
  // Our split for this page: body text divides at x 210, table rows stay as rows.
  function split(words){
    const band=(a,b)=>words.filter(w=>w[1]>=a&&w[1]<b),body=band(40,110)
    const table=lines(band(110,260)).map(l=>l.reduce((s,w,i)=>s+(i?w[0]-l[i-1][2]>15?' | ':' ':'')+w[4],'')).join('\n')
    return[text(band(0,40)),text(body.filter(w=>w[0]<210)),text(body.filter(w=>w[0]>=210)),table,text(band(260,1e4))].join('\n\n')
  }
  const QS={city:{t:'What do city bikes come with?',need:CITY},mtb:{t:'What does a mountain bike cost for a full day?',need:['Mountain','Full day','28']}}
  // Is what the answer needs still together?
  const intact=(t,q)=>q==='city'?norm(t).includes(norm(CITY.join(' '))):t.split('\n').some(l=>/Mountain/.test(l)&&/\b28\b/.test(l))
  const mark=(t,need)=>need.reduce((h,n)=>h.replace(Kit.esc(n),`<mark>${Kit.esc(n)}</mark>`),Kit.esc(t))
  const pre=html=>`<div class="k-tablew" tabindex="0"><pre class="pa-pre">${html}</pre></div>`

  const box=(x,y,w,h,c,solid)=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="3" style="stroke:var(--c${c});fill:var(--c${c});fill-opacity:${solid?.3:.12}"/>`
  const picture=svg=>`<div class="pa-pic"><img src="data/price-list.png" alt="An invented bike rental price list: two columns of text above a price table"><svg viewBox="0 0 420 300" aria-hidden="true">${svg}</svg></div>`
  const line=(t,c)=>`<span style="--c:var(--c${c})">${Kit.esc(t)}</span>`
  const STEPS=[
    {boxes:D=>D.words.map(w=>[w[0]-1,w[1],w[2]-w[0]+2,w[3]-w[1],3]),head:'What the file holds: words and places',
      out:D=>D.words.slice(3,8).map(w=>line(`“${w[4]}”  x ${Math.round(w[0])}  y ${Math.round(w[1])}`,3)),sum:'No sentences, no columns, no table.'},
    {boxes:()=>[48,64,80].map(y=>[16,y,318,15,8]),head:'Read line by line (real pypdf output)',
      out:D=>D.pypdf.split('\n').slice(1,7).map((t,i)=>line(t,i%2?7:3)),sum:'Left and right columns are shuffled together.'},
    {boxes:()=>[[15,44,122,56,3],[220,44,114,56,7]],head:'Columns first, then lines (our split)',
      out:D=>[0,1].flatMap(k=>split(D.words).split('\n\n')[k+1].split('\n').map(t=>line(t,k?7:3))),sum:'Each sentence is in one piece.'},
    {boxes:()=>[[15,121,310,19,5],[15,165,310,19,6],[235,121,52,85,6]],head:'The table, kept as rows',
      out:D=>split(D.words).split('\n\n')[3].split('\n').map((t,i)=>line(t,i===2?6:i?10:5)),sum:'28 means “Mountain, full day”.'}
  ]
  const watch=root=>{
    let cancel=()=>{}
    // Built once, so the page picture isn't reloaded on every frame.
    root.innerHTML=`<div class="k-box"><p class="k-note">An invented price list, drawn from a real PDF.</p><div class="k-two">${picture('')}<div class="pa-out"><b></b><div class="pa-lines"></div></div></div><p class="k-sum"></p></div>`
    const el=q=>root.querySelector(q),svg=el('svg'),head=el('.pa-out>b'),list=el('.pa-lines'),sum=el('.k-sum')
    function draw(s,k){
      const D=CH5.pdf,S=STEPS[s],B=S.boxes(D),O=S.out(D),seen=(i,n)=>k*1.25*n>=i+.5||k===1
      svg.innerHTML=B.map((b,i)=>seen(i,B.length)?box(...b):'').join('');head.textContent=S.head
      list.innerHTML=O.map((h,i)=>`<div class="${seen(i,O.length)?'':'k-ghost'}">${h}</div>`).join('')
      sum.textContent=S.sum;sum.classList.toggle('k-ghost',k<1)
    }
    return{show(s,animate){cancel();cancel=()=>{};if(animate)cancel=Core.tween(2200,e=>draw(s,1-Math.cbrt(1-e)));else draw(s,1)},destroy(){cancel()}}
  }

  const HOW={pypdf:'pypdf',layout:'pypdf_layout',split:'Columns split by hand'}
  const output=(D,how)=>how==='pypdf'?D.pypdf:how==='layout'?D.pypdf_layout.replace(/\n{3,}/g,'\n\n'):split(D.words)
  const WHY={
    city:{pypdf:'Broken. A line from the other column sits between each line of the sentence.',layout:'Broken. It looks tidy to you, but each text line still holds both columns.',split:'In one piece. The whole sentence about city bikes reads straight through.'},
    mtb:{pypdf:'Pulled apart. Each cell is on its own line, so only counting tells you which heading 28 belongs to.',layout:'Kept. Mountain and 28 share a line, and the spacing lines 28 up under “Full day”.',split:'Kept. The row and the headings are written as rows, so 28 sits in the “Full day” place.'}
  }
  function tryIt(root){
    const D=CH5.pdf,u=Kit.ui(root,'pypdf and pypdf_layout are real library output. “Split by hand” is our own code using the word positions, with this page’s column edge typed in.')
    let how='pypdf',q='city'
    u.div('',u.box).innerHTML=picture('')
    u.choice('Extraction',Object.entries(HOW),how,v=>{how=v;paint()})
    u.choice('Question',Object.entries(QS).map(([k,v])=>[k,v.t]),q,v=>{q=v;paint()})
    const out=u.live()
    function paint(){
      const ok=intact(output(D,how),q)
      out.innerHTML=Kit.card(ok?'Still usable':'Damaged',WHY[q][how],{c:ok?6:8,mark:ok?'ok':'bad'})
        +`<p>${Object.entries(HOW).map(([k,t])=>{const o=intact(output(D,k),q);return Kit.pill(`${t}: ${o?'✓ in one piece':'✕ pulled apart'}`,o?6:8)}).join(' ')}</p>`
        +`<h3 class="k-h">Extracted text, with the parts the answer needs marked</h3>`+pre(mark(output(D,how),QS[q].need))
    }
    paint()
  }
  Kit.add('parsing',4,watch,tryIt);SCENES.parsing.math={split,intact,output}
  document.head?.insertAdjacentHTML('beforeend',`<style>
.pa-pic{position:relative;max-width:520px;width:100%;margin:0 auto;border-radius:9px;overflow:hidden}.pa-pic img{display:block;width:100%;height:auto}
.pa-pic svg{position:absolute;inset:0;width:100%;height:100%}.pa-pic rect{stroke-width:1.6;filter:brightness(.8)}
.pa-out>b{display:block;font-size:16px;margin-bottom:8px}.pa-lines{font:15px/1.4 var(--mono);min-height:170px}
.pa-lines span{display:block;border:1.4px solid var(--c);background:color-mix(in srgb,var(--c) 14%,transparent);padding:2px 8px;margin-bottom:3px;white-space:pre-wrap}
.lesson .pa-pre{margin:0;font:15px/1.5 var(--mono);white-space:pre}.pa-pre mark{background:rgba(255,196,107,.3);color:inherit;border-radius:3px}
</style>`)
})()
