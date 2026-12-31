window.LESSON={
 id:"vector-db",
 title:"Vector databases",
 minutes:7,
 lede:"A vector database stores a list of numbers for each note and returns the nearest ones to a question. The idea is simple. The details decide how well it works.",
 problem:[
  "Each of the 28 handbook notes has been turned into a list of 768 numbers, an embedding. The question is turned into one too. Finding the right notes means finding the stored lists that are closest to the question's list.",
  "A vector database holds those lists, finds the closest ones quickly, and returns the text and details stored with each one. You can use a database built for this job, or add the feature to one you already run. pgvector adds it to Postgres, so the vectors sit beside your other data and under its permissions.",
  "This lesson measures closeness with cosine similarity, which compares the direction of two lists. It uses 16 recorded questions to show where a single cut-off score fails."
 ],
 watch:{
  title:"Find the nearest notes on a map",
  caps:[
   "Every note is a point, placed so that notes on similar subjects sit close together. The map is flattened from 768 numbers to two, so distances only roughly show meaning.",
   "The question becomes a point too, and lands among the notes on its subject.",
   "The database picks the k nearest points, meaning the k with the highest cosine scores. The map is a picture of them, not the measure itself.",
   "The database returns the text stored with each vector, plus any details kept beside it. Your code sends those notes to the model."
  ]
 },
 try:{
  title:"Pick k and a cut-off",
  intro:"Choose one of the 16 questions. The scores are real cosine scores between the question and each note, and the relevant notes are marked.",
  notice:[
   "Choose “How long do I have to bring a bike back?” with k set to 1. The top note is the 2023 policy, which scores 0.863 against 0.857 for the current one. The search did what it was asked: the old note is the closer match.",
   "Raise the minimum score from 0.4 to 0.9. Notes below the line are dropped. Unrelated notes mostly score around 0.5 here, and a few reach 0.7 or more, while some relevant notes score near 0.56. No single cut-off suits every question.",
   "Set k from 1 to 8 with any question. The list shows that many notes, ranked, with their scores and which ones are relevant."
  ]
 },
 example:{
  title:"Exact search in plain Python",
  intro:"Exact search compares the question with every stored vector. The vectors here have three numbers each and are made up, to keep the example short.",
  rows:[
   {code:"import math\n\nnotes = {\n    'd1': [0.9, 0.1, 0.0],\n    'd2': [0.8, 0.3, 0.1],\n    'd13': [0.0, 0.2, 0.9],\n    'd24': [0.1, 0.9, 0.2],\n}",note:"Four made-up three-number vectors. The embeddings in this chapter have 768 numbers each, from the model nomic-embed-text."},
   {code:"def cosine(a, b):\n    dot = sum(x * y for x, y in zip(a, b))\n    return dot / (math.hypot(*a) * math.hypot(*b))",note:"Cosine similarity: how closely two vectors point the same way. It is 1 for the same direction and lower for unrelated ones."},
   {code:"query = [0.85, 0.2, 0.05]\nscores = {note: cosine(query, vec) for note, vec in notes.items()}\ntop = sorted(scores, key=scores.get, reverse=True)[:2]",note:"Scores the question against every note, then keeps the two best."},
   {code:"for note in top:\n    print(note, round(scores[note], 3))",note:"Prints `d1 0.991` and `d2 0.99`. The vectors are invented, so only the method is real."}
  ],
  after:"Exact search always finds the true nearest notes, and it is fine for a small collection. A large collection makes it slow, which the lesson on how vector search stays fast covers."
 },
 fit:{
  text:"A vector database stores vectors and finds near ones quickly. For a small collection, the vectors can sit in Postgres with pgvector, beside your other data and under the same permissions.",
  use:[
   "Keeping vectors beside the data they describe, with the same permissions",
   "Storing the model name with every vector, so vectors from different models are never mixed",
   "Choosing a cut-off by testing it on real questions"
  ],
  avoid:[
   "Comparing vectors made by different models. Their numbers cannot be compared.",
   "Using one fixed score cut-off for every question",
   "Changing the embedding model without embedding every note again"
  ],
  next:[
   {title:"How vector search stays fast",why:"Comparing a question with every vector gets slow as the collection grows."},
   {title:"Keyword plus meaning",why:"Some questions need exact words, such as part numbers, and embeddings tend to blur those."}
  ]
 },
 check:[
  {q:"You switch to a different embedding model. What must happen to the notes already stored?",options:[
   {t:"The database converts the old vectors automatically",why:"The database stores numbers and does not translate them. Their meaning belongs to the model that made them."},
   {t:"Every note is embedded again with the new model",right:true,why:"Vectors from different models live in different spaces, so old and new vectors cannot be compared with each other."},
   {t:"Only the notes with low scores need updating",why:"Scores from different models cannot be compared, so every note has to be redone, not only the weak ones."}
  ],see:"problem"},
  {q:"An unrelated note scores 0.5 for a question. What does that tell you?",options:[
   {t:"Unrelated notes can score this high, so no fixed cut-off fits all",right:true,why:"On this handbook, unrelated notes mostly score around 0.5. A fixed cut-off would keep wrong notes or drop right ones, depending on the question."},
   {t:"The note is probably relevant, since 0.5 is a fairly high score",why:"Unrelated notes scored around 0.5 too. A score by itself does not show that a note is relevant."},
   {t:"The embedding model is faulty, so its scores cannot be trusted",why:"Scores like this are the normal pattern in this data. They are not a sign of a fault."}
  ],see:"try"}
 ],
 deeper:{
  paras:[
   "Cosine similarity compares the direction of two vectors, not their length. The cosine is 1 when two vectors point the same way. Many systems scale every vector to length 1 first, so the dot product gives the same ranking as the cosine.",
   "An index trades exactness for speed. Exact search is correct and simple. Approximate indexes return near matches quickly, and the next lesson covers how they do it and what they cost. Filters interact with them too. A very narrow filter can leave an approximate index with too few candidates to reach the right ones, so test filtered queries as their own case.",
   "Store the model name, its version and the number of dimensions beside each vector. A later change of model then shows up as a mismatch, not as quietly worse results. Changing the embedding model means embedding every note again, which costs time, but the rest of the design can stay as it is."
  ],
  sources:[
   {title:"pgvector",url:"https://github.com/pgvector/pgvector"}
  ]
 },
 recap:"Each note is a list of numbers, and so is each question. The database returns the nearest lists, and their scores only mean something for the model that made them."
}
