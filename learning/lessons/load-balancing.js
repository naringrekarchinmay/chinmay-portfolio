window.LESSON={
 id:"load-balancing",
 title:"Load balancing",
 minutes:7,
 lede:"A load balancer shares incoming requests across several copies of your app, so no single copy has to handle them all.",
 problem:[
  "One server runs your summary app. On a busy afternoon, requests arrive faster than it can finish them, and the queue grows. Users wait longer, and some give up before they get an answer.",
  "Adding servers is the obvious fix, but something has to decide which server gets each request. That job belongs to a load balancer. It sits in front of the copies and hands each request to one of them.",
  "Model calls make that decision harder, because their lengths vary a lot. One request may take a second and another may take fifteen, and a balancer that ignores this can send many long ones to the same server. This lesson covers how the choice is made, and what happens when a server fails."
 ],
 watch:{
  title:"Watch requests spread across three servers",
  caps:[
   "One server gets too many requests, and the queue grows. Adding more capacity is the fix, but only if the requests are shared out.",
   "The balancer shares the requests out in turn: the first to server 1, the next to server 2, and so on. Each server gets the same number of requests.",
   "Model calls vary a lot in length. Sending in turn can give one server a run of long calls while the others are free. Sending to the server with the fewest open requests adapts to that.",
   "A health check tests each server on a timer. A server that fails the check is taken out of rotation, and the others carry on, as long as any request can go to any server."
  ]
 },
 try:{
  title:"Share the requests",
  intro:"A simulation with a fixed random seed. The jobs are made up: short ones take 1 second, long ones take 15 seconds, and one job in five is long.",
  notice:[
   "Start with “In turn”: the average wait is 12.2 s, and 95 in 100 answers arrive within 39.1 s (the p95). Choose “Fewest open requests” and they fall to 4.1 s and 15.0 s. The lanes show what each server is working on.",
   "Go back to “In turn” and tick “Server 2 dies at 20 s”. With “Health checks” off, 16 requests fail. With them on, 1 fails, because the balancer stops sending work there 3 s later. The waits grow, since two servers now do the work of three.",
   "With server 2 dead and the checks off, choose “Fewest open requests”. Now 22 fail. A dead server that fails at once always looks free, so it draws even more requests."
  ]
 },
 example:{
  title:"In turn against fewest open",
  intro:"A simple simulation of three servers, each working on one request at a time. The requests arrive one per second, and the code adds up how long each one waited.",
  rows:[
   {code:"import heapq",note:"The standard library's heap, used to track the finish times of the requests still open on each server."},
   {code:"durations = [15, 1, 1] * 6",note:"Eighteen made-up jobs. Every third one takes 15 seconds, so the long ones arrive in a regular pattern."},
   {code:"def simulate(choose):\n    open_jobs = [[], [], []]\n    free_at = [0, 0, 0]\n    total_wait = 0\n    for i, duration in enumerate(durations):\n        now = i\n        for heap in open_jobs:\n            while heap and heap[0] <= now:\n                heapq.heappop(heap)\n        s = choose(i, open_jobs)\n        start = max(now, free_at[s])\n        free_at[s] = start + duration\n        heapq.heappush(open_jobs[s], free_at[s])\n        total_wait += start - now\n    return total_wait",note:"Each request goes to the server that choose picks. The length of a server's heap is its number of open requests."},
   {code:"in_turn = simulate(lambda i, open_jobs: i % 3)\nprint('in turn: total wait', in_turn, 's')",note:"Prints `in turn: total wait 180 s`. Every long job lands on the same server, so the waits build up there."},
   {code:"fewest = simulate(lambda i, open_jobs: min(range(3), key=lambda s: len(open_jobs[s])))\nprint('fewest open: total wait', fewest, 's')",note:"Prints `fewest open: total wait 115 s`. Each request goes to the server with the fewest open requests, so the long jobs spread out."}
  ],
  after:"The same requests, the same servers, and a different rule for choosing. The total wait is lower because a server stuck on a long job keeps its requests open, so new ones go elsewhere."
 },
 fit:{
  text:"A balancer helps when one copy of the app cannot keep up with the load, and when you want the service to keep running if a copy fails. Model calls are a special case, because their lengths vary so much.",
  use:[
   "Several copies of the same app, where any request can reach any copy",
   "Health checks that remove a failed server from rotation",
   "Fewest-open or least-work rules when request lengths vary a lot"
  ],
  avoid:[
   "Keeping a user's conversation in one server's memory, so the next request sent elsewhere is missing it",
   "Sending in turn (also called round robin) when the work is very uneven in length",
   "A balancer with no health checks, so a dead server keeps getting requests"
  ],
  next:[
   {title:"Caching with Redis",why:"A shared cache gives every copy of the app the same stored answers."},
   {title:"Rate limits, yours and theirs",why:"Limits stop one user from filling every server, whichever server they reach."}
  ]
 },
 check:[
  {q:"Requests take anywhere from 1 to 15 seconds. Why can sending requests in turn still overload one server?",options:[
   {t:"The balancer sends the largest requests first to the biggest server",why:"The balancer does not sort by size. The trouble is that equal turns ignore how long each request takes."},
   {t:"In turn ignores how long each request takes, so long ones can stack up",right:true,why:"Each server gets the same number of requests, not the same amount of work. A run of long requests can all land on one server."},
   {t:"A balancer can only send one request to one server at a time",why:"A balancer sends each request to one server, and the next request can go elsewhere. The uneven load comes from request length."}
  ],see:"watch"},
  {q:"A server stops responding in the middle of the afternoon, and health checks are on. What should happen?",options:[
   {t:"The balancer takes that server out of rotation, and the others carry on",right:true,why:"A failed health check removes the server from the pool, so new requests go to the servers still working. This works when any request can go to any server."},
   {t:"The balancer keeps sending it requests, in case it recovers on its own soon",why:"Requests sent to a dead server fail. Health checks exist to stop that."},
   {t:"The whole service stops until someone repairs the server by hand",why:"Stopping the service takes the working servers down too. The health check lets the rest keep serving."}
  ],see:"try"}
 ],
 deeper:{
  paras:[
   "Sending in turn, or round robin, is simple, and it works well when requests take about the same time. Fewest open requests sends each new request to the server with the fewest unfinished ones, so it adapts when lengths vary. Random choice needs no shared state, but it can bunch up by chance. Each strategy trades simplicity against how well it handles uneven work.",
   "Keep user state in a shared store, not in one server's memory. If a conversation lives on server 2 and the next message goes to server 1, the context is missing. A shared store, such as Redis, lets any copy read it.",
   "A streaming answer holds its connection open for longer than an ordinary reply, so each server has more connections open at once. For self-hosted models, sending requests that start with the same prompt to the same server can reuse work that server has already cached. That helps speed, and it pulls against spreading the load evenly."
  ],
  sources:[
   {title:"NGINX: HTTP load balancing",url:"https://docs.nginx.com/nginx/admin-guide/load-balancer/http-load-balancer/"},
   {title:"AWS builders' library: implementing health checks",url:"https://aws.amazon.com/builders-library/implementing-health-checks/"}
  ]
 },
 recap:"A balancer shares requests across copies of your app. Choose a rule that copes with uneven request lengths, keep user state out of any one server, and remove a server that fails its health check."
}
