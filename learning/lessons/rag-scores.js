window.LESSON={
 id:"rag-scores",
 title:"Scoring a RAG answer",
 minutes:8,
 lede:"A RAG answer can fail in two places: the search, or the model's reply. A score for each part shows which one to fix.",
 problem:[
  "The handbook assistant finds the notes that look relevant, and then the model writes an answer from them. Say the answer is wrong. Did the search miss the right note, or did the model ignore it?",
  "One score for the whole answer can't tell those apart. A common approach splits the check into four scores. Context recall asks whether the needed notes were found. Context precision asks how much of what was found was useful. Faithfulness asks whether each claim is backed by the notes. Answer relevance asks whether the reply addresses the question.",
  "This lesson uses a small worked case, with pieces labelled by hand, to show how the four scores move. Then it shows three recorded checks, where a model judged claims in answers we wrote."
 ],
 watch:{
  title:"Watch a RAG answer go wrong",
  caps:[
   "A RAG answer can go wrong in two places. The search can miss the right note, or the model can write something the notes don't support.",
   "Context recall asks whether the needed notes were found at all. Context precision asks how much of what was found was useful. Missing a note lowers recall. Piling on unrelated notes lowers precision.",
   "Faithfulness asks whether each claim in the answer is backed by the notes it was given. A faithful answer can still be wrong, if it copies a note that is out of date.",
   "Answer relevance asks whether the reply addresses the question that was asked. An accurate answer to a different question scores low here."
  ]
 },
 try:{
  title:"Break a worked case",
  intro:"A small case with pieces labelled by hand. The labels are invented examples, and the scores are counted from those labels.",
  notice:[
   "Use the toggles to change the case: remove the right note, add two unrelated notes, add an unsupported claim (“We refund the money within a week.”), or answer a different question. Adding notes, adding a claim or changing the question each lowers one score. Removing the right note lowers three.",
   "Read the sentence under the scores. It says which part to fix first: the search, or the model's reply.",
   "Under the worked case, three recorded checks show each claim with the model's yes or no. We wrote those answers ourselves. All seven verdicts were right here. That is a tiny test, so don't read it as proof that the checker works."
  ]
 },
 example:{
  title:"Four scores from labels",
  intro:"An invented case. A person has marked which notes the answer needs and which claims the notes support. The code counts four scores from those marks.",
  rows:[
   {code:"needed = {'returns-30-days', 'receipt'}",note:"The notes a person marked as needed to answer the question. Invented example."},
   {code:"found = {'returns-30-days', 'bike-loan'}",note:"The notes the search returned. It found one needed note and one that isn't needed."},
   {code:"claims = [('30 days to return', True), ('ridden less than 50 km', True), ('refund within a week', False)]",note:"Each claim in the answer, and whether a note supports it. The last claim has no support in the notes."},
   {code:"pieces = [True, True, False]",note:"Whether each sentence of the answer addresses the question. The last sentence doesn't."},
   {code:"recall = len(needed & found) / len(needed)\nprecision = len(found & needed) / len(found)\nfaithful = sum(ok for _, ok in claims) / len(claims)\nrelevant = sum(pieces) / len(pieces)",note:"Recall is the share of needed notes found. Precision is the share of found notes that were needed. Faithfulness is the share of claims supported. Answer relevance is the share of sentences that address the question."},
   {code:"for name, score in [('context recall', recall), ('context precision', precision), ('faithfulness', faithful), ('answer relevance', relevant)]:\n    print(f'{name} {score:.2f}')",note:"Prints `context recall 0.50`, `context precision 0.50`, `faithfulness 0.67` and `answer relevance 0.67`, one per line."}
  ],
  after:"Low recall points to the search. Low faithfulness points to the prompt or the model. Here recall is half, so the first place to look is the search."
 },
 fit:{
  text:"Use these scores when a RAG answer is wrong and you need to know which part to fix. They need labels or a judge, so start with a small set that you label by hand.",
  use:[
   "Finding out whether the search or the model is the weak part",
   "Comparing two versions of the search or the prompt",
   "Checking that each claim in an answer has a source"
  ],
  avoid:[
   "Reading one number as proof that the whole system works",
   "Calling an answer correct because it is faithful",
   "Using a library's scores without checking a sample by hand"
  ],
  next:[
   {title:"Measuring retrieval",why:"Low recall points at the search, and that lesson covers how to measure it."},
   {title:"Answers you can check",why:"Faithfulness is easier to check when each claim points to its source."}
  ]
 },
 check:[
  {q:"An answer repeats a note word for word, but a newer note replaced that one last year. What does faithfulness say?",options:[
   {t:"Low, because the answer is out of date",why:"The answer is out of date, but faithfulness only measures the match to the notes it was given. Dates need their own check."},
   {t:"High, because each claim is backed by the note",right:true,why:"Faithfulness asks whether the notes support each claim. It doesn't check whether a note is still current, so that needs a separate check."},
   {t:"Low, because the search should not have found that note",why:"Which notes were found affects recall and precision. Faithfulness only checks the answer against the note it was given."}
  ],see:"watch"},
  {q:"In the code example, context recall is 0.50. Which part does the score point to first?",options:[
   {t:"The prompt, so the model makes better use of the notes",why:"The model can't use a note it never received. A prompt change won't bring back a note the search missed."},
   {t:"The judge, so it marks more of the claims as supported",why:"Recall doesn't depend on verdicts about claims. It counts which needed notes were found at all."},
   {t:"The search, so the needed notes are found more often",right:true,why:"Recall asks whether the needed notes were found at all. A model can't use a note it never received."}
  ],see:"example"}
 ],
 deeper:{
  paras:[
   "Faithful is not the same as true. An answer can repeat an outdated note word for word and still score well on faithfulness. Check the date of each note, and check the answer against the question, not only against the text.",
   "As a rule of thumb, low context recall means the search needs work, and low faithfulness means the prompt or the model needs work. Low answer relevance means the reply has drifted from the question.",
   "Libraries that compute these scores usually use a model as the judge, so their numbers inherit that model's mistakes. They may also define a score differently from our simple counts. The Ragas paper, for example, scores answer relevance by having a model guess the question from the answer, then measuring how close the guess is to the real question. Check a sample by hand before you rely on them."
  ],
  sources:[
   {title:"RAGAS: automated evaluation of retrieval augmented generation",url:"https://arxiv.org/abs/2309.15217"}
  ]
 },
 recap:"Four scores show which part of a bad answer to fix: the search or the reply. Each score needs labels or a judge, so check a sample by hand."
}
