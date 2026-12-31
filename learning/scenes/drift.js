// Noticing slow decay: three signals, and each change shows up in only some of them. All made up.
(()=>{
  const W=26,REF=4
  const SIG=[ // usual level, usual week-to-week wobble, which way is bad
    {k:'dist',t:'Input distance',base:.05,sd:.015,dir:1,c:2,ymin:0,ymax:.5,fmt:v=>+v.toFixed(2)},
    {k:'test',t:'Fixed test score',base:91,sd:1,dir:-1,c:3,ymin:60,ymax:100,fmt:v=>+v.toFixed(0)},
    {k:'up',t:'Thumbs up',base:84,sd:2.2,dir:-1,c:6,ymin:60,ymax:100,fmt:v=>+v.toFixed(0)+'%'}]
  const CHANGE={product:{dist:.3,up:-10},handbook:{test:-9,up:-10},provider:{test:-10,up:-8},none:{}}
  function sim(change,start){
    const r=Kit.rng(11),normal=()=>Math.sqrt(-2*Math.log(1-r()))*Math.cos(2*Math.PI*r())
    const noise=SIG.map(s=>Array.from({length:W},()=>normal()*s.sd))
    return SIG.map((s,i)=>noise[i].map((e,w)=>s.base+e+(CHANGE[change][s.k]||0)*Kit.clamp((w+2-start)/4)))
  }
  // Weeks (counted from 1) on which the alert fires: `row` weeks in a row, each past `level` usual wobbles.
  function alarms(values,s,level,row){
    let run=0;const out=[]
    values.forEach((v,w)=>{run=w>=REF&&(v-s.base)*s.dir>level*s.sd?run+1:0;if(run>=row)out.push(w+1)})
    return out
  }

  const note='Made-up numbers.',pts=f=>Array.from({length:W},(_,i)=>[i+1,f(i+1)]),ramp=w=>Kit.clamp((w-10)/8)
  const thumbs=Kit.chart({note,x:'Week',y:'Thumbs up, percent',xmin:0,xmax:W,xfmt:Math.round,ymin:60,ymax:100,steps:[
    {lines:[{pts:pts(w=>84+Math.sin(w*2.3)*1.5-12*ramp(w)),c:8,t:'Thumbs up'}],sum:'Releases in these 26 weeks: none'}]})
  const world=Kit.flow({note,h:310,mh:420,nodes:{
    q:{at:[1,30,23],m:[2,24,42],t:'Users',s:'',c:2,k:'person'},d:{at:[38,30,24],m:[54,24,42],t:'Handbook',c:7,k:'doc'},p:{at:[75,30,22],m:[2,190,42],t:'Provider',s:'',c:3},
    a:{at:[38,205,24],m:[54,330,42],t:'Your assistant',s:'code unchanged',c:6}},links:[['q','a'],['d','a'],['p','a']],
    steps:[{say:{q:['new questions',.1],d:['old prices',.4],p:['updated model',.7]},mark:{q:['bad',.2],d:['bad',.5],p:['bad',.8]},send:[{a:'q',b:'a',t:'new topic',from:0,to:.35},{a:'d',b:'a',t:'stale fact',from:.3,to:.65},{a:'p',b:'a',t:'new habits',from:.6,to:.95}]}]})
  const gap=Kit.chart({note,x:'Week',y:'Distance of this week’s questions from a fixed early month',xmin:0,xmax:W,xfmt:Math.round,ymax:.5,steps:[
    {lines:[{pts:pts(()=>.2),c:7,t:'Warning level',dash:true},{pts:pts(w=>.04+Math.sin(w*1.7)*.012+.3*ramp(w)),c:2,t:'Input distance'}],sum:'The gap grows week by week'}]})
  const routine=Kit.script({note:'Invented example.',steps:[{lines:[
    {who:'Schedule',t:'Re-run the fixed test set: 91 last month, 82 today',c:3,mark:'bad'},
    {who:'A person',t:'Reads 20 real answers. Several quote last year’s price.',c:2,mark:'bad'},
    {who:'Fix',t:'Update the handbook and date each page',c:7},
    {who:'Test set',t:'Add the new questions users are asking',c:7},
    {who:'Schedule',t:'Run again: 90',c:6,mark:'ok'}]}]})
  const watch=Kit.mix([[thumbs,0],[world,0],[gap,0],[routine,0]])

  function tryIt(root){
    const u=Kit.ui(root,'Simulation with made-up numbers. Weeks 1 to 4 are the reference.')
    let change='product',start=10,level=2,row=false
    const WHY={product:'New questions move input distance. The fixed test holds only old questions, so it stays where it was.',
      handbook:'The questions look the same, so input distance stays flat. The test catches it because its right answers are kept up to date with the real facts.',
      provider:'The questions are the same but the answers changed. The fixed test sees that.',
      none:'Nothing changed, so every alert here is a false alarm.'}
    u.choice('What changes',[['product','Users ask about a new product'],['handbook','Handbook goes out of date'],['provider','Provider changes the model'],['none','Nothing']],change,v=>{change=v;paint()})
    u.slider('Week it changes',{min:6,max:20,value:start,fmt:v=>'week '+v},v=>{start=v;paint()})
    u.slider('Alert level',{min:1,max:4,step:.5,value:level,fmt:v=>v+' × usual wobble'+(v<2?' (tight)':v>2.5?' (loose)':'')},v=>{level=v;paint()})
    u.toggle('Alert only after 3 weeks in a row',false,v=>{row=v;paint()})
    const sum=u.live(),grid=u.row('k-two'),boxes=SIG.map(s=>{const d=u.div('',grid);u.head(s.t,d);return[u.div('',d),u.live('',d)]})
    function paint(){
      const data=sim(change,start);let total=0,fired=[]
      SIG.forEach((s,i)=>{
        const a=alarms(data[i],s,level,row?3:1),false_=a.filter(w=>!CHANGE[change][s.k]||w<start),real=a.filter(w=>!false_.includes(w))
        total+=false_.length;const hit=change!=='none'&&CHANGE[change][s.k]&&real[0];if(hit)fired.push(`${s.t.toLowerCase()} (week ${hit})`)
        const line=s.base+s.dir*level*s.sd
        Kit.drawChart(boxes[i][0],{lines:[{pts:[[1,line],[W,line]],c:7,dash:true},{pts:data[i].map((v,w)=>[w+1,v]),c:s.c}],marks:a.map(w=>({x:w,y:data[i][w-1],c:8})),alt:s.t+' by week'},{x:'Week',xmin:0,xmax:W,xfmt:Math.round,ymin:s.ymin,ymax:s.ymax,h:220,fmt:s.fmt})
        const moves=change!=='none'&&CHANGE[change][s.k]
        boxes[i][1].innerHTML=Kit.pill(moves?(hit?'alert in week '+hit:'moves, but no alert'):change==='none'?'nothing to find':'does not see this change',moves?(hit?6:7):3)+(false_.length?Kit.pill(`false alarms: ${false_.length}`,8):'')
      })
      sum.innerHTML=Kit.card(change==='none'?`False alarms: ${total}`:fired.length?'Noticed by '+fired.join(', '):'No signal raised an alert',WHY[change],{c:change==='none'?(total?8:6):fired.length?6:8})
        +'<p class="k-note">Dashed line: the alert level. Red dots: weeks the alert fired.</p>'
    }
    paint()
  }
  Kit.add('drift',4,watch,tryIt);SCENES.drift.math={sim,alarms,SIG,CHANGE}
})()
