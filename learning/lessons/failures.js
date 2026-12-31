window.LESSON={
 id:"failures",
 title:"When things fail",
 minutes:8,
 lede:"Calls to models and other services fail sometimes. This lesson covers how to give up on a slow call, how to retry safely, and how to avoid making an outage worse.",
 problem:[
  "A user uploads a 40 page PDF and clicks “Summarise”. Your app calls the model, and the reply takes almost a minute. Halfway through, the connection drops. Did the call fail, or did the model finish and the reply get lost?",
  "Retrying feels like the fix, and it often is. Done badly, it makes things worse. If 200 clients all retry once a second, a service that is just coming back gets hit by a wave of traffic and can fall over again.",
  "Three ideas help here: give up on a slow call with a timeout, retry brief faults after a growing and random pause, and make any retry that changes data safe with an idempotency key. An idempotency key is a unique id the client sends with a request, so the server can tell a repeat from a new request."
 ],
 watch:{
  title:"Watch a slow call go wrong, then get fixed",
  caps:[
   "A call to the model hangs. Nothing has failed yet, but every request queued behind it waits too. Without a timeout, one stuck call can hold up everything.",
   "A timeout gives up after a set time. A retry after a short pause often works, because many faults are brief. Retry only the faults that might go away.",
   "If many clients retry at the same moment, they hit the service in waves. Growing pauses with random jitter spread the retries out, so the service sees a steadier load.",
   "The reply was lost, but the payment went through. A retry with the same idempotency key gets the first result back, so the customer is charged once."
  ]
 },
 try:{
  title:"Break it, then protect it",
  intro:"The clients and the service below are simulated with a fixed random seed, so the same settings always give the same picture.",
  notice:[
   "Keep “Retry now” and 8 attempts, then press “Play”. All the clients come back together each second, so the chart shows tall spikes and only 60 of 200 succeed. Choose “Backoff” and 100 succeed. Choose “Backoff with jitter” and all 200 do, because the calls are spread out.",
   "Press “Send payment” with the idempotency key off. The reply is lost and the retry charges the customer again, so there are 2 charges. Tick the key, send again, and there is 1, because the server returns the first result.",
   "Move the attempts slider down to 4. Even with jitter, most clients give up before the service has room for them. The times and the capacity are made up."
  ]
 },
 example:{
  title:"Retry with a growing, random pause",
  intro:"A function that fails twice and then works. The waits are recorded in a list instead of sleeping, so the example runs at once.",
  rows:[
   {code:"import random",note:"The standard library's random number generator. It is seeded below, so the output is the same on every run."},
   {code:"def retry(fn, attempts, base, sleep, rng):\n    for attempt in range(attempts):\n        try:\n            return fn()\n        except ConnectionError:\n            if attempt == attempts - 1:\n                raise\n            sleep(rng.uniform(0, base * 2 ** attempt))",note:"Retries only on ConnectionError, which stands in for a brief fault. Each wait is random, with an upper limit that doubles after every failure."},
   {code:"calls = {'n': 0}\n\ndef flaky():\n    calls['n'] += 1\n    if calls['n'] < 3:\n        raise ConnectionError('timed out')\n    return 'summary ready'",note:"A stand-in for the model call. It fails on the first two tries and works on the third."},
   {code:"waits = []\nresult = retry(flaky, attempts=5, base=1.0, sleep=waits.append, rng=random.Random(7))",note:"Passes waits.append as the sleep function, so each wait is recorded instead of paused."},
   {code:"print(result)",note:"Prints `summary ready`. The third try worked, so there was no need to give up."},
   {code:"print(len(waits), 'waits', [round(w, 2) for w in waits])",note:"Prints `2 waits [0.32, 0.3]`. Two failures meant two waits, and each wait is shorter than the limit for its attempt."}
  ],
  after:"A real version would sleep for each wait and count the attempts. It would also stop after a total time limit, not just a number of attempts."
 },
 fit:{
  text:"Timeouts and retries belong wherever your app calls something that can fail: the model provider, your database, a payment service or a PDF parser. The same care applies to every outside call.",
  use:[
   "Brief faults such as timeouts, 429 Too Many Requests and 503 Service Unavailable",
   "Any call that charges money or changes data, with an idempotency key",
   "Background jobs that wait on a flaky service, with a cap on attempts and total time"
  ],
  avoid:[
   "Retrying a 400 Bad Request. The same bad input fails every time.",
   "Retrying with no pause, so many clients pile onto a service that is trying to recover",
   "Assuming a timeout means the work was not done"
  ],
  next:[
   {title:"Slow work in the background",why:"A job queue lets a slow model call finish after the user has left, and retries can happen there."},
   {title:"Logs and metrics",why:"Counting retries shows you which dependency is failing before users complain."}
  ]
 },
 check:[
  {q:"Your app sends a payment and the call times out after 30 seconds. Can you be sure the payment did not go through?",options:[
   {t:"Yes, a timeout means the call failed, so nothing ran on the server",why:"A timeout only means your client stopped waiting. The service may have finished the work and sent a reply that never arrived."},
   {t:"No, the payment may have gone through and only the reply was lost",right:true,why:"That is why a retry needs a key. The server can check whether the same request was already done and return the first result."},
   {t:"Yes, if the server's logs show no error for that request at all",why:"Logs can be missing or late. A safe design does not depend on guessing from them."}
  ],see:"try"},
  {q:"The model provider returns 400 Bad Request. What should your app do?",options:[
   {t:"Wait and retry with backoff until it works",why:"A 400 means the request itself is wrong. Sending the same request again gives the same answer, so the retries only add delay."},
   {t:"Wait ten minutes and try once more",why:"Waiting does not repair a broken request. The user just sees the same error later."},
   {t:"Fix the request, then send it again",right:true,why:"A 400 says the input is not valid. The request has to change before it can succeed, so a retry alone does nothing."}
  ],see:"watch"}
 ],
 deeper:{
  paras:[
   "The usual pattern is exponential backoff. The longest allowed wait doubles after each failure, up to a set cap. Full jitter picks each actual wait at random between zero and the longest wait allowed at that point. The randomness matters because clients that failed together would otherwise retry together. The try panel lets you compare plain backoff with the jittered version on the same load.",
   "A retry is safe only when doing the work twice does no harm. The client sends an idempotency key with the request, and the server stores that key with the result. When the same key arrives again, the server returns the stored result and does not run the work again. If the key is not stored with the result, a restart can lose the protection.",
   "Limit both the number of attempts and the total time. Otherwise one slow request can hold a worker for minutes. Log every retry, so you can see how often a dependency is failing. A rising retry count is often the first sign of trouble."
  ],
  sources:[
   {title:"Exponential backoff and jitter",url:"https://aws.amazon.com/blogs/architecture/exponential-backoff-and-jitter/"},
   {title:"Designing robust and predictable APIs with idempotency",url:"https://stripe.com/blog/idempotency"}
  ]
 },
 recap:"Give up on slow calls, retry only the brief faults, and wait a random, growing time between tries. Make any retry that changes data safe with an idempotency key."
}
