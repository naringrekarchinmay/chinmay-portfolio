window.LESSON={
 id:"graph-rag",
 title:"Graph and agentic RAG",
 minutes:7,
 lede:"Some questions need notes that do not share their words with the question. A graph links those notes, and an agent can keep searching until it has enough.",
 problem:[
  "A staff member asks, “Which staff rules apply after an accident on a test ride?” The answer is spread over three notes, and no single note holds all of it. Plain search returns the notes closest to the question. It has no way to follow a link from one note to the next, so it can return some of the three and miss the rest.",
  "GraphRAG builds those links ahead of time. A model reads the notes, and the people, things and links they mention are pulled out and stored as a graph. At question time a search can start from one point and follow the links outwards.",
  "An agent goes a step further. It decides what to look for, reads what comes back, notices what is missing, and searches again. Both ideas cost more than plain RAG, and both need limits. They are for questions that plain RAG keeps getting wrong, not for every question."
 ],
 watch:{
  title:"Watch a question need three notes",
  caps:[
   "“Which staff rules apply after an accident on a test ride?” needs three notes. No single note answers it alone, so the search has to collect several.",
   "GraphRAG pulls people, things and links out of the notes ahead of time. The links are stored, so a search can start from one note, follow the links to the next, and collect everything within a set number of hops.",
   "A model can also summarise each group of linked notes ahead of time. That helps with questions such as “what are the main themes?”, which no single note can answer.",
   "Agentic RAG lets the model choose the next search. It asks, reads the result, spots a gap and asks again, until it has enough or it has used up the searches it is allowed."
  ]
 },
 try:{
  title:"Walk the links and watch an agent search",
  intro:"A small graph of 8 notes, with the links chosen by us, and a scripted agent search. Neither one uses a model.",
  notice:[
   "Pick a start note and 0 to 2 hops. The notes gathered are highlighted, and the page shows how many words they would cost to send. More hops gather more notes, and more words.",
   "Compare 1 hop with 2 from the same start. The second hop is what reaches notes that are linked only through another note.",
   "Press through the agent search. It asks, reads, notes what is missing, and asks again. Set the most searches allowed to 1, and the search stops early, before it has enough."
  ]
 },
 example:{
  title:"Follow links in code",
  intro:"The links in this example are made up. A breadth-first search walks outwards from a start note one hop at a time, and stops at the depth you set.",
  rows:[
   {code:"from collections import deque\nedges = [('d22', 'd23'), ('d23', 'd12'), ('d22', 'd3'), ('d3', 'd18')]\nlinks = {}\nfor a, b in edges:\n    links.setdefault(a, []).append(b)\n    links.setdefault(b, []).append(a)",note:"Four links made up for this example, stored both ways so a note can be reached from either end."},
   {code:"def neighbourhood(start, depth):\n    seen = {start: 0}\n    queue = deque([start])\n    while queue:\n        node = queue.popleft()\n        if seen[node] == depth:\n            continue\n        for nxt in links.get(node, []):\n            if nxt not in seen:\n                seen[nxt] = seen[node] + 1\n                queue.append(nxt)\n    return list(seen)",note:"Walks outwards from the start one hop at a time, and stops at the depth. Returns the notes it reached, with the start first."},
   {code:"print('depth 1 gathers ' + str(len(neighbourhood('d22', 1))) + ' notes')",note:"Prints `depth 1 gathers 3 notes`. One hop from d22 reaches d23 and d3."},
   {code:"found = neighbourhood('d22', 2)\nprint('depth 2 gathers ' + str(len(found)) + ' notes: ' + ' '.join(found))",note:"Prints `depth 2 gathers 5 notes: d22 d23 d3 d12 d18`. The second hop reaches d12 through d23, and d18 through d3."}
  ],
  after:"A search over stored links costs little to run. Building the links is the expensive part, since a model reads the notes to make them, and a wrong link stays in the graph and sends every later search the wrong way."
 },
 fit:{
  text:"Links and agents suit questions that need several notes at once, where plain search keeps returning only some of them. Start with plain RAG, since it is simpler to build and to test.",
  use:[
   "Questions whose answer needs several notes that plain search keeps missing",
   "Summaries of a theme across many notes",
   "Questions where the next search depends on what the last one found"
  ],
  avoid:[
   "Building a graph before plain RAG has failed on your own questions",
   "An agent with no limit on its searches or its cost",
   "Trusting a link without checking it. A wrong link sends every later search the wrong way."
  ],
  next:[
   {title:"Limiting what an agent can do",why:"An agent with search access needs limits on which tools it may call and how often."},
   {title:"Grading an agent",why:"A multi-step search needs scoring along the whole path, not only the final answer."}
  ]
 },
 check:[
  {q:"A few answers were wrong, and a colleague wants to build a graph. What should you do first?",options:[
   {t:"Build a graph of every note, whatever your tests show, to be safe",why:"Building links costs model calls, and any error in a link stays in the graph. Start from a clear failure, not a guess."},
   {t:"Let an agent search without a limit until it is fully satisfied",why:"An agent without a limit costs time and can keep looping. It needs a cap on searches however capable it is."},
   {t:"Keep plain RAG, then measure which questions fail before adding more",right:true,why:"Graph and agent steps add cost and new kinds of error. Your test results should show that multi-note questions are the ones failing."}
  ],see:"problem"},
  {q:"An agent stops after one search because it has used its allowed searches, not because it has enough. What does the cap do?",options:[
   {t:"It makes the answer more accurate, since the model has less to read",why:"Fewer searches usually means fewer notes read, not a more accurate answer."},
   {t:"It stops a search that could run too long, so answers may have gaps",right:true,why:"A cap protects cost and time, and the price is that the agent may stop with gaps. Check the answers it gives when the cap is reached."},
   {t:"It means the model has decided the answer is complete and correct",why:"Your code sets the cap, and it stops the loop whatever the model thinks of its progress."}
  ],see:"try"}
 ],
 deeper:{
  paras:[
   "GraphRAG builds a graph of entities and the relations between them from the source text, then writes a summary of each group of closely linked entities ahead of time. The paper below answers broad questions by combining those summaries. Following links from note to note, as in the panel here, is a simpler relative of the idea. Because a model reads the text to build the graph, the links carry its errors, and fixing one link means rereading the notes it came from. Building costs more as the collection grows, since every note has to be read.",
   "Agentic RAG wraps search in a loop. The model proposes a query, your code runs it, and the result goes back to the model. Each step adds a model call, so the number of steps is both a cost and a delay. Set a cap on steps, and log each search, so you can see where the agent went when an answer goes wrong.",
   "A multi-step search is hard to judge from the final answer alone. A wrong answer may come from a poor first search, a missing link, or a model that stopped too early. Once you have a test set, score the path the search took, not only the reply it produced."
  ],
  sources:[
   {title:"From local to global: a GraphRAG approach to query-focused summarization",url:"https://arxiv.org/abs/2404.16130"}
  ]
 },
 recap:"Use links when one note is not enough and the links can be stored and checked. Use an agent when the next search depends on what the last one found, and always cap how many searches it may run."
}
