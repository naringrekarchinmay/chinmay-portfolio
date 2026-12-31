window.LESSON={
 id:"chunking",
 title:"Chunking",
 minutes:8,
 lede:"A search finds pieces of text, not whole documents. How you cut the pieces decides what the search can find.",
 problem:[
  "A customer asks, “Is water damage to the battery covered?” The answer is one sentence in the workshop handbook's e-bike section. Store that whole 14-sentence page as one piece, and the piece is about warranties, cold weather and motor care all at once. Its match with the question is weaker: in our test the whole page scored 0.697, and the best single sentence scored 0.737.",
  "Cut the page into single sentences and each piece becomes sharp. But the sentence “It does not cover damage from water or from falls.” has lost its subject. What is “it”? A piece of three sentences can keep the warranty and the exclusion together, if the cuts fall in the right place.",
  "There is no best size for every document. This lesson uses one page of 14 sentences and one question to show the trade-off, then two ways to repair the small-piece problem."
 ],
 watch:{
  title:"Cut the page into pieces",
  caps:[
   "A long page as one chunk. Its meaning is spread over too many topics, so a question about one of them matches less well.",
   "Single sentences. Each one is sharp, but a word such as “it” has lost what it refers to, so the piece may not answer on its own.",
   "A few sentences together. The warranty and the exclusion now sit in one piece, so both survive the cut.",
   "Two repairs. Search the small pieces but hand the model their parent section, or add a line of context to each piece before it is embedded."
  ]
 },
 try:{
  title:"Cut the page and compare the scores",
  intro:"The scores are real cosine scores for the question above. Choose a chunk size, then try the two repairs.",
  notice:[
   "Set the chunk size to 1, 3, 7 or 14 sentences. The best chunk scores 0.737 at size 1 and 0.747 at size 3. At size 7 the best chunk scores 0.689, and the whole page scores 0.697 at size 14. The size 3 winner starts at the water sentence, so it still lacks the warranty length: a good score doesn't mean a complete piece.",
   "Turn on overlap to see the repeated sentence in both neighbouring chunks. The lesson draws the overlap but has no scores for it, so the picture shows the layout only.",
   "Turn on “search small, send the parent” to see what the model would receive. Turn on the context line and the one-sentence chunk rises from 0.737 to 0.803. At the bottom are two recorded replies about the warranty's length and water damage. Given only the water sentence, the model says the note does not give the length. Given sentences 2 to 4, which we picked by hand, it answers both parts."
  ]
 },
 example:{
  title:"Cutting sentences into chunks",
  intro:"A chunking function with overlap. It works on any list of sentences, so you can test it on the page above.",
  rows:[
   {code:"def chunk(sentences, size, overlap=0):\n    if not 0 <= overlap < size:\n        raise ValueError('overlap must be smaller than size')\n    step = size - overlap\n    ranges = []\n    for start in range(0, len(sentences), step):\n        end = min(start + size, len(sentences))\n        ranges.append((start, end))\n        if end == len(sentences):\n            break\n    return ranges",note:"Returns the index range of each chunk. Each chunk starts `step` sentences after the last one, so neighbouring chunks share `overlap` sentences."},
   {code:"sentences = [f'sentence {i}' for i in range(7)]",note:"Seven made-up sentences, so the ranges are easy to read."},
   {code:"print(chunk(sentences, 3, overlap=1))",note:"Prints `[(0, 3), (2, 5), (4, 7)]`: three chunks of three sentences, each sharing one sentence with the next."},
   {code:"for start, end in chunk(sentences, 3, overlap=1):\n    print(' | '.join(sentences[start:end]))",note:"Prints the sentences in each chunk: `sentence 0 | sentence 1 | sentence 2`, `sentence 2 | sentence 3 | sentence 4` and `sentence 4 | sentence 5 | sentence 6`. The repeated sentences are the overlap."}
  ],
  after:"Overlap makes it less likely that a fact is split between two chunks. It also makes more chunks, which costs storage and search time."
 },
 fit:{
  text:"Chunking decides what the search can ever return. Cut at the document's own structure first, such as headings and paragraphs, then choose a size, and test the sizes on your own questions.",
  use:[
   "Splitting at headings and paragraphs before counting sentences",
   "Keeping the title and page number with every chunk",
   "Sending the parent section when a small piece matches well"
  ],
  avoid:[
   "Cutting at a fixed number of characters, which can land in the middle of a sentence",
   "Picking a size once and never checking it against real questions",
   "Adding overlap everywhere by default, since it costs storage"
  ],
  next:[
   {title:"Vector databases",why:"Each chunk is stored as a vector, and the database finds the nearest ones to a question."},
   {title:"Measuring retrieval",why:"Compare chunk sizes by whether the right chunk comes back, not by how the results look."}
  ]
 },
 check:[
  {q:"The sentence “It does not cover damage from water or from falls.” matches a question about water well, but on its own it cannot give the warranty length. Why?",options:[
   {t:"The sentence is too short to be embedded well by the model here",why:"Any text can be embedded. The problem is that the piece lost its subject, not that it is short."},
   {t:"A piece that matches can still lack the fact the answer needs",right:true,why:"The piece covers the exclusion but not the warranty length. Sentences 2 to 4 together held both, which is why that piece answered both parts."},
   {t:"Single sentences should never be stored as chunks in the index",why:"The one-sentence chunk scored 0.737, close to the best score. Small pieces work when they still carry their subject."}
  ],see:"try"},
  {q:"A context line is added to each chunk before it is embedded. What did the lesson measure?",options:[
   {t:"The model now reads the whole page at once for each question",why:"The context line is added before the chunk is stored. The model still only receives the chunks it is sent."},
   {t:"The stored text gets shorter, so storage costs fall for each chunk",why:"The line makes each chunk longer, not shorter. The gain is in matching the question, not in storage."},
   {t:"The one-sentence chunk rose from 0.737 to 0.803 on the same question",right:true,why:"The line tells the search what the sentence is about. The rise was measured on this one question, so treat it as one data point."}
  ],see:"watch"}
 ],
 deeper:{
  paras:[
   "A chunk has three jobs. It must be specific enough to match the question, complete enough to answer it, and small enough to fit in the prompt. Those pull against each other. Small pieces match sharply but lose their context. Large pieces keep the context but blur the meaning, which the page-wide score shows.",
   "Overlap copies a few sentences from each neighbour, so a fact near a boundary is more likely to appear whole in one chunk. The price is more chunks to store and search. The lesson draws the overlap but does not record scores for it, so judge it with your own questions.",
   "The two repairs work differently. Searching small pieces and sending the parent section keeps the match sharp and gives the model the full context. A context line changes the piece itself, so the match improves. The source below describes the second approach in more detail."
  ],
  sources:[
   {title:"Introducing contextual retrieval",url:"https://www.anthropic.com/news/contextual-retrieval"}
  ]
 },
 recap:"Cut at the document's own structure, choose a size by testing it on real questions, and keep each piece's title and page. A small piece needs its subject, so send the parent or add a line of context."
}
