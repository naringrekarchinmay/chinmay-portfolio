// Shared helpers for every page. Classic script: works from file://.
window.Core=(()=>{
  const KEY='layerwise2',sys=matchMedia('(prefers-reduced-motion:reduce)')
  let mem={}
  const read=()=>{try{return JSON.parse(localStorage.getItem(KEY))||mem}catch{return mem}}
  const write=s=>{mem=s;try{localStorage.setItem(KEY,JSON.stringify(s))}catch{}}
  const calm=()=>sys.matches||read().motion===false
  const mark=()=>{document.documentElement.classList.toggle('calm',calm());dispatchEvent(new Event('motionchange'))}
  sys.addEventListener('change',mark)
  document.documentElement.classList.toggle('calm',calm())
  return{
    calm,
    setMotion(on){write({...read(),motion:on});mark()},
    // f gets eased progress 0..1. The first frame can be stamped before the start, so clamp.
    tween(ms,f,done=()=>{}){
      if(calm()){f(1);done();return()=>{}}
      const s=performance.now();let id=requestAnimationFrame(function step(n){
        const k=Math.max(0,Math.min(1,(n-s)/ms));f(1-(1-k)**3)
        if(k<1)id=requestAnimationFrame(step);else done()})
      return()=>cancelAnimationFrame(id)},
    slab:(x,y,w,d,h)=>`<polygon class="l" points="${x},${y} ${x+w},${y+d} ${x+w},${y+d+h} ${x},${y+h}"/><polygon class="r" points="${x+w},${y+d} ${x+2*w},${y} ${x+2*w},${y+h} ${x+w},${y+d+h}"/><polygon class="t" points="${x},${y} ${x+w},${y-d} ${x+2*w},${y} ${x+w},${y+d}"/>`,
    esc:t=>String(t).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c])),
    progress:{
      get(){const s=read();return{done:s.done||{},last:s.last||null}},
      finish(id){const s=read();write({...s,done:{...s.done,[id]:true},last:id})}}
  }
})()
