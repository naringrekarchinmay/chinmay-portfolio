window.LESSON={
 id:"semantic-cache",
 title:"Semantic caching",
 minutes:7,
 lede:"Some questions are asked in many ways but have the same answer. A semantic cache reuses answers by meaning, and a close match is not always the same question.",
 problem:[
  "Customers ask the same thing in many different ways. “How long do I have to return a bike?” and “What's the time limit for returning a bike?” need the same answer, but the words are different. A normal cache stores each answer under the exact text of its question, so it misses as soon as the wording changes.",
  "A **semantic cache** compares meaning instead. An **embedding** turns each question into a list of numbers, so that questions with similar meanings get similar numbers. The cache reuses a stored answer when a new question's numbers are close enough to a stored one. That sounds simple. The trouble is that close is not the same as the same question.",
  "This lesson uses 12 pairs of questions we wrote. Each pair has a similarity score from a real embedding model, nomic-embed-text, and our judgement of whether one answer serves both questions. The pairs show exactly where the score goes wrong."
 ],
 watch:{
  title:"Watch a cache match by meaning",
  caps:[
   "An exact cache misses “What's the time limit for returning a bike?” after “How long do I have to return a bike?”. The words differ, so the cache calls the model again.",
   "Comparing meaning instead gives a score of 0.944 for this pair. That is close enough to reuse the stored answer, and it saves a model call.",
   "The danger is “Can I ride in the rain?” and “Can I not ride in the rain?”. They score 0.952, the highest of all 12 pairs, but they need opposite answers. A high score alone cannot be trusted.",
   "So the cache needs a strict limit, an extra check, and a rule to reuse answers only where a wrong reuse would be harmless."
  ]
 },
 try:{
  title:"Find the threshold that separates the pairs",
  intro:"The panel sorts the 12 pairs by their real scores. Each one is marked as a right reuse, a wrong reuse, a missed reuse or a right miss, and the totals update as you move the threshold.",
  notice:[
   "Move the threshold from 0.70 up to 1.00. Watch the wrong reuse total. No threshold separates the pairs: the wrong pair at 0.952 sits above every right pair, so any threshold low enough to reuse the right answers also reuses that one.",
   "Turn on the check “numbers, days, codes and not must match”. It is a plain rule in code, not a model. It removes the rain pair, which has “not” in it, the Saturday and Sunday pair, and the E-204 and E-240 pair. It removes no right reuse, but the winter and summer tyres, the full and basic service, and the bike and helmet pairs stay wrong, so the check does not catch every error."
  ]
 },
 example:{
  title:"A cache that matches by meaning",
  intro:"Real embeddings have far more numbers than three, but the matching works the same way. These three-number vectors are invented so the example stays short.",
  rows:[
   {code:"import math\n\ndef cosine(a, b):\n    dot = sum(x * y for x, y in zip(a, b))\n    return dot / (math.sqrt(sum(x * x for x in a)) * math.sqrt(sum(y * y for y in b)))",note:"Cosine similarity. A score near 1 means the two vectors point the same way, and a lower score means they are less alike."},
   {code:"cache = {'return a bike': ([0.9, 0.1, 0.2], 'Stored answer about returns')}\nTHRESHOLD = 0.95",note:"One stored question, as its vector and its answer. The threshold is the score a match must reach."},
   {code:"def lookup(vector):\n    for stored_vector, answer in cache.values():\n        if cosine(vector, stored_vector) >= THRESHOLD:\n            return answer\n    return None",note:"Returns the stored answer when a close enough question is found. Returns None when nothing is close enough."},
   {code:"print('hit:', lookup([0.88, 0.12, 0.21]))",note:"Prints `hit: Stored answer about returns`. The new question is close to the stored one, so the answer is reused."},
   {code:"print('miss:', lookup([0.1, 0.9, 0.3]))",note:"Prints `miss: None`. This question points somewhere else, so the model must be called."}
  ],
  after:"The threshold is the only setting, and the lesson above shows why one number can't always do the job. Real systems add checks on top of the score."
 },
 fit:{
  text:"Use a semantic cache where a wrong reuse is harmless, such as general product information. Measure how often it reuses a wrong answer before you trust it.",
  use:[
   "General questions with a stable answer, such as how a product works",
   "Checking a sample of reused answers by hand, to find wrong reuses early",
   "A plain check on numbers, days, codes and “not”, which catches some wrong reuses"
  ],
  avoid:[
   "Using it for personal or live answers, such as the status of one order",
   "Keying the cache by question alone. Include the customer, the language, the prompt and the version of the document too.",
   "Judging it by hit rate alone. A high hit rate can hide many wrong reuses."
  ],
  next:[
   {title:"Caching with Redis",why:"An exact cache is the simpler version, and often the right first step."},
   {title:"Reusing work: KV and prompt caching",why:"Prompt caching is a different idea. It saves work without changing any answer."}
  ]
 },
 check:[
  {q:"The rain pair scores 0.952. Why can't a higher threshold fix this?",options:[
   {t:"The threshold only changes how fast the cache answers, not which answers it reuses",why:"A threshold decides which scores count as a match, so it decides which answers get reused."},
   {t:"Any threshold that blocks the rain pair also blocks every right reuse",right:true,why:"The highest right pair scores 0.944, so the pair that must be blocked scores above every pair that must be reused."},
   {t:"The score changes each time the same two questions are compared",why:"The same model gives the same two questions the same score. The trouble is the score itself, not that it moves."}
  ],see:"try"},
  {q:"Why measure the share of wrong reuses, not only the hit rate?",options:[
   {t:"A hit rate counts wrong reuses as hits",right:true,why:"Each reuse is a hit, whether it is right or not. Only the share of wrong reuses shows the harm."},
   {t:"The hit rate is always too low to trust",why:"The hit rate can be high. The wrong reuses are what tell you whether the cache is safe to use."},
   {t:"Wrong reuses only matter in the first month",why:"Wrong answers matter whenever a customer gets one, so the check has to keep running."}
  ],see:"problem"}
 ],
 deeper:{
  paras:[
   "A semantic cache is a nearest-neighbour search. Each stored question is a vector, and a new question is compared with the stored vectors using cosine similarity, which measures the angle between them. A score of 1 means the same direction. The cache reuses the nearest stored answer only if its score reaches the threshold.",
   "The threshold trades one error for the other. A low threshold reuses more answers, and more of them are wrong. A high threshold reuses fewer, and misses some reuses that were safe. Both errors come from the same score, so measure both on a set of pairs labelled by people before you pick a number. For the 12 pairs here, no single number works.",
   "A cache should also be keyed by everything that changes the answer: the customer, the language, the prompt and the version of the document it draws on. Otherwise an answer written for one case can be served to another. Prompt caching is a different technique. It reuses the model's earlier work on a shared start of a prompt and changes no answers, while a semantic cache returns a stored answer that may be wrong."
  ],
  sources:[
   {title:"GPTCache",url:"https://github.com/zilliztech/GPTCache"}
  ]
 },
 recap:"A semantic cache saves model calls by matching meaning, but a close score can hide a different question. Measure the wrong reuses, limit where the cache may answer, and check its answers by hand."
}
