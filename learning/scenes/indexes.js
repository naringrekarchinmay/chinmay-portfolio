// Finding data fast: look at every row, or search a sorted copy by halving.
(()=>{
  if(document.head)document.head.insertAdjacentHTML('beforeend',`<style>.lesson .ix-s p.k-sum{margin-top:14px}
.ix-g{display:grid;grid-template-columns:repeat(8,minmax(0,1fr));gap:5px;margin-top:6px}
.ix-g i{font-style:normal;font-size:16px;font-variant-numeric:tabular-nums;text-align:center;padding:8px 0;border-radius:6px;border:1.4px solid var(--c);background:color-mix(in srgb,var(--c) 18%,var(--panel));transition:opacity .2s}
.ix-g .ix-off{opacity:.22}.ix-g .ix-on{background:color-mix(in srgb,var(--c) 65%,var(--panel));font-weight:800}
.lesson .ix-h{font-weight:650;margin-top:14px;font-size:16px}
.ix-list{display:grid;grid-template-columns:repeat(auto-fill,minmax(150px,1fr));gap:6px;margin-top:8px}
.ix-list div{font-size:15px;padding:6px 10px;border-radius:6px;border:1.4px solid var(--line);font-family:var(--mono)}
.ix-list .ix-hit{border-color:var(--c6);background:color-mix(in srgb,var(--c6) 28%,transparent);font-weight:700}</style>`)

  const rand=Kit.rng(7),ROWS=Array.from({length:32},(_,i)=>i+10)
  for(let i=31;i;i--){const j=Math.floor(rand()*(i+1));[ROWS[i],ROWS[j]]=[ROWS[j],ROWS[i]]}
  const SORTED=[...ROWS].sort((a,b)=>a-b)
  // Positions looked at, and the range still possible before each look.
  function search(list,want){
    let lo=0,hi=list.length-1
    const looks=[]
    while(lo<=hi){const mid=(lo+hi)>>1;looks.push({lo,hi,mid});if(list[mid]===want)break;list[mid]<want?lo=mid+1:hi=mid-1}
    return looks
  }
  // A value that sits late in the table and takes a typical number of looks in the index.
  const WANT=ROWS.slice(24).find(v=>search(SORTED,v).length===5)
  const halvings=n=>Math.ceil(Math.log2(n+1))
  const grid=(vals,cls,c)=>`<div class="ix-g">${vals.map((v,i)=>{const[k,col]=cls(v,i);return`<i class="${k}" style="--c:var(--c${col||c})">${v}</i>`}).join('')}</div>`
  const sum=(t,k)=>`<p class="k-sum ${k>=1?'':'k-ghost'}">${t}</p>`
  function frame(s,k){
    if(s===0){const n=Math.min(32,Math.floor(k*33))
      return`<p class="ix-h">32 rows, each with a customer number. Wanted: customer ${WANT}</p>${grid(ROWS,(v,i)=>i<n?[v===WANT?'ix-on':'',v===WANT?6:7]:['',1],1)}${sum(`Rows looked at: ${n} of 32`,1)}`}
    if(s===1){const on=k>.6,at=ROWS.indexOf(WANT)
      return`<p class="ix-h">Table, in the order the rows arrived</p>${grid(ROWS,v=>on&&v===WANT?['ix-on',6]:['',1],1)}<p class="ix-h ${k>.2?'':'k-ghost'}">Index: the same numbers, sorted</p><div class="${k>.2?'':'k-ghost'}">${grid(SORTED,v=>on&&v===WANT?['ix-on',6]:['',2],2)}</div>${sum(`Each index entry remembers its row: ${WANT} → row ${at+1}`,on?1:0)}`}
    if(s===2){const L=search(SORTED,WANT),n=Math.min(L.length,1+Math.floor(k*L.length)),now=L[n-1],done=n===L.length&&SORTED[now.mid]===WANT
      return`<p class="ix-h">Index, sorted. Look in the middle, drop half, repeat</p>${grid(SORTED,(v,i)=>i===now.mid?['ix-on',done?6:7]:i<now.lo||i>now.hi?['ix-off',2]:['',2],2)}<p class="ix-h">Looks so far: ${L.slice(0,n).map(x=>SORTED[x.mid]).join(', ')}</p>${sum(`${L.length} looks instead of 32. For 1,000,000 rows, about ${halvings(1e6)}.`,k)}`}
    const max=Math.max(...CH4.insert.map(x=>x.ms))
    return`<p class="ix-h">One new row has to be written in all of these places</p><div class="ix-list" style="grid-template-columns:repeat(auto-fit,minmax(130px,1fr))">${['Table','Index 1','Index 2','Index 3','Index 4'].map((t,i)=>`<div class="${k>i*.12+.05?'ix-hit':''}">${t}${k>i*.12+.05?' + 1':''}</div>`).join('')}</div>
      <p class="ix-h">Measured: adding 200,000 rows</p>${CH4.insert.map(x=>Kit.bar(`${x.indexes} ${x.indexes===1?'index':'indexes'}`,x.ms*Kit.clamp(k*1.3),max,`${x.ms} ms`,x.indexes?7:6)).join('')}${sum('Faster reads are paid for on every write.',k)}`
  }
  const watch=root=>{
    const el=document.createElement('div');el.className='k-box ix-s';root.append(el)
    let cancel=()=>{}
    const draw=(s,k)=>el.innerHTML=`<p class="k-note">${s<2?'Invented example.':s===2?'Invented example. A real B-tree branches much wider than halving, so it needs only a few levels.':'Measured with SQLite in memory on an Apple M4.'}</p>${frame(s,k)}`
    const stop=()=>{cancel();cancel=()=>{}}
    return{show(s,animate){stop();if(animate&&!Core.calm())cancel=Core.tween(s===1?2200:3000,e=>draw(s,e));else draw(s,1)},destroy:stop}
  }

  // A small index on (customer, date), stored in the database's sort order (capitals first).
  const ENTRIES=[['Ana','05 Jan'],['Ana','09 Mar'],['Ben','05 Jan'],['Ben','12 Feb'],['Cara','05 Jan'],['Cara','09 Mar'],['ana','12 Feb'],['ben','09 Mar']]
  const QUERIES={
    cust:{t:'customer only',sql:"WHERE customer = 'Ben'",uses:true,hit:e=>e[0]==='Ben',why:'customer is the first column, so all of Ben’s entries sit together. Search to the first one, read until Ben ends.'},
    both:{t:'customer and date',sql:"WHERE customer = 'Ben' AND date = '12 Feb'",uses:true,hit:e=>e[0]==='Ben'&&e[1]==='12 Feb',why:'Inside Ben’s block the dates are sorted too, so both columns narrow the search.'},
    date:{t:'date only',sql:"WHERE date = '05 Jan'",uses:false,hit:e=>e[1]==='05 Jan',why:'In general, no. The list is sorted by customer first, so one date is scattered all through it.'},
    lower:{t:'lower(customer)',sql:"WHERE lower(customer) = 'ana'",uses:false,hit:e=>e[0].toLowerCase()==='ana',why:'The index is sorted by the stored text, not by lower(customer), so the matches are apart. An index on lower(customer) would fix this.'}
  }
  const num=n=>n.toLocaleString('en-US')

  function tryIt(root){
    const u=Kit.ui(root,'Counted steps work for any size. Times were measured with SQLite in memory on an Apple M4.')
    let e=6,q='cust'
    u.slider('Rows in the table',{min:3,max:9,value:e,fmt:v=>num(10**v)},v=>{e=v;size()})
    const two=u.div('k-two'),count=u.div('',two),meas=u.div('',two)
    u.head('Which query can use an index on (customer, date)?')
    u.choice('The query filters on',Object.entries(QUERIES).map(([k,x])=>[k,x.t]),q,v=>{q=v;query()})
    const out=u.live()
    const max=Math.max(...CH4.index.map(x=>x.scan_ms))
    function size(){
      const n=10**e,h=halvings(n),m=CH4.index.find(x=>x.rows===n)
      count.innerHTML=Kit.card('No index: rows to look at',num(n),{c:7})+Kit.card('Halving a sorted index: steps, counted',`about ${h}`,{c:6})
        +`<p style="margin-top:10px">${num(Math.round(n/h))} times fewer looks to find one value.</p>`
      meas.innerHTML=(m?`<p><b>Measured at ${num(n)} rows:</b> scan ${+m.scan_ms.toPrecision(3)} ms, index ${+m.index_ms.toPrecision(2)} ms.</p>`:`<p><b>Not measured at this size.</b> The step counts still hold.</p>`)
        +CH4.index.map(x=>Kit.bar(`${num(x.rows)} rows, scan`,x.scan_ms,max,`${+x.scan_ms.toPrecision(2)} ms`,x===m?7:1)+Kit.bar('with index',x.index_ms,max,`${+x.index_ms.toPrecision(2)} ms`,6)).join('')
    }
    function query(){
      const x=QUERIES[q]
      out.innerHTML=Kit.card(x.uses?'Yes, it can use the index':'No, it has to check everything',`${x.sql}\n${x.why}`,{c:x.uses?6:8,mark:x.uses?'ok':'bad'})
        +`<p class="k-note" style="margin-top:10px">Invented example: the index, in order. Matching entries are lit.</p><div class="ix-list">${ENTRIES.map((r,i)=>`<div class="${x.hit(r)?'ix-hit':''}">${i+1}. ${r[0]}, ${r[1]}</div>`).join('')}</div>`
    }
    size();query()
  }
  Kit.add('indexes',4,watch,tryIt);SCENES.indexes.math={search,halvings,SORTED,WANT,ENTRIES,QUERIES}
})()
