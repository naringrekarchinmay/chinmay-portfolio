// Streaming answers: the same recorded reply, shown as it arrives or only at the end. Replay of CH3.stream in data/ch3.js.
(()=>{
  // Everything that has arrived ms after the request was sent. The last chunk is an empty end marker.
  const upTo=(chunks,ms)=>{const got=chunks.filter(([t,x])=>x&&t<=ms);return{n:got.length,text:got.map(c=>c[1]).join('')}}
  const secs=ms=>ms<1000?(Math.round(ms/10)/100).toFixed(2)+' s':(ms/1000).toFixed(1)+' s'

  const time=Kit.lanes({note:'Real times for one reply recorded from Qwen3.5 9B.',max:9,unit:'s',ticks:3,lanes:['All at once','Streamed'],steps:[
    {ms:3000,lanes:['All at once'],bars:[{l:0,a:0,b:8.84,t:'blank screen',c:8,k:'wait'}],marks:[{x:8.84,t:'8.8 s: the whole answer appears',c:7}],sum:'Nothing to read until the last token is written.'},
    {ms:3000,bars:[{l:0,a:0,b:8.84,t:'blank screen',c:8,k:'wait'},{l:1,a:0,b:.285,c:8,k:'wait'},{l:1,a:.285,b:8.84,t:'words arriving',c:6}],
      marks:[{x:.285,l:1,t:'First word: 0.29 s',c:6},{x:8.84,t:'Both finish: 8.8 s',c:7}],sum:'Same finish. A far shorter wait to start reading.'},
    {ms:3000,lanes:['Reading the prompt','Writing the answer'],bars:[{l:0,a:0,b:.261,c:3},{l:1,a:.285,b:8.84,t:'147 tokens, one by one',c:2}],
      marks:[{x:.261,l:0,t:'Read 25 tokens: 0.26 s',c:3},{x:8.84,l:1,t:'Write 147 tokens: 8.6 s, about 17 a second',c:2}],sum:'A longer prompt delays the start. A longer answer delays the end.'}
  ]})
  const wire=Kit.flow({h:290,mh:290,nodes:{
    b1:{at:[6,30,24],m:[2,26,42],t:'Browser',s:'',c:10},s1:{at:[68,30,24],m:[2,190,42],t:'Server',s:'',c:2},
    b2:{at:[6,178,24],m:[54,26,42],t:'Browser',s:'',c:10},s2:{at:[68,178,24],m:[54,190,42],t:'Server',s:'',c:3}
  },links:[['b1','s1'],['b2','s2']],steps:[
    {ms:3000,say:{b1:['reads words as they land',.8],s1:'Server-sent events: one way',b2:'both can send at any time',s2:'WebSocket: two ways'},
     send:[{a:'b1',b:'s1',t:'request',c:10,from:0,to:.2},{a:'s1',b:'b1',t:'data: B',from:.22,to:.45},{a:'s1',b:'b1',t:'data: read',from:.45,to:.68},{a:'s1',b:'b1',t:'data: rises',from:.68,to:.9,rest:.5},
       {a:'b2',b:'s2',t:'send',c:10,from:.1,to:.6,rest:.28},{a:'s2',b:'b2',t:'reply',c:3,from:.4,to:.9,rest:.28}]}
  ]})
  const watch=Kit.mix([[time,0],[time,1],[time,2],[wire,0]])

  function tryIt(root){
    const {chunks,q,stats}=CH3.stream,end=chunks[chunks.length-1][0],total=stats.eval_count,first=chunks[0][0]
    const u=Kit.ui(root,'A replay of one reply recorded from Qwen3.5 9B, with its real timing.')
    u.div('').innerHTML=Kit.card('The question',q,{c:10})
    let speed=1,at=end,timer=0,start=0
    const row=u.row(),play=u.button('Play both',go,row,true),stop=u.button('Stop',()=>halt(),row)
    u.choice('Speed',[[1,'Real time'],[4,'4 times faster']],1,v=>{speed=v;if(timer)start=performance.now()-at/v})
    const status=u.div(''),panes=u.div('k-two'),out=u.live()
    const full=upTo(chunks,end).text
    function pane(title,shown,wait,c){
      return`<div><h3 class="k-h">${title}</h3><p class="k-note">Clock <strong>${secs(at)}</strong> · first word ${wait}</p><div class="k-say" style="--c:var(--c${c})"><span>${Kit.esc(shown)}</span><span style="visibility:hidden">${Kit.esc(full.slice(shown.length))}</span></div></div>`
    }
    function paint(){
      const got=upTo(chunks,at),done=at>=end
      panes.innerHTML=pane('Streamed',got.text,at>=first?'at '+secs(first):'not yet',6)+pane('All at once',done?full:'',done?'at '+secs(end):'not yet',8)
      status.innerHTML=Kit.bar('Streamed, tokens on screen',got.n,total-1,String(got.n),6)+Kit.bar('All at once, tokens on screen',done?got.n:0,total-1,String(done?got.n:0),8)
      stop.disabled=!timer
    }
    function quit(){clearInterval(timer);timer=0}
    function finish(msg){quit();at=end;paint();out.textContent=msg}
    function go(){
      quit();if(Core.calm())return finish(`Replay finished (motion is off, so it is shown at once). The first word came at ${secs(first)} streamed and ${secs(end)} all at once.`)
      at=0;start=performance.now();out.textContent='Playing.'
      timer=setInterval(()=>{if(!root.isConnected)return quit();at=(performance.now()-start)*speed;
        if(at>=end||Core.calm())finish(`Replay finished. Both took ${secs(end)}, but the streamed side had something to read after ${secs(first)}.`);else paint()},50)
      paint()
    }
    function halt(){
      at=Math.min(end,(performance.now()-start)*speed);quit();paint()
      const n=upTo(chunks,at).n
      out.textContent=`Stopped at ${secs(at)}. ${total-n} of ${total} tokens were never needed, if the server stops writing when you disconnect. The streamed side keeps its ${n}; the other side has nothing to show.`
    }
    paint();out.textContent='Both are shown finished. Press “Play both” to watch them arrive.'
  }
  Kit.add('streaming',4,watch,tryIt);SCENES.streaming.math={upTo}
})()
