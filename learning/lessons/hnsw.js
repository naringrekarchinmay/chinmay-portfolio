window.LESSON={
 id:"hnsw",
 title:"How vector search stays fast",
 minutes:9,
 lede:"Comparing a question with every stored vector is fine for 28 notes. For a much bigger collection it gets slow. An index can find near neighbours by following links instead.",
 problem:[
  "Exact search compares the question with every stored vector. For 28 handbook notes that takes almost no time. Imagine the same shop with a million notes, and every question means a million comparisons.",
  "An approximate index avoids most of those comparisons. It links each point to a few neighbours, adds a sparse top layer of long links, and starts each search at the top. The search walks down the layers towards the answer. The price is that it can miss the true nearest neighbour.",
  "The demo in this lesson uses 300 points in two dimensions, so it can be drawn. The embeddings in this chapter have 768 dimensions, which nobody can picture. Two dimensions are a simplification, so treat the picture as an aid, not as proof."
 ],
 watch:{
  title:"Walk down the layers",
  caps:[
   "Comparing with every vector means one comparison per stored note. Each one is cheap, but the total grows with the collection.",
   "Each point is linked to its near neighbours, so the graph follows the shape of the data.",
   "Sparse upper layers add long links, like motorways between towns. A search can cross the space in a few hops.",
   "The search starts at the top, moves to the nearest neighbour until none is closer, then drops a layer and repeats. It only visits a small part of the graph."
  ]
 },
 try:{
  title:"Walk the graph",
  intro:"The graph is built in the page from 300 points with a fixed random seed, so every visit shows the same map. Pick a query, then change how much the search is allowed to look at.",
  notice:[
   "The setting ef is how many candidates the search keeps in hand as it walks. Set it to 1, then to 40. Recall is the share of the true five nearest points that the search found, averaged over 50 queries. It tends to rise as ef rises. The comparisons the search made are shown beside the 300 a full scan would make.",
   "Change links per point from 2 to 12. More links use more memory and can improve recall. Watch the path and the comparison count together, because one alone does not tell the whole story.",
   "Pick one of the five preset queries, with the keyboard or the mouse. The path is drawn on the picture. A miss shows as a lower recall, not as an error."
  ]
 },
 example:{
  title:"A greedy walk on ten points",
  intro:"This is a single layer of ten points, with no index library. It shows the walk each layer does: step to the neighbour closest to the target, and stop when no neighbour is closer.",
  rows:[
   {code:"graph = {\n    0: [1, 4], 1: [0, 2, 5], 2: [1, 3], 3: [2, 6], 4: [0, 5],\n    5: [1, 4, 6], 6: [3, 5, 7], 7: [6, 8], 8: [7, 9], 9: [8],\n}\nposition = [0.0, 1.2, 2.5, 3.1, 4.0, 5.2, 6.1, 7.4, 8.0, 9.3]",note:"Ten made-up points on a line, and the links between them. Each point's position is its place on the line."},
   {code:"def greedy(graph, position, start, target):\n    path = [start]\n    while True:\n        here = path[-1]\n        best = min(graph[here], key=lambda n: abs(position[n] - target))\n        if abs(position[best] - target) >= abs(position[here] - target):\n            return path\n        path.append(best)",note:"Moves to the neighbour closest to the target, and stops when no neighbour is closer. This is the walk each layer does."},
   {code:"path = greedy(graph, position, start=0, target=6.4)\nprint(path)",note:"Prints `[0, 4, 5, 6]`, the points the walk visited."},
   {code:"nearest = min(range(len(position)), key=lambda n: abs(position[n] - 6.4))\nprint('full scan:', nearest, 'after checking', len(position), 'points')",note:"Prints `full scan: 6 after checking 10 points`. The full scan finds the same point, but it has to check every one."}
  ],
  after:"On a bigger graph the walk can stop at a point that is close but not the nearest. Higher layers help it reach the right area first, and a wider search, which the try panel calls ef, checks more candidates before it stops."
 },
 fit:{
  text:"An approximate index trades a little accuracy for a lot of speed. It pays off when the collection is large enough that a full scan is slow. For a small collection, exact search is simple and always correct.",
  use:[
   "Large collections where a full scan is too slow",
   "Tuning the settings against a recall target you have measured",
   "Checking an index against exact search on a sample of questions"
  ],
  avoid:[
   "Assuming the index returns the true nearest neighbours every time",
   "Tuning the settings with no measure of recall",
   "Adding an index to a few dozen vectors, where a full scan is already instant"
  ],
  next:[
   {title:"Filtering by metadata",why:"A filter changes which points the index can reach, so test filtered searches on their own."},
   {title:"Vector databases",why:"The index is one part of the database. Storage and permissions still matter."}
  ]
 },
 check:[
  {q:"Why does the search start at the top layer?",options:[
   {t:"Top layers store the most important notes, so search starts there",why:"Layers are about link length, not importance. A note on the top layer is not a better note than one below it."},
   {t:"It skips the lower layers whenever the question is short and simple",why:"Every search goes down through the layers. Only the path it takes changes, not which layers it uses."},
   {t:"Its long links cross the space quickly, so the walk gets near the answer",right:true,why:"The sparse top layer gets close to the answer in a few hops. The lower layers then search carefully around that point."}
  ],see:"watch"},
  {q:"You raise ef from 1 to 40, and recall rises. What is the cost?",options:[
   {t:"The search does more comparisons, so each query takes more time",right:true,why:"A wider search checks more candidates before it stops, so it does more work for each question."},
   {t:"The index has to be rebuilt from scratch each time ef changes",why:"ef is a search setting. It changes how the walk runs, not the graph itself."},
   {t:"Recall can only fall as the search widens past its first setting",why:"A wider search checks more candidates, so it tends to find more of the true neighbours, not fewer."}
  ],see:"try"}
 ],
 deeper:{
  paras:[
   "Three settings matter in graph indexes. M is the number of links per point, which sets memory and how well the graph connects. ef_construction sets how hard the index tries to find good links when it is built. ef_search sets how wide each query's search is. Higher values raise memory, build time or query time, and they tend to raise recall too. None of them is free.",
   "IVF, the other common choice, splits the vectors into clusters and searches only the nearest few. It is tuned differently, and the right choice depends on your data, your memory and how much accuracy you need.",
   "Filters complicate things. A very narrow filter can leave an approximate walk with too few candidates to reach the right points, so filtered search needs its own tests. Small collections need no index at all, and a full scan is the simplest correct answer."
  ],
  sources:[
   {title:"Efficient and robust approximate nearest neighbor search using HNSW graphs",url:"https://arxiv.org/abs/1603.09320"}
  ]
 },
 recap:"An index finds near neighbours by walking a graph instead of checking every vector. It is faster and sometimes wrong, so tune it against a recall you have measured."
}
