window.LESSON={
 id:"rag",
 title:"Why RAG exists: the whole pipeline",
 minutes:7,
 lede:"RAG lets a model answer from your own documents. It finds the right notes first, then the model writes from them.",
 problem:[
  "A new member of staff at Northline Bikes asks, “Can I take time off after having a baby?” The shop has a handbook that answers this, but the model has never read it. Asked on its own, it writes a general guide to leave rules, and those rules depend on where you live.",
  "RAG stands for retrieval-augmented generation. It fixes the gap without retraining the model. Before anyone asks a question, you cut the handbook into short notes, turn each note into a list of numbers called an embedding, and store them. When a question comes in, you find the notes that match it and send them to the model in the same prompt as the question.",
  "The handbook is invented: 28 short notes for an invented shop. The replies were recorded from Qwen3.5 9B, exactly as the model gave them."
 ],
 watch:{
  title:"Watch one question go through RAG",
  caps:[
   "The model is asked about the shop's rules. It has never seen the handbook, so it answers in generalities.",
   "Before any question, the handbook is cut into notes, each note is embedded, and the notes are stored. This happens ahead of time, not for each question.",
   "A question arrives. It is embedded the same way, and the notes with the closest numbers are found.",
   "The notes go into the prompt with the question. The model answers from them and points to the note it used."
  ]
 },
 try:{
  title:"Follow one question through",
  intro:"Pick one of the five recorded questions and step through what the app does with it: find the notes, build the prompt, ask. Each step uses the real notes, the real prompt and the real replies.",
  notice:[
   "“time off after having a baby” without notes begins a general guide, cut off at 110 tokens. With the notes it says 16 weeks at full pay and cites note 1.",
   "“Do you sell electric scooters?” The notes don't cover it, and the model says so and cites the delivery note. Without notes it answers “No, I don't sell electric scooters. I'm an AI assistant”. It is talking about itself, not the shop.",
   "“How long do I have to bring a bike back?” The first set of notes also held the note on borrowing demo bikes, and the answer opens with that. A near miss in the notes can pull the answer off course."
  ]
 },
 example:{
  title:"A tiny RAG in Python",
  intro:"Word overlap stands in for embeddings here, so the example runs with no model and no network. The steps match the watch: index the notes, find the best one, build the prompt.",
  rows:[
   {code:"import re\n\nnotes = {\n    'd1': 'Bikes can be returned within 30 days if they have been ridden for less than 50 km. The customer needs the receipt.',\n    'd13': 'Either parent may take 16 weeks at full pay after a birth or adoption, starting any time in the first year.',\n    'd21': 'We deliver bikes within 20 km for free. Farther away costs 35. Someone must be home to sign for it.',\n}",note:"Three notes from the handbook. A real system does this once, ahead of time, and stores the result."},
   {code:"STOP = {'a', 'an', 'and', 'by', 'do', 'for', 'have', 'how', 'i', 'in', 'of', 'off', 'the', 'to'}\n\ndef words(text):\n    return {w for w in re.findall(r'[a-z0-9]+', text.lower()) if w not in STOP}",note:"Lower-cases the text and keeps the words that are not on a short stop list."},
   {code:"def retrieve(question, k=1):\n    q = words(question)\n    ranked = sorted(notes, key=lambda n: len(q & words(notes[n])), reverse=True)\n    return ranked[:k]",note:"Counts the words each note shares with the question and keeps the best k. A real system compares embeddings here instead."},
   {code:"question = 'time off after having a baby'\nchosen = retrieve(question)\nprint(chosen)",note:"Prints `['d13']`, the parental leave note."},
   {code:"prompt = 'Answer from these notes only.\\n\\n'\nfor i, n in enumerate(chosen, 1):\n    prompt += f'[{i}] {notes[n]}\\n'\nprompt += f'\\nQuestion: {question}'\nprint(prompt)",note:"Builds the prompt from the notes and the question, then prints it. It prints `Answer from these notes only.`, a blank line, `[1] Either parent may take 16 weeks at full pay after a birth or adoption, starting any time in the first year.`, a blank line, and `Question: time off after having a baby`."}
  ],
  after:"The right note won only because it shares the words “time” and “after” with the question. Word overlap cannot see that “parent” and “having a baby” are related. That is the part embeddings are for. The model still writes the answer, so check two steps: did the search find the right note, and did the model answer from it?"
 },
 fit:{
  text:"RAG suits questions whose answers sit in documents the model was never trained on, such as a handbook, a manual or a price list. It works best when the answer lives in one or two passages.",
  use:[
   "Private documents, such as a handbook, a contract or a manual",
   "Facts that change often, such as prices, stock or policies",
   "Answers that must point back to where they came from"
  ],
  avoid:[
   "Trusting the model to say when the notes don't cover a question. Check that it does.",
   "Adding retrieval to a document small enough to paste into the prompt whole",
   "Judging the system by its replies alone, without checking whether the right note was found"
  ],
  next:[
   {title:"Getting text out of documents",why:"Notes often come from files. If the text comes out scrambled, no search can fix it."},
   {title:"Measuring retrieval",why:"A small set of real questions shows whether a change helped, instead of a feeling."}
  ]
 },
 check:[
  {q:"The model has never read your handbook. What does RAG change?",options:[
   {t:"Your code finds matching notes and adds them to the prompt",right:true,why:"The model still writes the answer, but it now has the facts in front of it. Nothing is stored inside the model."},
   {t:"The model is retrained on the handbook, so it learns the facts",why:"RAG leaves the model as it is. The notes travel in the prompt each time a question is asked."},
   {t:"The model browses the web for the answer each time it is asked",why:"The notes come from your own store, and the lookup runs in your code before the model writes anything."}
  ],see:"watch"},
  {q:"The search brings back a note about borrowing demo bikes for a question about returns, and the reply starts with that note. What should you check first?",options:[
   {t:"A bigger model, since a stronger model would avoid wrong notes",why:"A bigger model would still be given the wrong note. The search step is where to look first."},
   {t:"More notes in the prompt, so the right one is included",why:"More notes add more text, and the right one may still be missing. The problem is the near miss."},
   {t:"Check what the search returned, and which notes came with it",right:true,why:"A model can only use what it receives. In the recording the right note was there, but the near miss came with it and the reply opened with that."}
  ],see:"try"}
 ],
 deeper:{
  paras:[
   "The shape of a RAG system stays the same: an index built ahead of time, a search at question time, and a prompt that carries the results. Each part can be changed and measured on its own, which is why you should test them one at a time.",
   "The idea came from a 2020 paper that joined a retriever to a text generator and tested it on knowledge-intensive tasks. Many systems keep the model fixed and change only what goes into the prompt.",
   "Two questions decide whether RAG is worth building. Will the answer sit in a few notes? Does the model already know it? If the whole handbook fits in the context window at a sensible cost, pasting it in can be simpler. Retrieval earns its place as the document set grows, or when every answer needs a source."
  ],
  sources:[
   {title:"Retrieval-augmented generation for knowledge-intensive NLP tasks",url:"https://arxiv.org/abs/2005.11401"}
  ]
 },
 recap:"The notes are cut and stored ahead of time. Each question finds the closest notes and sends them along with the question, so the model answers from the handbook and not from memory."
}
