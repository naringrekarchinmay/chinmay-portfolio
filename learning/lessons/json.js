window.LESSON={
 id:"json",
 title:"Getting reliable JSON",
 minutes:8,
 lede:"If your code reads the model's reply, the reply has to have a shape your code can rely on. Asking for JSON in plain words is not enough.",
 problem:[
  "An order email arrives: “Hi, can I get 3 of the blue mugs and one teapot sent to Leeds? Need them by Friday. Thanks, Priya.” Your order system needs a customer, a city, a list of items with quantities, and a deadline. The model can pull those out, if you can get the reply in a form your program reads.",
  "The obvious step is to ask for JSON. In our test, with only the words “as JSON” in the request, all three replies came back wrapped in a Markdown code fence. A parser reading the raw text would fail on all three. Once the fence was removed, two parsed, and the third had a trailing comma that is not valid JSON.",
  "The three replies also used three different layouts, and one left out the customer's name. The text looked like JSON each time, but your program would have needed a separate reader for each layout."
 ],
 watch:{
  title:"Watch a reply become a usable record",
  caps:[
   "Your program needs fields it can read: a customer, a city, items with quantities, a deadline. The email has those facts, but in no fixed layout.",
   "Asking nicely returns text that looks like JSON. It may be wrapped in a code fence, or have a small error such as a trailing comma, and then a parser rejects it.",
   "A schema lists the fields and their types. The model's choices are limited so the reply keeps that shape. Where the email gives no answer, the schema lets the model write null.",
   "A correct shape can still hold a wrong value. Your code checks the values as well, for example whether a quantity is a sensible whole number."
  ]
 },
 try:{
  title:"Break the reply and see the checks",
  intro:"Pick an email, then choose how you asked: “just ask” or “with a schema”. The checks run on the reply, in order: parse it, then check the required fields and their types.",
  notice:[
   "Choose “just ask” with Priya's email. The raw reply fails the first check, because of the code fence. With the fence removed it parses, but the third check fails: customer and city are missing.",
   "Choose “with a schema” with Sam's email. Every check passes, and the quantity is null, which the schema allows. Your code still has to decide what to do with that.",
   "Edit the reply in the text box to add a trailing comma, or delete a required field, and watch which check fails and why. Each failure is explained in plain words, with the parser's own message under it."
  ]
 },
 example:{
  title:"Check the values after the shape",
  intro:"The three replies below are the ones we recorded with a schema, put on one line each. They are plain JSON, so nothing needs removing first. The code reads them and checks one business rule: a quantity must be a whole number from 1 to 100.",
  rows:[
   {code:"import json",note:"The standard library is enough for this."},
   {code:"replies = {\n    'Priya': '{\"customer\": \"Priya\", \"city\": \"Leeds\", \"items\": [{\"product\": \"blue mug\", \"quantity\": 3}, {\"product\": \"teapot\", \"quantity\": 1}], \"deadline\": \"Friday\"}',\n    'Tom': '{\"customer\": \"Tom Okafor\", \"city\": \"Cardiff\", \"items\": [{\"product\": \"teapot\", \"quantity\": 2}], \"deadline\": null}',\n    'Sam': '{\"customer\": \"Sam\", \"city\": null, \"items\": [{\"product\": \"mugs\", \"quantity\": null}], \"deadline\": null}',\n}",note:"The three schema replies, one line each. The values are the recorded ones. Sam's email gave no quantity, so the model wrote null, which the schema allows."},
   {code:"def check(order):\n    for item in order['items']:\n        q = item['quantity']\n        if q is None:\n            return 'quantity missing, ask the customer'\n        if not isinstance(q, int) or not 1 <= q <= 100:\n            return 'quantity out of range, ask the customer'\n    return 'ok'",note:"The business rule. A missing or odd quantity is never guessed. The code asks the customer instead."},
   {code:"for name, reply in replies.items():\n    print(name, check(json.loads(reply)))",note:"Prints `Priya ok`, then `Tom ok`, then `Sam quantity missing, ask the customer`. Sam's line is the one your program acts on."}
  ],
  after:"The parser confirmed the shape. The rule confirmed the value. Keep both steps, because the model can satisfy the first and still fail the second."
 },
 fit:{
  text:"Use a schema whenever your code reads the reply. Keep it small, and expect null wherever the source doesn't answer the question.",
  use:[
   "Pulling fields out of emails, forms and notes for a system to store",
   "Extracting a few typed values, such as names, dates and quantities",
   "Any reply your code parses, where a missing field should show up clearly"
  ],
  avoid:[
   "Deep, large schemas. Every extra field is one more thing the model can get wrong.",
   "Trusting the shape alone. A correct shape can still hold a wrong value.",
   "Assuming a reply is complete. A reply cut off at the token limit may not parse at all."
  ],
  next:[
   {title:"Streaming answers",why:"A streamed JSON reply can only be checked once the whole reply has arrived."},
   {title:"Letting the model use tools",why:"A tool request is also structured output, so the same shape and value checks apply."}
  ]
 },
 check:[
  {q:"Priya's reply fails `json.loads` in a plain request, but the JSON inside looks valid. What is the most likely cause?",options:[
   {t:"The model cannot write valid JSON at all, even when asked",why:"With the fence removed, two of the three replies parsed. The model can write JSON. The problem was the wrapping around it."},
   {t:"The reply is wrapped in a Markdown code fence around the JSON",right:true,why:"A parser reads from the first character, and backticks are not JSON. Your code has to strip the fence, or the schema has to prevent it."},
   {t:"The field names are wrong for your system and your parser's rules",why:"The names matter, but they don't cause a parse error. The fence is what stops the parser."}
  ],see:"try"},
  {q:"With a schema, all three replies parse and have the same fields. Which point still stands?",options:[
   {t:"Your code still has to check values, such as quantity ranges",right:true,why:"A schema guarantees the shape of the reply, not that its values are true. Sam's quantity came back as null, and something in your code must decide what happens next."},
   {t:"The values are guaranteed to be correct now, so no checks are needed",why:"A schema fixes the shape. A quantity can still be wrong, so your code should check values such as ranges."},
   {t:"The schema makes the model read the email more carefully",why:"A schema limits the shape of the output. It doesn't change how the model reads the email."}
  ],see:"example"}
 ],
 deeper:{
  paras:[
   "A schema is turned into rules for the output. At each step the model chooses the next token, and any token that would break the schema is removed from the choices. This is called constrained decoding, or guided generation. The paper below describes one way to do it efficiently. It makes the shape reliable, and it does not make the content true.",
   "Allow null for any field the source doesn't answer. Without it, the model must invent a value, which is the failure you were trying to avoid. In our recording, Tom's email gave no deadline, and the reply with a schema had null for it. That prompt also told the model to use null for anything the email doesn't say. Sam's email gave no city, and the reply wrote null there too.",
   "Handle the failures that remain. A reply can still be cut off by the token limit before the closing brace. A value can be valid JSON and still wrong. Parsing is the first check your code makes, not the last."
  ],
  sources:[
   {title:"Ollama: structured outputs",url:"https://docs.ollama.com/capabilities/structured-outputs"},
   {title:"Efficient guided generation for large language models",url:"https://arxiv.org/abs/2307.09702"}
  ]
 },
 recap:"A schema makes the reply the right shape, so the parser can read it. Your code still checks the values, and decides what to do when the email doesn't say."
}
