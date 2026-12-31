window.LESSON={
 id:"serving",
 title:"Serving many people at once",
 minutes:9,
 lede:"A card can work on many requests at once, but only if the server schedules them well and has memory for each one.",
 problem:[
  "Your model runs on one graphics card. Requests arrive at different times, and each one takes a different time to finish, because some answers are long and some are short.",
  "If the server handles them strictly one at a time, most of the card goes unused, and every new request queues behind the last. If it starts a group together, the short answers wait for the longest one in the group. How the server builds its groups decides how much work it gets done.",
  "This lesson compares two ways of batching requests, then looks at the memory each request needs. The real numbers come from a small model on one laptop."
 ],
 watch:{
  title:"Watch slots fill and empty",
  caps:[
   "With one request at a time, most of the card's capacity goes unused, and each new request waits in a line.",
   "Static batching starts a group together. Each request that finishes early keeps its slot until the longest answer in the group is done, so those slots do no useful work in the meantime.",
   "Continuous batching changes the rule. After every token, a finished request leaves its slot, and a waiting request takes that slot straight away. The card stays full while work is waiting.",
   "The limit is memory for the KV cache, the working state each request keeps while it runs. Reserving the largest possible space for every request can waste much of that memory. PagedAttention hands out small blocks as they are needed, so more requests fit at once."
  ]
 },
 try:{
  title:"Run both schedulers and fill the memory",
  intro:"A simulation with 12 requests of different lengths and 4 slots. The request lengths are invented.",
  notice:[
   "Choose static or continuous batching. In the slot chart each row is a slot and each lettered bar is a request. In static batching, watch the empty slots while the longest answer in each group finishes. Then switch to continuous. The same 12 requests take 21 steps in place of 27, and the average wait to start falls from 8.7 steps to 4.4.",
   "In the memory part, choose reserve the maximum or pages. The readout shows how many requests fit at once. Reserving the maximum fits 3, and most of what they hold stays empty. Pages fit 9 in the same 24 blocks.",
   "The chart of real numbers shows total tokens a second and each person's speed for 1, 2, 4, 8 and 16 requests at once, measured on this laptop. The pattern matches the lesson “Fast for one, fast for many”: the total rises while each person's speed falls."
  ]
 },
 example:{
  title:"Two schedulers",
  intro:"Invented answer lengths, in tokens, for 12 requests and 4 slots. Each scheduler counts steps, where one step gives one token to every running request.",
  rows:[
   {code:"def static_steps(lengths, slots):\n    total = 0\n    for start in range(0, len(lengths), slots):\n        total += max(lengths[start:start + slots])\n    return total",note:"Each group of 4 runs until its longest answer ends, so each group takes as many steps as its longest answer."},
   {code:"def continuous_steps(lengths, slots):\n    waiting = list(lengths)\n    running = []\n    steps = 0\n    while waiting or running:\n        while waiting and len(running) < slots:\n            running.append(waiting.pop(0))\n        running = [left - 1 for left in running if left - 1 > 0]\n        steps += 1\n    return steps",note:"After every step, finished requests leave and waiting requests take their slots."},
   {code:"lengths = [3, 9, 2, 7, 4, 1, 8, 5, 6, 2, 10, 3]",note:"Invented answer lengths in tokens, one for each request."},
   {code:"print(f'static batching: {static_steps(lengths, 4)} steps')\nprint(f'continuous batching: {continuous_steps(lengths, 4)} steps')",note:"Prints `static batching: 27 steps` and `continuous batching: 21 steps`. On this list the same card finishes sooner when slots are refilled as they free up."}
  ],
  after:"Both schedulers do the same work. Only the order of work and the empty slots differ."
 },
 fit:{
  text:"Batching matters when many requests share one card at the same time. Use these ideas when you choose a server, set how many slots it runs, or read a dashboard that shows queue length and cache use.",
  use:[
   "Serving a chat assistant to many people at once",
   "Checking how much memory is left for new requests before a busy period",
   "Choosing between a server built for many people and a simple tool for one person or a few"
  ],
  avoid:[
   "Reserving the largest possible memory for every request",
   "Letting one very long prompt hold up everything behind it, unless it is read in chunks",
   "Judging a server only by its speed for one request"
  ],
  next:[
   {title:"Rent or run it yourself",why:"Shows what a card costs by the hour, and how much it can serve."},
   {title:"Speculative decoding",why:"Another way to get more tokens out of each pass of a big model."}
  ]
 },
 check:[
  {q:"Why does static batching waste slots when answer lengths differ?",options:[
   {t:"Finished requests keep their slot until all are done",right:true,why:"The group runs as one unit, so a short answer that finishes early leaves its slot idle until the longest answer in the group is done."},
   {t:"The card cannot run more than one request at a time",why:"Continuous batching keeps several requests running together on the same card, so the card can handle more than one at a time."},
   {t:"Each request needs its own copy of the model",why:"The waste comes from when slots are freed, not from how many copies of the model exist."}
  ],see:"watch"},
  {q:"A server reserves room for the longest possible answer for every request. What does that do to the number of requests that fit at once?",options:[
   {t:"It fits more, because every request has room",why:"Reserving room for the maximum means each request takes more memory than it needs, so fewer requests fit."},
   {t:"It fits fewer, because much of the reserved space stays empty",right:true,why:"Reserved space sits unused until a request grows into it. Paging hands out blocks only when they are needed, so more requests fit in the same memory."},
   {t:"It makes no difference, since most answers are short anyway",why:"The room is taken when the request starts, so it is used up whatever the final answer length turns out to be."}
  ],see:"try"}
 ],
 deeper:{
  paras:[
   "vLLM is an open-source server with an OpenAI-style API. It combines continuous batching with PagedAttention, which its authors introduced. In the servers they measured before it, only about 20% to 38% of the KV cache memory held anything useful. Handing out blocks as needed has a price: if replies grow and the blocks run out, the server has to pause a request and bring it back later. Requests that begin with the same text, such as a long system prompt, can share that part of their memory. A prompt that is read all at once can hold up the others, so reading it in chunks lets short requests in between.",
   "Watch the length of the queue and how full the cache is. A queue that keeps growing means the server cannot keep up, whatever its speed on a single request. Ollama and llama.cpp suit one person or a few, and they are simple to run on a laptop.",
   "Our measurements used llama.cpp on one laptop. The total tokens a second rose from 90.8 with one request to 437.6 with sixteen, while each person's speed fell from 107.8 to 29.5. More people share the card, and each one waits for a slower stream of tokens."
  ],
  sources:[
   {title:"Efficient memory management for LLM serving with PagedAttention",url:"https://arxiv.org/abs/2309.06180"},
   {title:"vLLM documentation",url:"https://docs.vllm.ai/en/latest/"}
  ]
 },
 recap:"A server shares one card among many requests. Refill each slot as soon as it frees, and give out memory in small pieces, so the card stays busy and more people fit."
}
