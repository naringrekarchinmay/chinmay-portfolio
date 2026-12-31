window.LESSON={
 id:"redis",
 title:"Caching with Redis",
 minutes:8,
 lede:"A cache keeps an answer so the next person doesn't wait for the slow work again. The hard part is knowing when the kept answer has gone out of date.",
 problem:[
  "Your PDF app is popular for a few documents. Many people ask for a summary of the same report, and every request calls the model again. Each call is slow and costs money, and many of those requests ask for an answer you have already produced.",
  "A cache fixes that by keeping the answer after the first call. The catch is that the document may change, or the prompt may change, and the cache can keep serving the old answer until someone notices."
 ],
 watch:{
  title:"Watch a cache miss, a hit and a stale answer",
  caps:[
   "The app asks the cache first. If the answer isn't there, that is a miss. The app does the slow work, here a model call, then stores the answer with a time limit.",
   "The next request for the same document is a hit. The answer comes straight from memory, so the person doesn't wait for the model.",
   "The document is edited, but the cache still holds the old summary. Until the time limit runs out, every hit returns a stale answer.",
   "Delete the key when the document changes, so the next request is a miss and gets the new answer. The time limit still catches any change you miss."
  ]
 },
 try:{
  title:"Tune the cache and watch the results",
  intro:"This is a simulation with made-up timings: 2 ms for a hit and 900 ms for a miss. The requests are seeded, so the same settings always give the same numbers. A few documents are asked for far more often than the rest, and some are edited now and then.",
  notice:[
   "Set the time limit to 0 minutes. Nothing is kept, so every request is a miss and the average wait is 900 ms. Raise the limit to 10 minutes and the hit rate climbs, and the average wait falls with it.",
   "Set the cache size to 5 keys, then to 20. Keys are removed least recently used first when the cache is full. Compare the hit rate between the two sizes.",
   "Untick “Delete on change” and count the stale answers served during the hour. Tick it again and the count drops to 0. The time limit is still in place both times."
  ]
 },
 example:{
  title:"A cache with a time limit",
  intro:"This is a small in-memory cache with a time limit, standing in for Redis, so the logic runs without a server. The clock is a number you set, so the output is the same every run. Time is in seconds.",
  rows:[
   {code:"class Cache:\n    def __init__(self, clock):\n        self.clock = clock\n        self.items = {}\n\n    def get(self, key):\n        item = self.items.get(key)\n        if item is None:\n            return None\n        value, expires_at = item\n        if self.clock() >= expires_at:\n            del self.items[key]\n            return None\n        return value\n\n    def set(self, key, value, ttl):\n        self.items[key] = (value, self.clock() + ttl)",note:"Each key holds a value and the time it expires. A read after that time is treated as a miss and the key is removed."},
   {code:"now = [0]\ncache = Cache(clock=lambda: now[0])\n\ndef answer(doc_id):\n    key = f'summary:{doc_id}:v1'\n    hit = cache.get(key)\n    if hit is not None:\n        return 'hit', hit\n    result = f'summary of doc {doc_id}'  # stands in for a slow model call\n    cache.set(key, result, ttl=60)\n    return 'miss', result",note:"The key names the document and the version. The stand-in for the model call is a string, so the output is predictable."},
   {code:"print(answer(7)[0])",note:"Prints `miss`, because nothing is stored yet. The answer is now kept for 60 seconds."},
   {code:"print(answer(7)[0])",note:"Prints `hit`, because the answer is still in the cache and no model call was made."},
   {code:"now[0] = 61\nprint(answer(7)[0])",note:"Prints `miss` after the clock passes 60 seconds. The old answer has expired, so the model is called again."}
  ],
  after:"The key is what decides whether an answer is shared. Two requests with different keys never see each other's answers."
 },
 fit:{
  text:"A cache helps when the same expensive answer is asked for many times. It trades some freshness for speed, so it suits answers that can be a little out of date for a while.",
  use:[
   "Summaries of documents that many people open",
   "Results of slow lookups that change rarely",
   "Data that can be rebuilt from its source at any time"
  ],
  avoid:[
   "Caching a private answer under a key that doesn't include the user",
   "Keeping the only copy of something important in the cache",
   "Caching something that must be right at every moment, such as a balance"
  ],
  next:[
   {title:"Rate limits, yours and theirs",why:"Caching cuts the calls you make to the model, and rate limits cap the calls that get through anyway."},
   {title:"Slow work in the background",why:"When a miss takes too long for one request, the work can move to a queue."}
  ]
 },
 check:[
  {q:"A document is edited, but the cache still holds the old summary for 30 more minutes. What is that answer called?",options:[
   {t:"A miss",why:"A miss means the key wasn't in the cache. Here the old value is still there and is being served."},
   {t:"A stale answer",right:true,why:"The answer was correct once, but the source has changed since, so the cache is serving an out of date copy."},
   {t:"A correct hit",why:"A hit is only correct while the source is unchanged. Here it changed, so the hit serves an old answer."}
  ],see:"watch"},
  {q:"Why should the cache key include the document version and the prompt version?",options:[
   {t:"So a new document or prompt version never finds an old answer",right:true,why:"A new version gets a new key, so it misses and calls the model. The old answer is no longer reached."},
   {t:"So Redis can sort the keys faster than the model answers",why:"Sorting speed isn't the point. The key has to say exactly which inputs the answer was made from."},
   {t:"So the cache can skip the time limit on each stored answer",why:"You still want a time limit, to catch changes you miss. The version is about which answer is valid, not how long it lasts."}
  ],see:"example"}
 ],
 deeper:{
  paras:[
   "Redis is a separate program that keeps data in memory and answers quickly. Because it runs apart from your app, every copy of the app can share one cache. A key can have a time limit, set with the EXPIRE command in seconds. You can also set a memory limit and a policy for what to do when it is reached. One policy removes the least recently used keys. Another, noeviction, keeps every key and refuses new data.",
   "Key design is most of the work. A key must include everything that changes the answer: the document's version, the prompt's version, the model name, and the user's id if the answer is private. Leave one out and a person may get someone else's answer, or an old answer after the model changes. Watch for a stampede too. When a popular key expires, many requests miss at once and all of them call the model. A lock, so that only one request refreshes the key, stops that.",
   "A cache can be emptied at any time, by a restart, an eviction or a deploy. Never keep the only copy of something important there. Store the real answer in your database, and treat the cache as a copy you can rebuild."
  ],
  sources:[
   {title:"Redis: key eviction",url:"https://redis.io/docs/latest/develop/reference/eviction/"},
   {title:"Redis: EXPIRE",url:"https://redis.io/docs/latest/commands/expire/"}
  ]
 },
 recap:"Cache an answer under a key that holds everything that changes it, give it a time limit, and delete it when its source changes. Keep the real copy somewhere durable."
}
