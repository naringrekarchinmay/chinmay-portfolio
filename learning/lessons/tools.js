window.LESSON={
 id:"tools",
 title:"Letting the model use tools",
 minutes:8,
 lede:"A model can only write text. Tools let it ask your program to look something up or do something, and your program stays in charge.",
 problem:[
  "A customer asks, “Where is my order A1042?” The answer is in your database. The model has never seen that database, so on its own it can only guess, ask, or apologise.",
  "You could write code that spots order questions and runs the right lookup. That works until people phrase things in ways you didn't expect. The model is good at understanding phrasing. Your code is good at fetching facts. Tools join the two.",
  "You will see this called **tool calling** or **function calling**. They mean the same thing."
 ],
 watch:{
  title:"Watch one question use a tool",
  caps:[
   "Your code sends two things to the model: the customer's question, and a list of tools with a short description of each.",
   "The model decides it needs a lookup. It replies with the name of a tool and the values to use. Nothing has run yet: this is only text.",
   "Your code reads the request, checks it, and runs the real lookup. The database answers your code, not the model.",
   "Your code sends the result back in a second call. Now the model has the facts and can write the answer."
  ]
 },
 try:{
  title:"Be the code in the middle",
  intro:"Pick a message and see what the model asked for. Then choose how careful your code is.",
  notice:[
   "“Where is my order?” has no order number. The model asked for one instead of inventing it. That is what you want, but it isn't guaranteed.",
   "Choose “Cancel A1042 please.” with both boxes ticked. Then untick the second one and see what the shop's system said.",
   "Try the two invented requests with checking off. This is why your code never trusts a request just because a model wrote it."
  ]
 },
 example:{
  title:"The loop in code",
  intro:"The model's request below is the one we recorded. Everything else is ordinary Python, so you can run it without a model.",
  rows:[
   {code:"import json\n\ndef get_order_status(order_id):\n    return {'order_id': order_id, 'status': 'shipped'}",note:"A normal function. A real one would query your database."},
   {code:"TOOLS = {'get_order_status': get_order_status}",note:"The only functions the model may ask for. Anything not in this list can't be run."},
   {code:"request = {'name': 'get_order_status', 'arguments': {'order_id': 'A1042'}}",note:"What the model sent back. Some APIs give `arguments` as a string of JSON, which you parse first."},
   {code:"def run(request):\n    tool = TOOLS.get(request['name'])\n    if tool is None:\n        return {'error': 'unknown tool'}\n    try:\n        return tool(**request['arguments'])\n    except TypeError:\n        return {'error': 'wrong arguments'}",note:"Errors are returned, not raised, so the model can read them and try again or explain."},
   {code:"result = run(request)\nmessage = {'role': 'tool', 'content': json.dumps(result)}\nprint(message['content'])",note:"Prints `{\"order_id\": \"A1042\", \"status\": \"shipped\"}`. This message joins the conversation, and you call the model again."},
   {code:"print(run({'name': 'delete_everything', 'arguments': {}}))",note:"Prints `{'error': 'unknown tool'}`. A tool that doesn't exist can't do harm."}
  ],
  after:"Two calls to the model and one to your database. If the model needs a second lookup, the same loop goes round again, and that repeated loop is the heart of an agent."
 },
 fit:{
  text:"Tools connect a model to anything your code can reach: databases, search, calendars, calculators. The description you write for each tool is part of the prompt, so it deserves the same care.",
  use:[
   "Facts that change, such as orders, prices and stock",
   "Exact work, such as arithmetic and date sums",
   "Actions, such as booking or cancelling, with a check first"
  ],
  avoid:[
   "Thinking the model runs the tool. Your code does, with your permissions.",
   "Offering dozens of tools with overlapping descriptions. The model has to choose between them.",
   "Letting a tool that changes or deletes things run without a check"
  ],
  next:[
   {title:"The agent loop",why:"An agent repeats this exchange until the job is done."},
   {title:"Limiting what an agent can do",why:"Each tool is a permission, and chapter 8 is about giving out few of them."}
  ]
 },
 check:[
  {q:"The model replies with `cancel_order(A1042)`. What has happened to the order?",options:[
   {t:"Nothing yet",right:true,why:"The reply is a request written as text. The order changes only if your code decides to run the tool."},
   {t:"It has been cancelled",why:"The model can't reach your shop. It wrote a request, and your code has not acted on it."},
   {t:"It is cancelled if the order number is right",why:"A correct number still isn't an action. Your code has to run the tool."}
  ],see:"watch"},
  {q:"A tool fails because the order has already shipped. What should your code do?",options:[
   {t:"Send the error back to the model",right:true,why:"The model can then explain it. In our recording it told the customer that the order had shipped and couldn't be cancelled."},
   {t:"Hide the error and ask the model to answer anyway",why:"Then the model doesn't know the cancellation failed, and may tell the customer that it worked."},
   {t:"Keep retrying until it works",why:"A shipped order stays shipped. Retrying helps with brief faults, not with a clear no."}
  ],see:"try"}
 ],
 deeper:{
  paras:[
   "Each tool is described with a name, a sentence or two, and a **JSON Schema** for its inputs. The schema lists each input, its type and whether it is required. Many services can force the model's request to match the schema, which removes badly formed requests. It doesn't stop a well-formed request for the wrong order.",
   "A model may ask for several tools at once. If they don't depend on each other, run them at the same time and send all the results back together.",
   "Tool descriptions and results use tokens on every call. With many tools, the list alone can outweigh the question."
  ],
  sources:[
   {title:"Ollama: tool calling",url:"https://docs.ollama.com/capabilities/tool-calling"},
   {title:"JSON Schema: a step-by-step introduction",url:"https://json-schema.org/learn/getting-started-step-by-step"},
   {title:"Toolformer: language models can teach themselves to use tools",url:"https://arxiv.org/abs/2302.04761"}
  ]
 },
 recap:"The model asks and your code acts. Describe each tool clearly, check every request, run it yourself, and send the result back so the model can answer."
}
