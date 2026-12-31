window.LESSON={
 id:"hybrid",
 title:"Keyword plus meaning",
 minutes:8,
 lede:"Meaning search finds “New parents” for a question about time off after a baby. It can also blur a part number. Keyword search does the reverse. Combining them can help, but measure it first.",
 problem:[
  "A staff member types “time off after having a baby”. The handbook note is called “New parents”, and its text never says “time off”. A search that matches meaning finds it anyway. Keyword search happens to find it too, but only through the loose words “time” and “after”.",
  "Now a mechanic types NX-4471, a part number. The right note is the front light. A meaning search ranks a different part almost as high, because embeddings tend to blur codes like these. In our test the right part scored 0.556 and the other scored 0.548.",
  "Keyword search works the other way. It matches exact words, gives rare words more weight, and so puts the note containing NX-4471 first. It cannot tell that two different words mean the same thing. Hybrid search runs both and merges the two lists. This lesson shows how the merge works, and how the keyword weight changes the result on this handbook."
 ],
 watch:{
  title:"Merge meaning and keywords",
  caps:[
   "Meaning search handles “time off after having a baby”. It finds “New parents”, although the note never says “time off”.",
   "For the part number NX-4471, the right note wins by a hair: 0.556 against 0.548 for a different part. Embeddings blur codes like these.",
   "BM25, the keyword score, counts shared words and gives rare words the most weight. Only the right part contains NX-4471, so it is the only match and the lead is no longer narrow.",
   "Fuse the two rankings by position. Each note scores 1 divided by (60 plus its rank) in each list, and the two scores are added."
  ]
 },
 try:{
  title:"Mix the two rankings",
  intro:"Choose meaning, keywords or both, and see the relevant notes marked. Meaning scores exist only for the 16 recorded questions. For your own text, the keyword list is all you get.",
  notice:[
   "Pick “My brakes are screeching” and choose keywords. The keyword list puts the brake light note first and the brake noise note second. Meaning search puts brake noise first.",
   "Slide the keyword weight from 0 to 1. At 0 the list is meaning only, and at 1 it is keywords only. The mean reciprocal rank over all 16 questions is shown for each weight. Reciprocal rank is 1 divided by the position of the first relevant note. It falls from 0.927 to 0.707 as the keyword weight rises, and is 0.813 at equal weights.",
   "Pick “What do I do last thing before going home?” The keyword list matches a gift card note on the word “last” and a delivery note on “home”. At equal weights the right note falls to third. “How many vacation days do we get?” slips in the same way, because its note says “leave” and never “vacation”."
  ]
 },
 example:{
  title:"BM25 on four notes with a part number",
  intro:"A short BM25 scorer over four notes. It keeps the titles in the text and leaves out a stop-word list to keep the code short. It shows why an exact code wins.",
  rows:[
   {code:"import math\nimport re\n\nnotes = {\n    'd25': 'Part NX-4417. Rear light, 40 lumens, clips to the seat post. Fits all city bikes. In stock.',\n    'd26': 'Part NX-4471. Front light, 90 lumens, clips to the handlebar. Fits all city bikes. Order takes three days.',\n    'd27': 'Part NX-4117. Side reflector, pack of two, clips to the spokes. Fits all city bikes. In stock.',\n    'd28': 'Part NX-7441. Brake light, 60 lumens, bolts to the rack. Fits e-bikes only. No longer made.',\n}",note:"Four notes from the handbook, with their titles. Their codes look alike, which is what makes the example useful."},
   {code:"def tokens(text):\n    words = re.findall(r'[a-z0-9]+(?:-[a-z0-9]+)*', text.lower())\n    return [re.sub(r'(?<=[a-z]{3})s$', '', w) for w in words]\n\ndocs = {k: tokens(v) for k, v in notes.items()}\navg_len = sum(len(d) for d in docs.values()) / len(docs)",note:"Splits the text into words and keeps codes like `nx-4471` whole. Removes a final s from longer words, so “bikes” matches “bike”. Then it measures the average note length."},
   {code:"def bm25(query, doc, k1=1.2, b=0.75):\n    score = 0.0\n    for term in set(query):\n        df = sum(term in d for d in docs.values())\n        if df == 0:\n            continue\n        idf = math.log(1 + (len(docs) - df + 0.5) / (df + 0.5))\n        tf = doc.count(term)\n        score += idf * tf * (k1 + 1) / (tf + k1 * (1 - b + b * len(doc) / avg_len))\n    return score",note:"Scores one note. Rare words add more, repeated words add less each time, and long notes are scaled down. Each distinct query word counts once."},
   {code:"query = tokens('NX-4471')\nranking = sorted(notes, key=lambda k: bm25(query, docs[k]), reverse=True)\nfor k in ranking:\n    print(k, round(bm25(query, docs[k]), 2))",note:"Prints `d26 1.18`, then `d25 0.0`, `d27 0.0` and `d28 0.0`. Only the note with the exact code scores."}
  ],
  after:"Change the query to “light” and three notes match. Their order then depends on how often the word appears and how long each note is."
 },
 fit:{
  text:"Hybrid search earns its place when queries mix meaning with exact codes, names or jargon. It costs a second search and a merge step. Measure it against meaning search alone before you keep it.",
  use:[
   "Part numbers, error codes and product names",
   "Jargon that embeddings may blur",
   "Trying several keyword weights on your own questions"
  ],
  avoid:[
   "Assuming more keyword weight always helps. On this handbook, it made results worse.",
   "Adding raw scores from the two lists together, since they are on different scales. Merge by position instead.",
   "Choosing a weight from a handful of questions. Sixteen is already a small set."
  ],
  next:[
   {title:"Reranking",why:"A reranker reads the question with each candidate, which can fix the order after the merge."},
   {title:"Measuring retrieval",why:"It turns a comparison of methods into recall and ranking numbers you can check."}
  ]
 },
 check:[
  {q:"Hybrid search merges two ranked lists by position. Why not add their raw scores?",options:[
   {t:"Keyword search cannot give a raw score at all, only a rank",why:"BM25 gives a score to every note. The issue is that its scores do not share a scale with the meaning scores."},
   {t:"The two scores sit on different scales, so adding them is unfair",right:true,why:"A keyword score and a cosine score measure different things and range differently. Position puts both lists on the same footing."},
   {t:"Positions are always more accurate than scores, so use them",why:"Positions are not more accurate in every case. They are simple, and they do not depend on each score's scale."}
  ],see:"watch"},
  {q:"On this handbook, giving keywords more weight made the mean reciprocal rank fall. What explains it?",options:[
   {t:"Keyword matches are misleading for questions with few shared words",right:true,why:"For “What do I do last thing before going home?” and “How many vacation days do we get?”, the keyword list puts wrong notes first, and the merge carries that error into the result."},
   {t:"Keyword search is always worse than meaning search on any handbook",why:"Keyword search put the part number first with a clear margin, where meaning search won by a small one. The result depends on the questions."},
   {t:"A weight above 0.5 breaks the merge, so it must stay below it",why:"The merge works for any weight from 0 to 1. The ranking changes with the weight, not the code."}
  ],see:"try"}
 ],
 deeper:{
  paras:[
   "BM25 scores a note by the query words it contains. Rare words count more, through the inverse document frequency, so a code that appears in one note outweighs a common word that appears in all of them. Repeated words count, but each extra repeat adds less, and a longer note is scaled down so it cannot win by length alone.",
   "Reciprocal rank fusion gives each note 1 divided by (60 plus its rank) in each list, then adds the two. It needs no score scaling and no training. The 60 softens the gap between the top positions, so a note at rank 1 is not worth far more than one at rank 2.",
   "Hybrid search earns its place where meaning search is weakest, with codes, names and jargon. On everyday questions the gain can be small or negative, as this handbook shows. Measure both on your own questions before you choose a weight."
  ],
  sources:[
   {title:"The probabilistic relevance framework: BM25 and beyond",url:"https://www.staff.city.ac.uk/~sbrp622/papers/foundations_bm25_review.pdf"},
   {title:"Reciprocal rank fusion",url:"https://cormack.uwaterloo.ca/cormacksigir09-rrf.pdf"}
  ]
 },
 recap:"Meaning search finds the right idea, and keyword search finds the exact code. Merge the two lists by position, and set the weight by measuring, not by guessing."
}
