window.LESSON={
 id:"streaming",
 title:"Streaming answers",
 minutes:7,
 lede:"A model writes its answer one piece at a time. Streaming sends each piece to the reader as it is written, instead of making the reader wait for the end.",
 problem:[
  "Suppose a reader asks why bread rises. Your page sends the question and waits. In our recording, the model wrote a 147-token answer, and the page showed nothing for 8.8 seconds before every word appeared at once.",
  "Streaming sends each piece as soon as it is written. In the same recording the first piece of text reached the reader after 0.29 seconds, and the rest arrived as the model wrote it. The reader can start reading while the answer is still being written.",
  "Streaming changes when the reader sees the first word. It does not make the whole answer finish sooner, and it has a cost: your code cannot check the whole answer until it has ended."
 ],
 watch:{
  title:"Watch the same answer, two ways",
  caps:[
   "Without streaming, the page waits for the full reply. In our recording that was 8.8 seconds of nothing, then all the text at once.",
   "With streaming, the first word arrives at 0.29 seconds. The end still comes at 8.8 seconds, so only the wait for the first word has changed.",
   "Two steps set the timing. Reading the prompt comes first, and it takes longer for a longer prompt. Then the model writes at about 17 tokens a second on this laptop, and that writing is most of the time.",
   "Streaming usually runs over server-sent events, which send one-way messages from the server to the browser over ordinary HTTP. WebSockets can carry messages in both directions."
  ]
 },
 try:{
  title:"Replay the two ways side by side",
  intro:"The recording is replayed in real time, in two panes. One streams the words as they come, and one waits and then shows everything. The clock shows the time since the question was sent.",
  notice:[
   "Press “Play both”. The streaming pane shows the first word at 0.29 seconds. The waiting pane shows nothing until 8.8 seconds, and then the whole answer.",
   "Choose “4 times faster” to replay both panes in about 2.2 seconds. The streamed words still start first, and both panes still finish together.",
   "Press stop halfway through. The panel shows how many of the 147 tokens were never needed. Stopping saves the model's work too, if the server stops writing when you disconnect."
  ]
 },
 example:{
  title:"Read a stream of server-sent events",
  intro:"The stream below is shortened. It holds the first 10 pieces of the recorded answer, written in the form that server-sent events use, one event at a time. Each event here starts with `data:`, and a blank line separates events. Ending with `[DONE]` is a habit of many model services, not part of the standard.",
  rows:[
   {code:"import json\n\npieces = ['B', 'read', ' rises', ' primarily', ' due', ' to', ' the', ' action', ' of', ' yeast']\nsse = ''.join('data: ' + json.dumps({'text': p}) + '\\n\\n' for p in pieces) + 'data: [DONE]\\n\\n'",note:"Builds the shortened stream: 10 events of recorded text, then the end marker. A real stream arrives piece by piece, not all at once."},
   {code:"def read_stream(raw):\n    text = []\n    for event in raw.split('\\n\\n'):\n        line = event.strip()\n        if not line.startswith('data: '):\n            continue\n        payload = line[len('data: '):]\n        if payload == '[DONE]':\n            break\n        text.append(json.loads(payload)['text'])\n    return ''.join(text)",note:"Reads one event at a time, joins the text, and stops at the end marker. A real reader would show each piece on arrival, rather than waiting for all of them."},
   {code:"print(read_stream(sse))",note:"Prints `Bread rises primarily due to the action of yeast`. This is only the start of the answer, shortened."}
  ],
  after:"A reader that shows each piece on arrival needs the same loop: take one event, show its text, and keep going until `[DONE]`."
 },
 fit:{
  text:"Use streaming when a person is waiting and can read while the answer is written. Skip it when your code needs the whole answer before it does anything.",
  use:[
   "Chat screens, where a long reply should start showing quickly",
   "Long explanations a reader will go through as they arrive",
   "Letting people stop a reply once they have seen enough"
  ],
  avoid:[
   "Streaming a reply your code must parse as JSON. Wait for the end first.",
   "Showing a partial answer to a reader when a check on the whole answer still has to run.",
   "Expecting streaming to make the answer finish sooner. It makes the first word appear sooner, and the total time is about the same."
  ],
  next:[
   {title:"Getting reliable JSON",why:"A streamed JSON reply can only be read once the last piece has arrived."},
   {title:"Reusing work: KV and prompt caching",why:"Reading a long prompt takes time before the first word, and caching can shorten that part."}
  ]
 },
 check:[
  {q:"With and without streaming, the answer ends at 8.8 seconds. What does streaming change?",options:[
   {t:"The total time, so the answer is ready sooner",why:"The end arrives at the same time. Streaming changes when the first words appear, not when the answer finishes."},
   {t:"The quality of the answer, because the model has more time to think",why:"Streaming is a way of sending the reply. It does not change the model's work."},
   {t:"When the first words appear, so the reader can start reading early",right:true,why:"The model still takes the same time to write 147 tokens. Streaming sends each piece as it is written, so the first word came after 0.29 seconds."}
  ],see:"watch"},
  {q:"Your program needs the reply as valid JSON. Why can't it check the reply while it streams?",options:[
   {t:"The browser blocks JSON from arriving in pieces until it is whole",why:"Pieces arrive in order and can be read. The problem is that a partial reply is not yet complete."},
   {t:"Streams send the text in a random order, so pieces must be sorted",why:"Pieces arrive in order. A partial reply just may not be valid yet."},
   {t:"A check on the whole reply needs the end of it, so it waits",right:true,why:"JSON cannot be judged until its closing brace has arrived. The same goes for a check on the whole answer, so your interface has to handle a partly shown reply."}
  ],see:"example"}
 ],
 deeper:{
  paras:[
   "Two things set the wait. The first is reading the prompt, which takes time before the first word. In our recording the prompt was 25 tokens and reading it took 0.26 seconds. The second is writing. The model wrote 147 tokens at about 17 per second, which is 8.6 seconds, and that is most of the total. A longer prompt makes the wait for the first word longer, and a longer answer makes the wait for the end longer.",
   "Server-sent events send one-way messages from the server to the browser. Each event is a block of text with its content on a line that begins with `data:`, and a blank line separates events. They run over ordinary HTTP. WebSockets are two-way, so either side can send at any time. For a reply that flows one way, server-sent events are often enough.",
   "Streaming can fail to help. Some servers and proxies collect the output before passing it on, so the page still waits for the end. If the first word takes as long as the whole answer, check the path between the model and the browser. And always give the reader a stop button, and make sure the server stops the model when it is pressed."
  ],
  sources:[
   {title:"Using server-sent events",url:"https://developer.mozilla.org/en-US/docs/Web/API/Server-sent_events/Using_server-sent_events"},
   {title:"The WebSocket API",url:"https://developer.mozilla.org/en-US/docs/Web/API/WebSockets_API"}
  ]
 },
 recap:"Streaming gets the first words to the reader sooner, but the end arrives when it always did. Read the pieces as they come, let the reader stop, and check the whole answer only once it has ended."
}
