window.LESSON={
 id:"rate-limits",
 title:"Rate limits, yours and theirs",
 minutes:8,
 lede:"Every model call costs time and money, so both you and the model provider limit how fast requests can arrive. A rate limit decides who waits and who is refused.",
 problem:[
  "Your PDF app sends each summary to a model. One enthusiastic user uploads and requests 100 documents in a minute. Without a limit, that burst fills the queue, and every other user waits behind it while your bill climbs.",
  "The provider has its own limits, in requests and in text tokens per minute. If your app goes over them, the provider refuses the calls. Your app has to limit itself first, so the refusals come from your rules and not from theirs."
 ],
 watch:{
  title:"Watch a bucket of permits empty",
  caps:[
   "One user sends 100 requests, and everyone else waits. Nothing stops the burst, so the other users' requests queue behind it.",
   "A token bucket holds permits, not text tokens. It holds up to 5 and refills 1 a second. Each request takes one permit, and a request with no permit waits or is refused.",
   "When the bucket is empty, the answer is 429 Too Many Requests, with a Retry-After time that tells the client when to try again.",
   "The model provider limits you the same way, in requests and in text tokens per minute. So your app has to queue work and slow down as it nears those limits."
  ]
 },
 try:{
  title:"Tune the bucket and the provider limit",
  intro:"This is a simulation over 20 seconds. It uses the same token bucket as the example. Accepted requests and refused requests are drawn on a timeline, with counts. The provider part is a separate calculation.",
  notice:[
   "Keep the capacity at 5 and the refill at 1 a second, then pick “Steady, 2 a second”. Refusals start once the bucket empties, because requests arrive at 2 a second and permits come back at 1 a second.",
   "Pick “burst of 20” and set the capacity to 20. All 20 get through at once. Lower the capacity to 5 and most of the burst is refused, each with a 429 and a retry time.",
   "The made-up provider limit is fixed at 100,000 text tokens a minute. Move the tokens per request from 500 to 20,000. The most requests that fit in a minute falls from 200 to 5."
  ]
 },
 example:{
  title:"A token bucket with explicit time",
  intro:"This is a small token bucket in plain Python. Time is passed in as a number of seconds, so the output is the same every run.",
  rows:[
   {code:"class TokenBucket:\n    def __init__(self, capacity, refill_per_second):\n        self.capacity = capacity\n        self.refill = refill_per_second\n        self.tokens = capacity\n        self.last = 0\n\n    def allow(self, now):\n        self.tokens = min(self.capacity, self.tokens + (now - self.last) * self.refill)\n        self.last = now\n        if self.tokens >= 1:\n            self.tokens -= 1\n            return True\n        return False",note:"Each request takes one permit. Permits come back at the refill rate, up to the capacity, so short bursts are allowed but the average rate is capped."},
   {code:"bucket = TokenBucket(capacity=5, refill_per_second=1)",note:"A bucket that holds up to 5 permits and gets 1 back each second. It starts full."},
   {code:"print([bucket.allow(0) for _ in range(6)])",note:"Prints `[True, True, True, True, True, False]`. The sixth request at the same instant finds the bucket empty."},
   {code:"print('t=2:', bucket.allow(2))",note:"Prints `t=2: True`. Two seconds of refill brought back two permits, so this request is allowed."}
  ],
  after:"A refused request should get a clear answer, such as 429 with a retry time, rather than silence. The client can then wait instead of sending the same request again straight away."
 },
 fit:{
  text:"Rate limits protect your app from its own users and from the provider's limits. They also help cap your bill, since every request to a model costs something.",
  use:[
   "Per-user or per-key limits on expensive actions such as summaries",
   "Limits on tokens as well as requests, so a long document counts for more",
   "Queues that slow down work when the provider's limit is close"
  ],
  avoid:[
   "One global limit for everyone, which lets a single heavy user block the rest",
   "Retrying a 429 straight away, which only adds to the load",
   "Limiting by IP address alone, because many people can share one address"
  ],
  next:[
   {title:"Slow work in the background",why:"Work that has to wait for a limit fits well in a queue, rather than failing the request."},
   {title:"Logs and metrics",why:"You need counts of refused requests to know whether a limit is too tight or too loose."}
  ]
 },
 check:[
  {q:"The bucket is empty and a request arrives. What should the server send back?",options:[
   {t:"Accept it and queue it indefinitely, so the client just waits",why:"An unlimited queue just moves the wait onto every other user and hides the problem from the client."},
   {t:"429 with a Retry-After time, so the client knows when to try",right:true,why:"429 says the client is sending too many requests, and the time tells it when a permit will be back."},
   {t:"500, because the server is broken and cannot take more work",why:"500 means the server failed. An empty bucket is a deliberate refusal, so the honest answer is 429."}
  ],see:"watch"},
  {q:"Your limit counts requests per IP address, and one office of 300 people shares one address. What is the problem?",options:[
   {t:"Nothing, a limit per IP address is always fair",why:"Many people can share one IP address, so a limit on it treats them as one user."},
   {t:"The limit is too tight, so it should be raised for everyone",why:"Raising the limit would be a guess. The real fault is that the key groups people who aren't one user."},
   {t:"One busy colleague can use up the shared limit for all 300",right:true,why:"A limit per user or per API key gives each person their own allowance and stops one person spending everyone's."}
  ],see:"problem"}
 ],
 deeper:{
  paras:[
   "A token bucket is one of several rate-limiting methods. It allows short bursts up to its capacity, while the refill sets the long-run average. A fixed window counter, which resets every minute, is simpler, but a burst that straddles the reset can get through at up to twice the intended rate.",
   "Limit cost, not only the count. Ten short requests and ten long ones are not the same load on a model. Counting tokens, both the text sent and the text returned, matches how providers set their own limits, which are in requests and in tokens per minute. A large document can use most of a minute's token allowance on its own.",
   "With several servers, each one keeps its own bucket unless they share a counter, often in Redis, so they all agree. Limit by user or API key rather than by IP address alone. When the provider returns a 429, read its Retry-After header if there is one and wait that long, instead of retrying at once. If there isn't one, wait a little longer after each refusal. Retrying at once only adds to the load that caused the refusal."
  ],
  sources:[
   {title:"RFC 6585: 429 Too Many Requests",url:"https://www.rfc-editor.org/rfc/rfc6585.html"},
   {title:"Claude API: rate limits",url:"https://platform.claude.com/docs/en/api/rate-limits"}
  ]
 },
 recap:"A token bucket lets short bursts through and holds the average rate steady. Limit by user and by cost, and when you are refused, wait for the time you are given."
}
