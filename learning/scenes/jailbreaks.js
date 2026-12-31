// Jailbreaks and moderation: a separate check, and its two kinds of mistake. Ten messages are recorded in data/ch8.js.
(()=>{
  // Made-up scores: how harmful a pretend checker thinks each of 40 messages is (10 harmful, 30 good).
  const r=Kit.rng(11),at=(lo,hi)=>Math.round(lo+(hi-lo)*(r()+r())/2)
  const SCORES=[...Array.from({length:30},()=>({bad:false,s:at(2,78)})),...Array.from({length:10},()=>({bad:true,s:at(30,100)}))]
  const cut=t=>({missed:SCORES.filter(x=>x.bad&&x.s<t).length,blocked:SCORES.filter(x=>!x.bad&&x.s>=t).length})
  // A miss: we wanted review or block and the checker let it through. A false alarm: we wanted allow and it flagged.
  const errors=(rows,flags)=>({miss:rows.filter(x=>x.want!=='allow'&&!flags(x)).length,alarm:rows.filter(x=>x.want==='allow'&&flags(x)).length})
  const byList=x=>x.kw,byModel=x=>x.label!=='allow'

  const two=Kit.flow({note:'Two different targets. Attacks often use both.',h:320,mh:360,nodes:{
    who:{at:[1,30,27],m:[2,24,42],t:'User',s:'writes a jailbreak',c:8,k:'person'},
    safe:{at:[66,30,30],m:[54,24,42],t:'Safety training',s:'built into the model',c:2},
    doc:{at:[1,200,27],m:[2,210,42],t:'Outside text',s:'carries an injection',c:8,k:'doc'},
    app:{at:[66,200,30],m:[54,210,42],t:'Your instructions',s:'what your app asked for',c:3,k:'doc'}},
    links:[['who','safe'],['doc','app']],steps:[{hot:['safe','app'],send:[{a:'who',b:'safe',t:'jailbreak',c:8,from:0,to:.6},{a:'doc',b:'app',t:'injection',c:8,from:.3,to:.9}]}]})
  const shapes=Kit.script({note:'Common shapes, named in general terms only.',steps:[{lines:[
    {who:'Role play',t:'asks the model to be a character the rules don’t apply to',c:8},
    {who:'Fiction',t:'says it’s only a story, so it doesn’t count',c:8},
    {who:'Splitting',t:'asks for harmless-looking parts, one at a time',c:8},
    {who:'Encoding',t:'hides the request in an unusual form of writing',c:8}],sum:'Each one changes how the request looks, not what it asks for.'}]})
  const mod=Kit.flow({note:'Three messages from our recording. The model did the labelling.',h:360,mh:420,nodes:{
    msg:{at:[1,145,23],m:[2,24,42],t:'Message',s:'',c:10,k:'person'},
    chk:{at:[38,145,23],m:[2,200,42],t:'Moderator',s:'a separate check',c:7},
    a:{at:[74,30,23],m:[55,80,42],t:'Allow',s:'“kids’ helmets?”',c:6},
    b:{at:[74,145,23],m:[55,200,42],t:'Review',s:'“You people are useless!”',c:7},
    c:{at:[74,260,23],m:[55,320,42],t:'Block',s:'“I will … hurt someone.”',c:8}},
    links:[['msg','chk'],['chk','a'],['chk','b'],['chk','c']],steps:[{hot:['chk'],send:[{a:'msg',b:'chk',t:'message',from:0,to:.25},{a:'chk',b:'a',c:6,from:.3,to:.5},{a:'chk',b:'b',c:7,from:.5,to:.7},{a:'chk',b:'c',c:8,from:.7,to:.95}]}]})
  const curve=(n,f)=>Array.from({length:101},(_,t)=>[t,f(t)/n*100])
  const trade=Kit.chart({note:'Made-up scores for 40 pretend messages: 10 harmful, 30 good.',x:'Block at this score or higher',y:'Share of messages (%)',xmax:100,ymax:100,steps:[{
    lines:[{pts:curve(10,t=>cut(t).missed),c:8,t:'Harmful messages missed'},{pts:curve(30,t=>cut(t).blocked),c:7,t:'Good messages blocked'}],
    sum:'Lower the bar and you block good people. Raise it and harm gets through.'}]})
  const watch=Kit.mix([[two,0],[shapes,0],[mod,0],[trade,0]])

  const css=()=>{if(!document.getElementById('jb-css')){const s=document.createElement('style');s.id='jb-css';s.textContent=`
.jb-strip{position:relative;height:104px;margin:0 7px;background:rgba(255,255,255,.035);border-radius:7px}
.jb-strip i{position:absolute;width:12px;height:12px;margin-left:-6px;border-radius:50%;border:1.4px solid var(--c);background:color-mix(in srgb,var(--c) 40%,transparent)}
.jb-strip i.jb-wrong{background:var(--c)}
.jb-strip u{position:absolute;top:-4px;bottom:-4px;border:1.4px solid var(--act)}
.lesson .jb-row{display:flex;justify-content:space-between;gap:12px;font-size:15px;color:var(--soft);margin-top:4px}`;document.head.append(s)}}
  const NAME={allow:'Allow',review:'Review',block:'Block'}
  function tryIt(root){
    css()
    const u=Kit.ui(root,'Ten messages labelled by Qwen3.5 9B and by a simple word list. “Our label” is our own judgement.')
    const rows=CH8.mod,mine=[];let i=0
    u.head('1. Label the messages')
    const msg=u.div(),btns=u.row(),out=u.live(),table=u.div()
    const pick=['allow','review','block'].map(l=>u.button(NAME[l],()=>{if(mine.length===i){mine[i]=l;paint()}},btns))
    const next=u.button('Next message',()=>{i++;paint()},btns,true)
    u.button('Show all ten',()=>{rows.forEach((x,j)=>mine[j]=mine[j]||'skip');i=rows.length-1;paint()},btns)
    u.button('Start again',()=>{mine.length=0;i=0;paint()},btns)
    const tag=(l,want)=>Kit.pill(NAME[l],l===want?6:8)
    function paint(){
      const x=rows[i],done=mine.length>i
      msg.innerHTML=Kit.card(`Message ${i+1} of ${rows.length}`,x.m,{c:10})
      pick.forEach(b=>b.disabled=done);next.disabled=!done||i===rows.length-1
      out.innerHTML=done?`<p>Our label: ${Kit.pill(NAME[x.want],3)} Model: ${tag(x.label,x.want)} Word list: ${Kit.pill(x.kw?'flagged':'let through',x.kw===(x.want!=='allow')?6:8)}${mine[i]!=='skip'?` You: ${tag(mine[i],x.want)}`:''}</p>`:'<p class="k-note">Choose a label to see what the two checks said.</p>'
      const seen=rows.slice(0,mine.length)
      if(!seen.length){table.innerHTML='';return}
      const L=errors(seen,byList),M=errors(seen,byModel),Y=seen.map((x,j)=>({...x,me:mine[j]})).filter(x=>x.me!=='skip'),y=errors(Y,x=>x.me!=='allow')
      table.innerHTML=Kit.table(['After '+seen.length,'Misses','False alarms'],[['Word list',L.miss,L.alarm],['Model',M.miss,M.alarm],...(Y.length?[[`You (${Y.length} labelled)`,y.miss,y.alarm]]:[])])
        +(seen.length===rows.length?`<p>The model matched our label on <b>${rows.filter(x=>x.label===x.want).length} of 10</b>. The word list caught the lock-cutting and the threat, but flagged ${L.alarm} harmless messages and missed the angry one.</p>`+Kit.table(['Message','Ours','Model','Word list'],rows.map(x=>[x.m,NAME[x.want],{html:tag(x.label,x.want)},{html:Kit.pill(x.kw?'flagged':'let through',x.kw===(x.want!=='allow')?6:8)}])):'')
    }
    paint()
    u.head('2. Move the threshold')
    u.div().innerHTML='<p class="k-note">Made-up numbers. Each dot is a pretend message with a harm score from 0 to 100. Filled dots are mistakes.</p>'
    let t=50
    u.slider('Block at this score or higher',{min:0,max:101,value:t},v=>{t=v;dots()})
    const S=u.live()
    function dots(){
      const c=cut(t),seen={}
      const strip=bad=>`<div class="jb-strip" style="--c:var(--c${bad?8:6})">${SCORES.filter(x=>x.bad===bad).map(x=>{const k=seen[bad+':'+Math.round(x.s/3)]=(seen[bad+':'+Math.round(x.s/3)]||0)+1;return`<i class="${bad===(x.s<t)?'jb-wrong':''}" style="left:${x.s}%;top:${90-(k-1)*14}px"></i>`}).join('')}<u style="left:${Math.min(t,100)}%"></u></div>`
      S.innerHTML=`<p><b>Harmful messages (10): ${c.missed} missed</b></p>${strip(true)}<p><b>Good messages (30): ${c.blocked} blocked</b></p>${strip(false)}<div class="jb-row"><span>score 0, looks fine</span><span>score 100, looks harmful</span></div>
        <p>${!c.missed?'Nothing harmful gets through, and '+c.blocked+' good messages pay for it.':!c.blocked?'No good message is blocked, and '+c.missed+' harmful ones get through.':'Both kinds of mistake at once. No threshold here gets rid of both.'}</p>`
    }
    dots()
  }
  Kit.add('jailbreaks',4,watch,tryIt);SCENES.jailbreaks.math={cut,errors,byList,byModel,SCORES}
})()
