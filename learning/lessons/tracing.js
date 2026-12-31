window.LESSON={
 id:"tracing",
 title:"Tracing a request",
 minutes:7,
 lede:"A total time says how long a request took. It doesn't say where the time went, or what the model was given.",
 problem:[
  "Someone asks the handbook assistant about a stolen bike and gets a reply that doesn't help. The whole request took about 7.8 seconds. Was the search slow, was the model slow, or did the search find the wrong notes? A single total can't tell you.",
  "A trace splits the request into steps, called spans. Each span records what went in, what came out and how long the step took. The model's span also records the tokens used. Now you can find the step where things went wrong.",
  "The same idea is used for agents, where a trace records each tool call. This lesson uses the real timings from our run."
 ],
 watch:{
  title:"Watch a slow answer get traced",
  caps:[
   "One question takes one total time, and that is all you see. This one took about 7.8 seconds, and nothing says where the time went.",
   "A trace breaks the request into spans: one to embed the question, one to search the notes, and one to ask the model.",
   "Each span keeps what went in, what came out and its time, and the model's span keeps the tokens used. The search span keeps the notes it returned.",
   "Now the bad answer can be followed back. The search span shows the theft note was never found, so the model had nothing about theft to work from."
  ]
 },
 try:{
  title:"Trace the 20 questions",
  intro:"A trace viewer over the 20 questions, for one prompt at a time.",
  notice:[
   "Choose v1 or v2, the first or second prompt we tried. Each row shows a question with its total time, its tokens and our verdict. Turn on the “failed only” filter to keep just the answers we marked as fail.",
   "Choose a row to see its spans as bars. Search took between 0.03 and 16 ms here, far less than the model's time, so its bar is drawn at a minimum width and is not to scale. Open a span to read its input and output.",
   "Use “failed only” to find the stolen bike answer, then find where it went wrong. Which span shows the problem?"
  ]
 },
 example:{
  title:"A small span recorder",
  intro:"A small span recorder with a fake clock, so the output is the same on every run. It records one request and prints it.",
  loose:true,
  rows:[
   {code:"import itertools\nfrom contextlib import contextmanager",note:"Standard library only. The clock is fake, so the output is the same on every run."},
   {code:"clock = itertools.count(0, 10)\nspans, stack = [], []",note:"Each reading of the clock is 10 ms later than the last. Spans are kept in order, and the stack holds the spans that are still open."},
   {code:"@contextmanager\ndef span(name):\n    s = {'name': name, 'parent': stack[-1]['name'] if stack else None, 'depth': len(stack), 'start': next(clock)}\n    spans.append(s)\n    stack.append(s)\n    try:\n        yield s\n    finally:\n        stack.pop()\n        s['end'] = next(clock)",note:"Records a span's name, its parent, how deep it sits, and when it started and ended. The finally block closes the span even when the code inside fails."},
   {code:"with span('request'):\n    with span('embed question'):\n        pass\n    with span('search notes') as s:\n        s['found'] = ['d17', 'd16', 'd15']\n    with span('ask model'):\n        pass",note:"One request with three steps inside it. The search step keeps the notes it found for the stolen bike question."},
   {code:"for s in spans:\n    print('  ' * s['depth'] + s['name'] + ' ' + str(s['end'] - s['start']) + ' ms')",note:"Prints each span with its time, indented under its parent. It prints `request 70 ms`, then `embed question 10 ms`, `search notes 10 ms` and `ask model 10 ms`, each indented."},
   {code:"print(spans[2]['parent'], spans[2]['found'])",note:"Prints `request ['d17', 'd16', 'd15']`: the parent of the search span, and the notes it found."}
  ],
  after:"A real trace works the same way. Every span in one request shares a trace id, and each span except the first points to its parent, so the steps form a tree."
 },
 fit:{
  text:"Use traces whenever a request passes through several steps, such as a search and then a model, or many tool calls. They show where time and mistakes go.",
  use:[
   "Finding which step caused a bad answer",
   "Comparing how long each step takes",
   "Following an agent through its tool calls"
  ],
  avoid:[
   "Storing private text without deciding who can read it",
   "Keeping only the successful traces",
   "Reading one total time and guessing the cause"
  ],
  next:[
   {title:"Logs and metrics",why:"A trace shows one request in detail. Logs and metrics show patterns across many requests."},
   {title:"Grading an agent",why:"An agent's trace is a list of its steps, and grading starts from that list."}
  ]
 },
 check:[
  {q:"A bad answer took about 7.8 seconds in total. What does the trace show that the total doesn't?",options:[
   {t:"Which step took the time, and what that step received",right:true,why:"The spans split the total into embed, search and model, and each one keeps its input and output. The total alone shows neither."},
   {t:"How many people asked the same question, and when",why:"A trace follows one request. It doesn't count how many people asked the question."},
   {t:"Whether the model's answer is correct and complete",why:"A trace records what happened. Deciding whether the answer is correct still needs a verdict from a person or a check."}
  ],see:"watch"},
  {q:"The stolen bike answer failed, and its search span shows the theft note was never found. What should you look at first to fix it?",options:[
   {t:"The prompt, so the model reads the notes more carefully",why:"The model never received the theft note. A more careful reading can't use a note it never saw."},
   {t:"The model, which should have invented a procedure",why:"Inventing a procedure would be a worse answer. The notes gave the model nothing about theft to work from."},
   {t:"The search, because the theft note never reached the model",right:true,why:"The model can only use notes it is given. If the search missed the theft note, a better prompt won't bring it back."}
  ],see:"try"}
 ],
 deeper:{
  paras:[
   "A trace has a trace id, which every span in one request shares. Each span except the first has a parent, so the tree shows which step called which. In an agent the tree grows with each tool call, which makes a trace a useful way to see where the agent went wrong.",
   "OpenTelemetry is the common standard for recording traces, so the spans you record can be read by other tools. The example above records them by hand only to show the idea.",
   "Sampling keeps only some traces when volume is high, but keep every failed trace, since failures are the ones you will want to read. A trace also holds the question and the notes, which may be private. Decide who can read traces and how long they are kept. Observability means you can answer a new question from what you already recorded, without adding new code first."
  ],
  sources:[
   {title:"OpenTelemetry: traces",url:"https://opentelemetry.io/docs/concepts/signals/traces/"}
  ]
 },
 recap:"A trace breaks one request into timed steps and keeps what each step received. When an answer is wrong, you can follow it back to the step where it went wrong."
}
