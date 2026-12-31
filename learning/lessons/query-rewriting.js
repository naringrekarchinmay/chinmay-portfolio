window.LESSON={
 id:"query-rewriting",
 title:"Fixing bad questions",
 minutes:7,
 lede:"Follow-up questions often lean on the chat before them. A search only sees the words it is given, so the question sometimes has to be fixed first.",
 problem:[
  "A customer writes, “My e-bike shows E-204”, and the assistant explains that the battery is too cold. The next message is “how do I fix it”. On its own, that question means nothing to a search. In our test, the right note, the E-204 battery fix, came 8th.",
  "Two fixes help. One rewrites the question as a full question, using the chat so far. The other, called HyDE, writes a pretend answer and searches with that, since an answer reads more like a note than a question does.",
  "Both fixes cost a model call before the search, so they add delay. They can also invent things. For another question in our test, the pretend answer wrongly said the shop does not deliver far away. It still pointed the search at the right note."
 ],
 watch:{
  title:"Watch a vague question get fixed",
  caps:[
   "“how do I fix it” means nothing to a search. The word “it” points at the last topic in the chat, and the search cannot see the chat. In our test the right note came 8th.",
   "The rewrite step reads the chat and turns the question into a full one: “How do I fix an e-bike that displays error code E-204 because the battery is too cold?” This time the right note comes first.",
   "The pretend-answer method writes a short answer and searches with that instead. The pretend answer is never shown to the customer, and it can be wrong. Here it still pointed the search at the right note, which came 2nd.",
   "Once the search has run, the pretend answer is thrown away. Only the notes it found go into the final prompt."
  ]
 },
 try:{
  title:"Compare three ways to ask",
  intro:"Four real cases from our test. For each one you can see the query the search used, the top four notes with their scores, and the place of the right note.",
  notice:[
   "Choose “how do I fix it”. The original question puts the right note 8th, the full rewritten question puts it 1st, and the pretend answer puts it 2nd.",
   "Choose “what now” or the theft question. The rewrite leaves the right note where it was, 4th for “what now” and 3rd for the theft question. Only the pretend answer moves it up, to 1st and to 2nd.",
   "Choose “And if I live farther away?”. All three methods put the delivery note first. The score rises from 0.52 to 0.846 with the rewrite and to 0.865 with the pretend answer. That pretend answer says the shop does not deliver far away, which contradicts the handbook, and it still finds the right note."
  ]
 },
 example:{
  title:"A rewrite in code",
  intro:"A model does the rewriting in practice. This example is a rule-based stand-in that fills in “it” with the last error code in the chat. It runs without a model.",
  rows:[
   {code:"import re\nhistory = 'My e-bike shows E-204. That means the battery is too cold.'\nquestion = 'how do I fix it'",note:"The chat so far, and the follow-up question. On its own, “it” means nothing to a search."},
   {code:"topic = re.findall(r'E-\\d+', history)[-1]",note:"Finds the last error code in the chat, which is E-204."},
   {code:"rewritten = question.replace(' it', f' the e-bike with error {topic}')",note:"Fills in “it” from that topic. In practice a model writes the rewrite, reading the whole chat."},
   {code:"print([question, rewritten])",note:"Prints `['how do I fix it', 'how do I fix the e-bike with error E-204']`. The original stays in the list, so the search can run both and combine the results."}
  ],
  after:"Keep the original question in the search too, and combine the two result lists. A rule like this one breaks easily, so use it only to see the idea."
 },
 fit:{
  text:"Rewriting helps with follow-up questions, where the important words sit in earlier messages. It also helps with pronouns such as “it” and “that”, which a search cannot resolve on its own.",
  use:[
   "Follow-up questions that rely on the chat, such as “what now”",
   "Questions with pronouns, such as “it”, “that” or “they”",
   "Questions with two parts, split into one search each"
  ],
  avoid:[
   "Dropping the original question. Keep it, and combine the results.",
   "Trusting the pretend answer as a fact. It is only used to search.",
   "Rewriting every question. Simple questions often need no change, and each rewrite costs a model call."
  ],
  next:[
   {title:"Measuring retrieval",why:"A rewrite is only worth keeping if it lifts the right note across your own test questions."},
   {title:"Filtering by metadata",why:"A rewritten question still searches the wrong year or team unless the filter is right too."}
  ]
 },
 check:[
  {q:"Why does the rewrite of “how do I fix it” find the right note when the question alone does not?",options:[
   {t:"It makes the question longer, and longer questions always rank higher",why:"Length alone does not help a search. The gain comes from naming the topic the chat was about."},
   {t:"It removes the chat, so the search runs on a single message",why:"The chat is where the topic comes from. The rewrite uses it to fill the gap, and the search never sees the chat."},
   {t:"It adds the topic from the chat, so the query has words the right note uses",right:true,why:"Once “it” becomes the battery and the error code, the query shares terms with the note, and the search has something to match."}
  ],see:"example"},
  {q:"A pretend answer contains a false claim about delivery but still finds the right delivery note. What does that tell you?",options:[
   {t:"The pretend answer only steers the search, so a wrong claim can still help",right:true,why:"Its words steer the search. Nothing from it reaches the customer, so the wrong detail is not repeated."},
   {t:"The pretend answer is reliable on delivery questions, so trust it there",why:"The pretend answer here contradicts the handbook. It worked because of its wording, not because it was right."},
   {t:"You should trust the pretend answer whenever it finds a note at all",why:"Finding a note does not make a claim true. Only the notes themselves go on to the model, and they are what you check."}
  ],see:"try"}
 ],
 deeper:{
  paras:[
   "The rewrite turns the question into one that stands on its own, using the chat for context. HyDE, from the paper below, asks a model to write an answer, embeds that text, and searches with it. The idea is that an answer looks more like a note than a question does. Both methods need a model call before the search, and both can go wrong in a way the search cannot detect.",
   "Keep the original query and combine the two result lists, using the same kind of fusion as the hybrid search. A rewrite can drop a detail the customer wrote, and the original keeps that detail in play. Splitting a question with two parts into two searches is a related fix, and each search returns its own notes.",
   "Measure before you keep a rewrite. Four cases show the idea but not the average. In our test, a wrong pretend answer still found the right note, so one good example can mislead. Use a set of real questions, and count how often the right note reaches the top few."
  ],
  sources:[
   {title:"Precise zero-shot dense retrieval without relevance labels",url:"https://arxiv.org/abs/2212.10496"}
  ]
 },
 recap:"A vague follow-up needs the chat to make sense. Rewrite it, or write a pretend answer to search with. Keep the original question too, and measure which method helps on your own questions."
}
