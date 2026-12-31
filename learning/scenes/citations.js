// Answers you can check. Notes and replies are recorded in data/ch5.js; the broken versions are edited here and labelled.
(()=>{
  const sentences=a=>a.split(/(?<=\.)\s+/)
  // notes: {number:text}. Figures belong to the next citation in the same sentence (the last one takes any left over).
  function check(answer,notes){
    return sentences(answer).map(text=>{
      const parts=text.split(/\[(\d+)\]/),cites=[],missing=[],wrong=[];let figures=0
      for(let i=1;i<parts.length;i+=2){
        const n=+parts[i];cites.push(n)
        const claim=parts[i-1]+(i+2>=parts.length?parts[i+1]:''),nums=claim.match(/\d+/g)||[]
        if(!(n in notes)){missing.push(n);continue}
        figures+=nums.length
        for(const x of nums)if(!(notes[n].match(/\d+/g)||[]).includes(x))wrong.push([x,n])
      }
      return{text,cites,missing,wrong,figures}
    })
  }
  const BREAK={
    none:a=>a,
    missing:a=>a.replace(/\[\d+\]/,'[7]'),
    figure:a=>a.replace('50 km','80 km'),
    swap:a=>{const[x,y]=[...new Set(a.match(/\[\d+\]/g))];return y?a.replace(/\[\d+\]/g,m=>m===x?y:m===y?x:m):a}
  }
  const notesOf=(D,r)=>Object.fromEntries(r.ids.map((id,i)=>[i+1,D.docs.find(d=>d.id===id).text]))

  const watch=root=>{
    const D=CH5,r=D.rag[4],N=notesOf(D,r),[one,two]=sentences(r.a),bare=t=>t.replace(/ \[\d+\]/g,'')
    const script=Kit.script({note:'A recorded reply about an invented shop.',steps:[
      {lines:[{who:'Staff',t:r.q,c:10},{who:'Answer',t:bare(r.a),c:2,mark:'wait'},{who:'Edited by us',t:'We removed the citations. Which note says 50 km? Is it this year’s?',c:8}],sum:'You can only take it on trust.'},
      {lines:[{who:'Answer',t:one,c:2},{who:'Open [1]',t:`Returns policy (2026): ${N[1]}`,c:6,mark:'ok'},{who:'Answer',t:two,c:2},{who:'Open [2]',t:`Gift cards (2026): ${N[2]}`,c:6,mark:'ok'}],sum:'Read the sentence beside the passage it points to.'},
      {lines:[{who:'Code',t:'Do notes [1] and [2] exist?',c:3,mark:'ok'},{who:'Code',t:'Sentence 1: is “50” in note 1?',c:3,mark:'ok'},{who:'Code',t:'Sentence 2: no figure, so nothing to compare',c:3,mark:'wait'},{who:'Optional',t:'A second model call: does the note support the sentence?',c:5,mark:'wait'}],sum:'A tick means the citation is well formed, not that it’s true.'}
    ]})
    const flow=Kit.flow({note:'Number the notes, then ask for the number after each fact.',h:300,mh:440,
      nodes:{
        a:{at:[1,30,24],m:[2,24,42],t:'[1] Returns policy',s:'30 days, under 50 km',c:6,k:'doc'},
        b:{at:[1,180,24],m:[54,24,42],t:'[2] Gift cards',s:'lost card: bring receipt',c:6,k:'doc'},
        model:{at:[39,105,20],m:[28,168,44],t:'Model',s:'asked to cite a note after each fact',c:2},
        ans:{at:[73,70,24],m:[10,310,78],t:'Answer',c:3}
      },
      links:[['a','model'],['b','model'],['model','ans']],
      steps:[{ms:2600,hot:['ans'],say:{ans:['“…more than 50 km [1]. A lost gift card can be replaced … [2].”',.85]},mark:{ans:['ok',.9]},
        send:[{a:'a',b:'model',t:'note [1]',from:0,to:.35},{a:'b',b:'model',t:'note [2]',from:.15,to:.5},{a:'model',b:'ans',t:'[1] [2]',from:.55,to:.85}]}]})
    return Kit.mix([[script,0],[flow,0],[script,1],[script,2]])(root)
  }

  const PICK=[[4,'80 km and a lost gift card'],[0,'Bring a bike back? (first notes)'],[1,'Time off after a baby?'],[2,'Bring a bike back? (second notes)']]
  const EDITS=[['none','Recorded answer'],['missing','Point to a note that does not exist'],['figure','Change 50 km to 80 km'],['swap','Swap the two citations']]
  function tryIt(root){
    const D=CH5,u=Kit.ui(root,'Real notes and replies from Qwen3.5 9B about an invented shop. The break buttons edit the reply here, and say so.')
    let at=4,edit='none',open=0
    u.choice('Recorded reply',PICK,at,v=>{at=v;edit='none';open=0;paint()})
    const row=u.row(),btns=EDITS.map(([k,t])=>u.button(t,()=>{edit=k;open=0;paint()},row,k==='none'))
    const out=u.live()
    out.onclick=e=>{const b=e.target.closest('[data-n]');if(!b)return;open=+b.dataset.n;paint();out.querySelector(`[data-n="${open}"][data-s="${b.dataset.s}"]`).focus()}
    function paint(){
      const r=D.rag[at],N=notesOf(D,r),shown=BREAK[edit](r.a),res=check(shown,N)
      btns.forEach((b,i)=>{const k=EDITS[i][0];b.disabled=k!=='none'&&BREAK[k](r.a)===r.a;b.setAttribute('aria-pressed',String(edit===k))})
      const problems=res.reduce((n,s)=>n+s.missing.length+s.wrong.length,0)
      let h=`<p><b>${edit==='none'?'The reply as recorded.':'Edited by us: “'+EDITS.find(e=>e[0]===edit)[1]+'”.'} ${problems?`The checks found ${problems} problem${problems>1?'s':''}.`:'Both checks pass.'}</b></p>`
      h+=res.map((s,i)=>{
        const exists=!s.cites.length?'no citation':s.missing.length?`✕ note ${s.missing.join(', ')} does not exist`:'✓ the note exists'
        const fig=!s.cites.length||s.missing.length===s.cites.length?'not checked':s.wrong.length?s.wrong.map(([x,n])=>`✕ number ${x} is not in note ${n}`).join('; '):s.figures?'✓ each figure is in its note':'no figure, so nothing to compare'
        const bad=s.missing.length||s.wrong.length
        return`<div class="k-say" style="--c:var(--c${bad?8:2})"><b>Sentence ${i+1}</b><span>${Kit.esc(s.text)}</span><div class="k-row">${s.cites.map(n=>`<button type="button" class="k-btn" data-n="${n}" data-s="${i}" aria-pressed="${open===n}">Open [${n}]</button>`).join('')}</div><p>Note number: ${Kit.esc(exists)}<br>Figures: ${Kit.esc(fig)}</p></div>`
      }).join('')
      h+='<h3 class="k-h ct-gap">The notes that were sent</h3>'+r.ids.map((id,i)=>{const d=D.docs.find(x=>x.id===id),on=open===i+1
        return`<div class="k-say ct-note ${on?'ct-on':''}" style="--c:var(--c6)"><b>${on?'▶ ':''}[${i+1}] ${Kit.esc(d.title)} (${d.year})</b><span>${Kit.esc(d.text)}</span></div>`}).join('')
      if(open&&!N[open])h+=Kit.card(`Note [${open}]`,'There is no such note. Nothing can back this sentence.',{c:8,mark:'bad'})
      if(edit==='swap'&&at===4)h+='<p>The gift card sentence now points at the returns policy and still passes, because it has no figure. Open the note to see that it says nothing about gift cards.</p>'
      if(edit==='none'&&at===2)h+='<p>Both checks pass, yet note [1] is the old 2023 policy. A tick doesn’t mean the note is current.</p>'
      if(edit==='none'&&at===0)h+='<p>Both checks pass, yet the first sentence is about borrowing demo bikes, not customer returns.</p>'
      out.innerHTML=h
    }
    paint()
  }
  Kit.add('citations',4,watch,tryIt);SCENES.citations.math={check,BREAK,notesOf}
  document.head?.insertAdjacentHTML('beforeend','<style>.ct-on{background:color-mix(in srgb,var(--c6) 36%,transparent);border-width:3px}.ct-gap{margin-top:20px}</style>')
})()
