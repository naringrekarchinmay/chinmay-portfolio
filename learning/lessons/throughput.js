window.LESSON={
 id:"throughput",
 title:"Fast for one, fast for many",
 minutes:8,
 lede:"A server can get more work done in total by serving more people at once. Each person then waits longer for their own answer.",
 problem:[
  "The handbook assistant now has thousands of users. On a quiet morning a question gets its answer quickly. At lunchtime many people ask at once, and the same server has to share its time between them.",
  "Two numbers describe what happens, and they pull against each other. **Latency** is how long one person waits. **Throughput** is how much work the server gets done in total. Here we count it in **tokens a second**, where a token is a small piece of text the model writes, often part of a word.",
  "This lesson measures both on one small model running on one laptop. Then it asks a practical question: how much load can the server take and still meet a target for the wait?"
 ],
 watch:{
  title:"Watch the total rise while each answer slows",
  caps:[
   "Your service has two numbers to watch. Latency is how long one person waits for an answer. Throughput is how much gets done in total, counted here in tokens a second.",
   "We ran one request at a time. The person gets 107.8 tokens a second, and the whole run finishes in 1.32 seconds. Nobody else is sharing the server at that moment.",
   "We then sent 16 requests at once. The total rises to 437.6 tokens a second, about 4.8 times the single-request total. Each person's speed falls to 29.5 tokens a second, and the run takes 4.39 seconds.",
   "Now pick a target for the wait, such as 95 in 100 first words within 1 second. The useful question is how much load still meets that target."
  ]
 },
 try:{
  title:"Find the load that still meets the target",
  intro:"The first chart uses the real laptop numbers. The second is a simulation with made-up load and capacity, so it shows the shape of the problem, not your server.",
  notice:[
   "Use the “n” control to choose how many requests run at once. The chart shows the total tokens a second and the tokens a second each person gets, from the real numbers. Set n to 1, then to 16, and see the two lines move in opposite directions.",
   "Move the requests per second control toward the capacity. Half the people wait less than the p50, and 95 in 100 wait less than the p95. Both stay low for a while, then climb steeply as the server nears full use, the p95 first. The target line marks the wait you promised.",
   "Read the “most load that meets the target” readout. It is 2.3 a second for a 1 second target. Push the load to 3: the p50 is still 0.4 seconds and the average 0.7, but the p95 is 2.4. The median and the average would not have warned you."
  ]
 },
 example:{
  title:"Percentiles and the target",
  intro:"The waits below are invented, not measured. They show the method. Nearest rank means: sort the waits, then take the one at position “percent of the count, rounded up”.",
  rows:[
   {code:"import math\n\ndef percentile(values, p):\n    ordered = sorted(values)\n    rank = math.ceil(p / 100 * len(ordered))\n    return ordered[rank - 1]",note:"Nearest rank. It sorts the waits and takes the one at the position for p, rounded up."},
   {code:"waits = [0.4, 0.5, 0.6, 0.6, 0.7, 0.7, 0.8, 0.8, 0.9, 0.9, 1.0, 1.1, 1.2, 1.4, 1.9, 2.3, 0.5, 0.6, 0.7, 0.8]",note:"Invented first-word waits in seconds. They are not from a real server."},
   {code:"p50 = percentile(waits, 50)\np95 = percentile(waits, 95)",note:"The median wait, and the wait that 95 in 100 people do not exceed."},
   {code:"print(f'p50 {p50} s, p95 {p95} s')",note:"Prints `p50 0.8 s, p95 1.9 s`. The median looks fine, and the slow tail is what breaks the promise."},
   {code:"print('target met' if p95 <= 1.0 else 'target missed')",note:"Prints `target missed`. The target is 95 in 100 first words within 1 second, so p95 must be 1.0 seconds or less."}
  ],
  after:"The waits are invented, so only the method carries over. Run the same check on real waits from your own logs."
 },
 fit:{
  text:"Any service where many people share one server has this trade-off. Set two targets together: one for the typical wait and one for the slow tail. An average on its own hides the tail.",
  use:[
   "Sizing a server for a known busy hour, with a target that the busy hour must meet",
   "Comparing two setups by how much work each finishes within the same target",
   "Deciding when to add capacity, before the wait gets close to breaking the target"
  ],
  avoid:[
   "Judging a service by its average wait",
   "Running a server at full use with no room for a spike",
   "Comparing throughput between setups measured under different loads"
  ],
  next:[
   {title:"Serving many people at once",why:"Shows how a server fills its slots, and why a long answer can hold others back."},
   {title:"Watching and cutting cost",why:"Once you know how much load a server takes, you can work out what serving it costs."}
  ]
 },
 check:[
  {q:"On our laptop, going from 1 request to 16 at once makes the total tokens a second rise about 4.8 times. What happens to each person's speed?",options:[
   {t:"It falls to about a quarter",right:true,why:"Each person gets 29.5 tokens a second with 16 requests, against 107.8 for one. That is about a quarter, so the server is shared rather than faster."},
   {t:"It stays the same, since the extra work is only queued",why:"The speeds were measured while the requests ran, and each one slowed down. Queuing is a different effect from sharing."},
   {t:"It rises, because more people share the cost",why:"Sharing does not make each answer faster. The recorded speed per person went down at every step from 1 to 16 requests."}
  ],see:"watch"},
  {q:"Your target is 95 in 100 first words within 1 second. Your average wait is 0.6 seconds. Is the target met?",options:[
   {t:"Yes, the average is well under 1 second",why:"An average can be low while a few people wait a long time. The target is about the slow end, so the average settles nothing."},
   {t:"No, the average must be under 0.5 seconds",why:"The target is about the tail, not the average, so no average figure settles it on its own."},
   {t:"The average alone cannot tell you",right:true,why:"The 95th percentile is the wait that 95 in 100 people do not exceed. Only that number, over the same time window, tells you whether the target holds."}
  ],see:"example"}
 ],
 deeper:{
  paras:[
   "Time to first token is the wait before the first word appears. Time to finish is when the whole answer is done. Tokens a second is the speed while the model writes. We measured the total time and the speed here, but not the time to first token. In our one-laptop run the whole run took 1.32 seconds for one request and 4.39 seconds for sixteen. The total speed counts the whole run, including reading the prompts, so for one request it comes out below the speed each person sees.",
   "A service level objective, or SLO, is a target written as a share of requests and a time window, such as 95 in 100 first words within 1 second over a day. The error budget is the share of requests you are allowed to miss before the target counts as broken. Writing the target this way makes it possible to check it, and to see how much of the budget is left.",
   "Averages hide the slow ones. If most requests are quick and a few are very slow, the average looks fine while the people in the tail are unhappy. That is why we compare percentiles. Leave headroom as well: a server that runs at full use all the time has no room for a spike, and the waits climb steeply as it nears full use, as the simulation shows."
  ],
  sources:[
   {title:"Service level objectives",url:"https://sre.google/sre-book/service-level-objectives/"},
   {title:"NVIDIA: LLM inference benchmarking",url:"https://developer.nvidia.com/blog/llm-benchmarking-fundamental-concepts/"}
  ]
 },
 recap:"Throughput is what the server does in total, and latency is what each person waits. Set a target for the slow end of the wait, then find how much load still meets it."
}
