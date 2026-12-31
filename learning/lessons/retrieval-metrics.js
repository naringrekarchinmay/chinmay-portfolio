window.LESSON={
 id:"retrieval-metrics",
 title:"Measuring retrieval",
 minutes:7,
 lede:"To know whether search is good, you need questions with known right answers and a score that counts how often the right notes are found.",
 problem:[
  "Say a new search setting feels better on three questions you tried. Could it be worse on the other thirteen? Trying a few questions by hand cannot answer that. You need a fixed set of questions, and for each one a list of the notes that are right.",
  "Our test set has 16 questions, and we marked the right notes for each one. Keyword search, meaning search, the blend of the two, and the blend followed by reranking all score differently on it. The scores rank the methods, but only on these questions.",
  "Three measures are common. Recall at k asks how many of the right notes made the top k. Reciprocal rank asks how high the first right note sits, and its average over all the questions is called MRR, mean reciprocal rank. nDCG gives credit for every right note, and less credit the lower it sits."
 ],
 watch:{
  title:"Watch one question get scored",
  caps:[
   "For one test question, a person has marked which notes are right. Here two notes are right, and the search returns a list of notes in order.",
   "Recall at k is the share of the right notes that appear in the first k. If one of two right notes is in the top 3, recall at 3 is one half.",
   "Reciprocal rank is 1 divided by the position of the first right note. A right note in second place scores one half, and one in fourth place scores one quarter.",
   "nDCG gives each right note a discount for its position, then compares the total with the best order possible. A score of 1 means the right notes are at the top, in the best order."
  ]
 },
 try:{
  title:"Score the four methods",
  intro:"Pick a method and a value of k. Every score is computed from the recorded data for all 16 questions.",
  notice:[
   "Choose the blend of keyword and meaning with k set to 3, then switch to meaning search alone. The recall and nDCG at 3 change, and so does the list of worst questions.",
   "Look at the chart of recall against k for all four methods. A method that puts the right notes higher reaches a good recall at a smaller k, and that matters most when the model reads only the top few notes.",
   "Read the worst questions list. Its entries are the questions where the right note sits low or is missing, so they show what to fix first. Mind the size of the set: with one right note per question, one question moves recall by about 6 points."
  ]
 },
 example:{
  title:"The three numbers in code",
  intro:"One ranked list with two right notes, scored three ways. The example runs without a model.",
  rows:[
   {code:"import math\nranked = ['d17', 'd12', 'd23', 'd9', 'd19']\nrelevant = {'d12', 'd9'}",note:"A made-up case: a search returned these five notes, best first, and d12 and d9 are the right ones. The math module supplies the logarithm used by nDCG."},
   {code:"def recall_at_k(ranked, relevant, k):\n    return len(set(ranked[:k]) & relevant) / len(relevant)",note:"Recall at k: the share of the right notes found in the top k."},
   {code:"def mrr(ranked, relevant):\n    return next((1 / (i + 1) for i, d in enumerate(ranked) if d in relevant), 0)",note:"Reciprocal rank: 1 divided by the position of the first right note, or 0 if there is none."},
   {code:"def ndcg_at_k(ranked, relevant, k):\n    dcg = sum(1 / math.log2(i + 2) for i, d in enumerate(ranked[:k]) if d in relevant)\n    ideal = sum(1 / math.log2(i + 2) for i in range(min(k, len(relevant))))\n    return dcg / ideal",note:"nDCG at k: each right note earns 1 divided by the log2 of its position plus one. The total is divided by the best total possible for this many right notes."},
   {code:"for name, value in [('recall@3', recall_at_k(ranked, relevant, 3)), ('mrr', mrr(ranked, relevant)), ('ndcg@5', ndcg_at_k(ranked, relevant, 5))]:\n    print(name, round(value, 3))",note:"Prints `recall@3 0.5`, then `mrr 0.5` and `ndcg@5 0.651`, rounded to three places."}
  ],
  after:"Here the first right note is second, so reciprocal rank is 0.5, while recall at 1 would be 0. The three numbers answer different questions, so report them together."
 },
 fit:{
  text:"Measuring retrieval shows whether the notes a model sees are the right ones. Use it to check whether a change to chunking, a model or a blend of methods helped, before you run the full chatbot.",
  use:[
   "Comparing two settings, such as chunk size or keyword weight, on the same questions",
   "Finding which questions fail, so the fix is aimed at a real gap",
   "Checking that a change helps before it reaches users"
  ],
  avoid:[
   "Judging a method by the three questions you tried yourself",
   "Reading one number as the whole story. Recall, reciprocal rank and nDCG measure different things.",
   "Comparing methods on different test sets. Scores only mean something on the same questions."
  ],
  next:[
   {title:"Scoring a RAG answer",why:"Retrieval scores show whether the right notes arrived. Answer scores show whether the model used them well."},
   {title:"Read your failures first",why:"The worst questions in your set are the best place to start."}
  ]
 },
 check:[
  {q:"Method B always has the right note in its top five, but rarely in first place. Method A often puts it first, but sometimes misses it. Which should you choose for a model that reads the top five notes?",options:[
   {t:"Method A, since first place is always the most useful for any model",why:"First place helps when the model reads one note. When five notes are read, being inside the top five is what counts."},
   {t:"Method B, since it keeps the right note inside the five the model reads",right:true,why:"What the model sees decides the answer. A method that keeps the right note inside the top five serves a model that reads five."},
   {t:"It makes no difference, since both methods score the same on average",why:"An average can hide the spread. Two methods can tie on average and still differ in where the right notes sit."}
  ],see:"try"},
  {q:"On a set of 16 questions, one question changes recall by a visible amount. Why is that a warning?",options:[
   {t:"The score is computed wrongly whenever the question set is small",why:"The score is computed correctly. The issue is how much one question can move it."},
   {t:"Recall is never useful below 100 questions, so ignore small sets",why:"There is no fixed minimum. What matters is whether the gap is bigger than the noise a few questions can produce."},
   {t:"One question can move recall about 6 points, so a small gap may be noise",right:true,why:"With one right note per question, one question is worth about 6 points. A gap that size can come from one question's wording, so test on more questions before you decide."}
  ],see:"example"}
 ],
 deeper:{
  paras:[
   "Recall at k is the share of right notes in the top k. It matters most when the model reads the top k, because a note missing from that list cannot be used. Reciprocal rank rewards getting one answer high, which suits questions with one right note. nDCG suits graded relevance, where some notes are more right than others, and it gives less credit as the right notes drift down the list. Our test marks notes only as right or wrong, so the nDCG here is the simpler binary form.",
   "The numbers from our test show why one method should not be assumed best. Over the 16 questions, meaning search alone reached a mean reciprocal rank of 0.927. The blend of keyword and meaning reached 0.813, and keyword search alone reached 0.707. Reranking the blend's top 10 gave 0.938, too close to 0.927 to call a winner. On this small, clean set, meaning search alone beats the plain blend. That does not show blends are weak. It shows that you have to measure on your own data before you choose.",
   "Build the set from real questions, the kind your users actually ask, with the right notes marked by a person. Sixteen questions is far too few for a firm conclusion, and the wording of each question changes its score. Keep the set, and add to it each time you find a failure."
  ],
  sources:[
   {title:"BEIR: a heterogeneous benchmark for zero-shot evaluation of information retrieval models",url:"https://arxiv.org/abs/2104.08663"}
  ]
 },
 recap:"Mark the right notes for real questions, then score the search with recall at k, reciprocal rank and nDCG. Compare methods on the same questions, and remember that a few questions can move the numbers a lot."
}
