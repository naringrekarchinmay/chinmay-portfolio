window.LESSON={
 id:"agent-loop",
 title:"The agent loop",
 minutes:8,
 lede:"A model that can use tools can keep using them. The loop is the code that runs each tool, sends the result back, and decides when to stop.",
 problem:[
  "Suppose you ask an assistant to book 30 minutes with Priya on Thursday afternoon. One lookup won't do it. The assistant has to read Priya's calendar, find a gap, and only then create the meeting. Each step depends on what the one before returned.",
  "The tools lesson showed one question, one lookup and one answer. Real jobs go round several times. Each round, the model either asks for another tool or gives its answer, and your program acts on that. The repeated exchange is called an agent loop.",
  "The loop itself is simple. The model reads the history and writes its next move. Your code runs any tool it asked for and adds the result to the history. The hard part is deciding when to stop."
 ],
 watch:{
  title:"Watch one booking go round the loop",
  caps:[
   "The goal goes in and the model thinks about what it needs. It can't pick a time until it knows when Priya is free, so it decides to check her calendar first.",
   "The model acts. It asks for Priya's events on 14 January, and your code runs that lookup and gets back her busy times.",
   "The model reads the result: Priya is busy from 09:30 to 11:00 and from 14:00 to 15:00. Several slots would fit, and the model picks 15:00 to 15:30. The loop goes round again to book it.",
   "The model answers in plain words and asks for no more tools, so the loop stops. If a model never stopped on its own, a limit on rounds would stop it instead."
  ]
 },
 try:{
  title:"Step through real runs, then break the calendar",
  intro:"Recorded replies from Qwen3.5 9B. The calendars, people and events are made up.",
  notice:[
   "Pick a run and use next and back to go through it one step at a time. Each step shows the thought or the tool call, the result, and the tokens sent in. Tokens in rise every round, because the whole history goes back to the model. At the end you see our verdict for the run.",
   "Use the button called “The calendar is down”. The same booking now runs against a calendar that always times out. The model tried once, then apologised and asked the user to try later or pick another date. It did not keep calling.",
   "The step limit slider goes from 1 to 12, and the toggle is called “stop on the same call twice”. Both belong to a simulation, labelled as one. It shows a made-up stubborn agent that repeats the same failing call, and how many calls and tokens it wastes before it stops."
  ]
 },
 example:{
  title:"The loop in code",
  intro:"A scripted fake model stands in for the real one. Its replies come from a list, so the code runs without a network. The loop is the part to read.",
  rows:[
   {code:"def list_events(person, date):\n    return {'busy': [('09:30', '11:00'), ('14:00', '15:00')]}",note:"A made-up calendar tool. It accepts the arguments but ignores them. A real one would look up the person and date."},
   {code:"def create_event(start, end):\n    return {'ok': True, 'start': start, 'end': end}",note:"A second made-up tool. It only reports back the times it was asked to book."},
   {code:"TOOLS = {'list_events': list_events, 'create_event': create_event}",note:"The tools this loop can run. It only runs names found here."},
   {code:"REPLIES = [\n    {'tool': 'list_events', 'args': {'person': 'Priya', 'date': '2027-01-14'}},\n    {'tool': 'create_event', 'args': {'start': '15:00', 'end': '15:30'}},\n    {'answer': 'Booked 15:00 to 15:30 with Priya on Thursday.'},\n]",note:"The fake model's replies, in order: two tool requests, then a plain answer. A real model writes each reply after reading the whole history."},
   {code:"def run_agent(replies, max_steps):\n    for step in range(1, max_steps + 1):\n        reply = replies.pop(0)\n        if 'answer' in reply:\n            print(f'step {step}: the model answers, so the loop stops')\n            return reply['answer']\n        result = TOOLS[reply[\"tool\"]](**reply['args'])\n        print(f'step {step}: {reply[\"tool\"]} returned {result}')\n    print('the step limit was reached, so the loop stops')\n    return None",note:"Each round takes the model's next reply. A plain answer ends the loop. A tool request runs the tool. This fake model ignores the result, but a real loop would add it to the history for the next round. If no answer comes before the step limit, the loop stops anyway."},
   {code:"print(run_agent(list(REPLIES), max_steps=5))",note:"Prints `step 1: list_events returned {'busy': [('09:30', '11:00'), ('14:00', '15:00')]}`, then `step 2: create_event returned {'ok': True, 'start': '15:00', 'end': '15:30'}`, then `step 3: the model answers, so the loop stops`, then `Booked 15:00 to 15:30 with Priya on Thursday.`"},
   {code:"print(run_agent(list(REPLIES), max_steps=2))",note:"The same replies with a limit of two rounds. The loop stops at the limit before the answer arrives. Prints `step 1: list_events returned {'busy': [('09:30', '11:00'), ('14:00', '15:00')]}`, `step 2: create_event returned {'ok': True, 'start': '15:00', 'end': '15:30'}`, `the step limit was reached, so the loop stops` and `None`."}
  ],
  after:"Each round is one model call, plus any tools the model asked for. The code shows the two stop reasons every agent needs: a plain answer and a step limit. Real systems also add a budget for tokens or money, a time limit, and a check for the same call repeated."
 },
 fit:{
  text:"Use a loop when you can't write the steps in advance, because each step depends on what the last one found. If the steps are known, plain code is simpler, cheaper and easier to test.",
  use:[
   "Jobs where the next step depends on the last result, such as search, then read, then answer",
   "Tasks with a clear end, such as a booking that is confirmed or a question that is answered",
   "Work where your code can check each tool result before the next round"
  ],
  avoid:[
   "Fixed jobs, such as sending the same report every morning. Plain code does these better",
   "Loops with no step limit or stop rule, which can run for a long time and use many tokens",
   "Actions that change things without a check. The loop repeats, so a mistake can repeat too"
  ],
  next:[
   {title:"Planning and self-checking",why:"A plan that the model and you can read makes a long loop easier to follow and correct."},
   {title:"Asking a human first",why:"Some steps in the loop should wait for a yes from a person."}
  ]
 },
 check:[
  {q:"In the Thursday run, the model asks for a booking at 15:00. What has happened to the calendar at that point?",options:[
   {t:"Nothing yet",right:true,why:"The model's request is text. The calendar changes only when your code runs the create_event tool."},
   {t:"The booking is made as soon as the model writes the request",why:"The model can't reach the calendar on its own. Only the code that runs the tool can change it."},
   {t:"The booking is made once the model gives its final answer",why:"The final answer comes after the tool has run. The booking happens in the round before, when your code runs the request."}
  ],see:"watch"},
  {q:"A calendar tool times out on every call. What should the loop do?",options:[
   {t:"Keep calling until the calendar answers, however long it takes",why:"A calendar that is down for an hour would use an hour of rounds and tokens. A limit is what stops this."},
   {t:"Retry a few times, then return the error to the model",right:true,why:"A brief fault can clear, so a few tries can help. Then the model needs the error, so it can explain the problem. Our recording tried once and apologised."},
   {t:"Hide the error so the model doesn't get confused",why:"Without the error the model may guess a time, or tell the customer the booking worked."}
  ],see:"try"}
 ],
 deeper:{
  paras:[
   "Each round sends the whole history again, so the tokens in grow with every step. In the Thursday run they were 588, then 732, then 909. Together the three calls sent 2,229 tokens in. The cost of a long run is the sum of every call, and the later calls are the biggest.",
   "Stop rules work together. A plain answer is the normal exit. A step limit caps the damage when a model never answers. A budget caps tokens or money, and a time limit caps waiting. A repeated call often means the loop is stuck, so stopping on it can end a run early. Each rule costs something. A limit set too low ends good runs before they finish, and a limit set too high lets a bad run keep going.",
   "The pattern is often called ReAct: the model reasons about what to do, acts, and then observes the result before it reasons again. The recorded runs have the same shape: most tool calls come with a short written thought first. The paper that named the idea is in the sources."
  ],
  sources:[
   {title:"ReAct: synergizing reasoning and acting in language models",url:"https://arxiv.org/abs/2210.03629"},
   {title:"Building effective agents",url:"https://www.anthropic.com/engineering/building-effective-agents"}
  ]
 },
 recap:"The model asks for a tool, your code runs it, and the result goes back into the history. The loop ends when the model answers, or when a limit you set says stop."
}
