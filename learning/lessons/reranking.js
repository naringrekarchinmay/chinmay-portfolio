window.LESSON={
 id:"reranking",
 title:"Reranking",
 minutes:7,
 lede:"A fast search finds a short list. A slower check can then sort that list more carefully.",
 problem:[
  "A staff member types, “What do I do last thing before going home?” The closing checklist is the right note, but the question and the note share no important words. A keyword search leaves it out. A search by meaning puts it first. Blend the two, as our hybrid search does, and it drops to third.",
  "That is the trouble with a first search. It has to be fast over the whole handbook, so it compares stored vectors and counts shared words. It never reads the question and a note side by side. A reranker does read them together. It is slower, so it only sees a short list, and it scores each question and note pair directly.",
  "Think of a quick sift followed by a careful read. The first search throws out most of the pile. The reranker then reads what is left and puts it in a new order."
 ],
 watch:{
  title:"Watch a shortlist get sorted again",
  caps:[
   "The first search has already run. The notes were embedded ahead of time, before anyone asked a question, so this step is quick. For “What do I do last thing before going home?” its top 10 includes the closing checklist, in third place.",
   "The reranker reads the question and one note together, and gives each pair a score. Higher is better. The scores in this lesson come from the model ms-marco-MiniLM-L6-v2, and they are not probabilities.",
   "The shortlist is sorted again by these scores. The closing checklist moves from third to first, and the other notes move around it.",
   "Reranking costs one model run for every note it reads, so it is used on a shortlist of 10 to 100 notes, never on the whole library. Here the top 10 were reranked."
  ]
 },
 try:{
  title:"Choose how many notes to rerank",
  intro:"Pick a question, how many notes from the first search to rerank, and how many to keep. The scores are the recorded ones, so every result is real.",
  notice:[
   "Choose “What do I do last thing before going home?”, rerank the top 10 and keep 4. The closing checklist moves from third to first, and it survives the cut.",
   "Choose “someone ran off with a bike from the display”. The theft note is 11th in the first search, outside the top 10, so the reranker never scores it. Rerank more and the theft note does get read, but its score of -11.365 is so low that it still misses the top four.",
   "Change the number of candidates and watch the mean reciprocal rank over all 16 questions. It climbs from 0.875 with 3 candidates to 0.938 with 4, and then hardly moves, while each extra note still costs one more model run."
  ]
 },
 example:{
  title:"Two stages in code",
  intro:"The reranker scores are the recorded ones for this question, so the example runs without a model and prints real results. It shows the sorting step.",
  rows:[
   {code:"hybrid = ['d19', 'd21', 'd17', 'd12', 'd23', 'd9', 'd16', 'd15', 'd18', 'd22']\nce = {'d19': -10.704, 'd21': -11.207, 'd17': -8.38, 'd12': -9.392, 'd23': -9.921,\n      'd9': -10.548, 'd16': -10.735, 'd15': -11.334, 'd18': -11.143, 'd22': -11.083}",note:"The first search's top 10 for “What do I do last thing before going home?”, best first, and the reranker's recorded score for each one. Higher is better."},
   {code:"def rerank(ids, scores, keep):\n    return sorted(ids, key=lambda i: scores[i], reverse=True)[:keep]",note:"Sorts the shortlist by the new scores and keeps the top few. The first search's order plays no part."},
   {code:"print('before: ' + ' '.join(hybrid[:4]))",note:"Prints `before: d19 d21 d17 d12`. The closing checklist, d17, is third."},
   {code:"print('after: ' + ' '.join(rerank(hybrid, ce, 4)))",note:"Prints `after: d17 d12 d23 d9`. The closing checklist moves to first."}
  ],
  after:"The sorting is cheap. The slow part is the reranker, which runs once for each note on the shortlist. That is why the shortlist stays small."
 },
 fit:{
  text:"Reranking helps when the first search gets the right note onto the shortlist but not to the top. It adds a model run for every note it reads, so measure the extra wait before you adopt it.",
  use:[
   "Questions where the right note is in the top 10 or 20 but not first",
   "Short shortlists, where reading each note is affordable",
   "Checking the best few results before they reach the prompt"
  ],
  avoid:[
   "Reranking a whole library. The cost grows with every note it reads.",
   "Expecting it to find a note the first search missed. It only sorts what it is given.",
   "Treating the scores as probabilities. They order the notes and nothing more."
  ],
  next:[
   {title:"Measuring retrieval",why:"Reranking only shows its value when you measure before and after on your own questions."},
   {title:"Scoring a RAG answer",why:"A better list of notes still needs checking against the answer the model writes from it."}
  ]
 },
 check:[
  {q:"The reranker moved the closing checklist from third to first. What does it do that the first search doesn't?",options:[
   {t:"It reads the question and each note together before scoring them",right:true,why:"The first search compares stored vectors and counts shared words, so it never reads the two texts together. The reranker does, so it isn't misled by a gift card note that shares the word “last”."},
   {t:"It searches a longer list of notes than the first search does",why:"The reranker reads a shorter list. What it reads is different, not how many notes it reads."},
   {t:"It was trained on this handbook, so it knows the answers already",why:"It is a ready-made model that had never seen this handbook. The gain comes from reading each question and note as one pair."}
  ],see:"watch"},
  {q:"The right note sits 11th in the first search, and the reranker only reads the top 10. What is the practical fix, so the reranker gets to read it?",options:[
   {t:"Score it again with a bigger reranker model, keeping the same shortlist",why:"A bigger model still sees only the notes it is handed. The note is not on the shortlist, so it is never scored."},
   {t:"Turn off the first search and rerank the whole library",why:"That can work in principle, but it means one model run per note in the library. That cost is the reason the shortlist exists."},
   {t:"Widen the shortlist so the reranker reads the note",right:true,why:"A reranker can only reorder what it receives. If the note is missing from the shortlist, rescoring cannot bring it back, so the list must be wide enough to include it. That gives the note a chance, not a promise: our theft note still scored badly."}
  ],see:"try"}
 ],
 deeper:{
  paras:[
   "A bi-encoder turns a question and a note into vectors separately, then compares the vectors. That is why the notes can be embedded ahead of time. A cross-encoder reads the question and the note as one input and returns one score for the pair. It can weigh the words of one text against the words of the other, but nothing can be stored in advance, so every pair is scored when the question arrives.",
   "Our test shows the gain and its limits. The hybrid search reached a mean reciprocal rank of 0.813 over the 16 questions. Reranking its top 10 raised that to 0.938. Meaning search alone had already reached 0.927, so most of that gain is repair of what the keyword half did. It still failed on the theft question: the note sat outside the top 10, and the reranker scored it low even when given it. Sixteen questions is a small set, so treat the gain as a sign to measure again on your own questions.",
   "Reranking adds a model run for each candidate, so it adds delay and cost. Check both against what your users will accept. The reranker's scores only order notes. In this data they run from about -11.5 to about 8.4, and their scale depends on the model, so a fixed cut-off such as “keep anything above 0.5” cannot be trusted without testing it."
  ],
  sources:[
   {title:"Passage re-ranking with BERT",url:"https://arxiv.org/abs/1901.04085"}
  ]
 },
 recap:"A reranker reads the question and each candidate note together, then sorts a short list again. It can only reorder what the first search found, so measure both stages on your own questions."
}
