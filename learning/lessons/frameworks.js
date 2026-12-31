window.LESSON={
 id:"frameworks",
 title:"Choosing a framework, or none",
 minutes:8,
 lede:"Agent frameworks promise to handle the hard parts. Before you pick one, know what the loop does and what the framework adds on top of it.",
 problem:[
  "You want an agent, and new libraries keep arriving that promise to make it easier. Some hide the prompt. Some store state in a database. Some draw the steps as a graph. The choice can feel more important than it is.",
  "Start from the loop you already know. Every framework runs some version of it: send the messages, run the tool the model asked for, add the result, and repeat. The question is which extras you need, and what each extra costs you.",
  "The choices in this lesson are a rule of thumb, not a ranking. They depend on what your job needs, and the tools change quickly."
 ],
 watch:{
  title:"Add a framework only when you need it",
  caps:[
   "Under every agent framework is the same loop from the first lesson of this chapter. The model asks for a tool, the code runs it, and the result goes back in.",
   "Frameworks add things on top: saved state, retries, streamed output, a trace of each step, and pauses for a person to approve something.",
   "Those extras cost something. The prompt may be hidden inside the framework, an update can change how the agent behaves, and there is more to learn before you can debug a failed run.",
   "So start with a plain loop. Add a framework when you need what it gives you, not because it is there."
  ]
 },
 try:{
  title:"Tick your needs",
  intro:"Tick the needs that match your job. The answer is one of four options, with the reasons for it. The rules behind the answer are ours and are a rule of thumb.",
  notice:[
   "Tick one need at a time and read the answer and its reasons. Untick it to go back to the start.",
   "Tick two or three needs together, for example “quick experiment” with “long jobs that must survive crashes”. The most demanding need wins, so here the crash decides and the experiment doesn't. The reasons say which need decided it.",
   "Read the line “one thing to watch” under the answer. It says what to check before you commit to that option."
  ]
 },
 example:{
  title:"A loop, then the same loop with hooks",
  intro:"The model here is a scripted stand-in, so the example runs with no network. Both versions do the same job. The second adds hooks that run before and after each tool, which is the kind of extra a framework supplies.",
  rows:[
   {code:`def fake_model(messages):
    if messages[-1]["role"] == "user":
        return {"tool": "get_price", "args": {"item": "bike lock"}}
    return {"answer": "The bike lock costs " + messages[-1]["content"] + "."}`,note:"A scripted stand-in for a real model. It asks for one tool, then answers with the result it was given."},
   {code:`def get_price(item):
    prices = {"bike lock": 25}
    return prices.get(item, 0)`,note:"A normal function that returns a price. A real one would query your shop."},
   {code:`def plain_loop(question):
    messages = [{"role": "user", "content": question}]
    while True:
        reply = fake_model(messages)
        if "answer" in reply:
            return reply["answer"]
        result = get_price(**reply["args"])
        messages.append({"role": "tool", "content": str(result)})

print(plain_loop("How much is a bike lock?"))`,note:"The loop written by hand: ask the model, run the tool, add the result, and repeat. To stay short it has no step limit, which a real loop needs. Prints `The bike lock costs 25.`"},
   {code:`class MiniAgent:
    def __init__(self, tools, before=None, after=None):
        self.tools = tools
        self.before = before
        self.after = after

    def run(self, question):
        messages = [{"role": "user", "content": question}]
        while True:
            reply = fake_model(messages)
            if "answer" in reply:
                return reply["answer"]
            if self.before:
                self.before(reply["tool"], reply["args"])
            result = self.tools[reply["tool"]](**reply["args"])
            if self.after:
                self.after(reply["tool"], result)
            messages.append({"role": "tool", "content": str(result)})`,note:"The same loop inside a class, with two optional hooks: one before each tool runs and one after it."},
   {code:`log = []
agent = MiniAgent(
    {"get_price": get_price},
    before=lambda name, args: log.append("before " + name + " " + str(args)),
    after=lambda name, result: log.append("after " + name + " " + str(result)),
)
agent.run("How much is a bike lock?")
for line in log:
    print(line)`,note:"Runs the agent and prints its hook log. Prints `before get_price {'item': 'bike lock'}` and `after get_price 25`, one line each."}
  ],
  after:"The hook log is a small version of the trace a framework can keep for you. Writing the loop yourself lets you keep that same record, and it stays short enough to read in full."
 },
 fit:{
  text:"A framework is worth using when it saves you work you would otherwise rebuild badly. Keep your tools as plain functions, so you can move to another framework, or to plain code, later.",
  use:[
   "A long job that must survive a crash, with saved state",
   "A step that needs a person to approve it before it runs",
   "A team that needs every step traced in one place"
  ],
  avoid:[
   "Adopting a framework before you have a loop that works",
   "Using a framework without reading the prompt it sends to the model",
   "Tying your tools to one framework's classes"
  ],
  next:[
   {title:"Agents talking to agents",why:"A protocol for agents built by different teams. It has its own costs, and a framework does not remove them."},
   {title:"MCP",why:"A standard way to connect tools, so a server can work with any client that speaks the protocol."}
  ]
 },
 check:[
  {q:"Why does the lesson put the plain loop first?",options:[
   {t:"It is the loop under every framework, so you can judge extras",right:true,why:"Frameworks add saved state, retries and tracing on top of the loop. Knowing the loop lets you see which of those you need."},
   {t:"It is the only way a model can call tools in a real app",why:"Frameworks call tools too, through the same loop. The plain loop is one way to do it, not the only one."},
   {t:"It is always faster than any framework you could realistically pick",why:"Speed is not the reason. The point is that you can read every line of it and see what it does."}
  ],see:"watch"},
  {q:"A framework keeps its prompt hidden from you. Why does that matter?",options:[
   {t:"It makes the model slower and more costly to answer",why:"Speed is not the concern here. The worry is what the model is told, and a hidden prompt hides that."},
   {t:"It makes your tools harder to write and to test well",why:"Tools are plain functions either way. The worry is what the model is told, which you cannot see when the prompt is hidden."},
   {t:"An update can change the prompt without you noticing",right:true,why:"An update can change how the agent behaves. If you cannot read the prompt, you cannot tell what changed."}
  ],see:"try"}
 ],
 deeper:{
  paras:[
   "Frameworks differ in their core idea, not only in their names. LangGraph describes a job as a graph of steps with saved state. Temporal is a workflow engine: it keeps a long job going through crashes, and you write the agent loop inside it. The OpenAI Agents SDK, the Claude Agent SDK, Google ADK and Pydantic AI are other options. This is the list as of December 2026. This lesson does not rank them, and you should read each one's current docs before you choose.",
   "Whatever you pick, keep your tools as plain functions with plain inputs and outputs. A plain function works in the loop you wrote, in a framework, or in the next framework you try. The prompt matters just as much. Read what the framework sends to the model, and keep a copy of it for each version you run, so that you can see what changed when behaviour changes.",
   "Frameworks also add a layer when you debug. When a run goes wrong, a trace is only as useful as your understanding of the loop underneath it. The plain loop is short enough to read end to end, which is why it is the first thing to try."
  ],
  sources:[
   {title:"Building effective agents",url:"https://www.anthropic.com/engineering/building-effective-agents"},
   {title:"LangGraph overview",url:"https://docs.langchain.com/oss/python/langgraph/overview"},
   {title:"OpenAI Agents SDK",url:"https://openai.github.io/openai-agents-python/"}
  ]
 },
 recap:"Start with a plain loop. Add a framework for the specific things it gives you, and keep your tools as plain functions so that you can leave."
}
