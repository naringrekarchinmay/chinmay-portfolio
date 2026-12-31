window.LESSON={
 id:"first-call",
 title:"Your first call and the system prompt",
 minutes:7,
 lede:"A model answers only from the messages you send it. Your first call is where you decide what those messages say.",
 problem:[
  "Suppose you put a chatbot on a café's website. A customer asks, “Are you open on Sunday?” The model was trained on a lot of text, but it has never seen this café's opening hours. In our test, with no instructions at all, it said it was available 24/7.",
  "You fix that by telling the model who it is and what it knows. In a chat model you do this with messages. Each one has a role. The system message holds the instructions and the facts. The user message holds what the customer typed. An assistant message holds something the model said earlier.",
  "Every later technique in this chapter, from examples to tools, is built on this one call. So it is worth seeing exactly what goes in and what comes back."
 ],
 watch:{
  title:"Watch one question go to the model",
  caps:[
   "Your code builds a list of messages, and each one has a role. That list is the whole input to the model.",
   "The system message sets the job and holds the café's facts. The user message is the customer's question. The model reads both and nothing else.",
   "The reply comes back with the text and a count of tokens: 96 went in and 22 came out. Tokens are the units a model reads and writes, and on a paid service they set the cost.",
   "The model keeps nothing between calls. To continue the chat, your code sends the whole list again with the new message added at the end."
  ]
 },
 try:{
  title:"Choose what the model is told",
  intro:"Pick a question, then turn the system prompt on or off. You will see the recorded reply and the messages your code sent.",
  notice:[
   "Ask “Are you open on Sunday?” with the system prompt off. The model says it is available 24/7, which tells the customer nothing about the café.",
   "Turn the system prompt on and ask the same question. The reply now says the café is closed on Sundays. Ask about Saturday and it gives the closing time, 15:00.",
   "Ask for a poem about taxes with the system prompt on. The model declines, but it mentions questions about “hours and menu”. The prompt never mentions a menu, so the reply goes beyond what it was given."
  ]
 },
 example:{
  title:"Build the messages and read the reply",
  intro:"Nothing below calls the model. The reply is one we recorded, and the code builds the messages and reads the answer. To call the model live, send the same messages as JSON to `http://localhost:11434/api/chat` while Ollama is running.",
  rows:[
   {code:"import json\n\nSYSTEM = \"You are the assistant for Luma Café. Opening hours: Monday to Friday 7:30 to 17:00, Saturday 9:00 to 15:00, closed Sunday. Only answer questions about the café. If asked about anything else, say you can only help with the café. Keep answers to two sentences.\"",note:"The system message. Its text sets the job and holds the facts the model needs."},
   {code:"messages = [\n    {'role': 'system', 'content': SYSTEM},\n    {'role': 'user', 'content': 'Are you open on Sunday?'},\n]",note:"A list of messages, each with a `role`. The whole list is sent with every request."},
   {code:"reply = '{\"model\": \"qwen3.5:9b\", \"message\": {\"role\": \"assistant\", \"content\": \"No, Luma Café is closed on Sundays. We are only open from Monday to Friday and Saturday.\"}, \"done\": true, \"done_reason\": \"stop\", \"prompt_eval_count\": 96, \"eval_count\": 22}'",note:"A reply we recorded, in the shape Ollama's `/api/chat` returns. Some fields are left out here."},
   {code:"data = json.loads(reply)\nprint(data['message']['content'])",note:"Prints `No, Luma Café is closed on Sundays. We are only open from Monday to Friday and Saturday.`"},
   {code:"print(data['done_reason'])",note:"Prints `stop`, which means the model finished its answer. The value to watch for is `length`: the reply ran out of room and was cut off."},
   {code:"print(data['prompt_eval_count'] + data['eval_count'], 'tokens in total')",note:"Prints `118 tokens in total`. 96 went in and 22 came out. Output is usually priced higher than input, which the cost lesson covers."}
  ],
  after:"The model never sees your code, only the messages. What it sends back is text, and your code decides what to do with it."
 },
 fit:{
  text:"Use a first call when a model must answer in a particular job, using facts you supply. The system message is where the job and the facts go.",
  use:[
   "Answering from your own facts, such as hours, prices and policies",
   "Keeping the model to one topic, such as your product only",
   "Continuing a chat by sending the full history with each call"
  ],
  avoid:[
   "Treating the system prompt as a lock. It is strong guidance, and a determined user can still get around it.",
   "Assuming the model knows today's facts. It knows its training and whatever you send in the messages.",
   "Ignoring `done_reason`. A reply that stops at the length limit is cut off, not finished."
  ],
  next:[
   {title:"Teaching by example",why:"A few worked examples can show a format or style that is hard to describe."},
   {title:"Getting reliable JSON",why:"A reply you need to read with code has to have a fixed shape."}
  ]
 },
 check:[
  {q:"A customer's chat is 10 messages long. What does the model see when you send the eleventh?",options:[
   {t:"Only the new message, because the model remembers the earlier ones",why:"The model keeps nothing between calls. Your code has to send the earlier messages again."},
   {t:"The whole list you send, with the system message and past turns",right:true,why:"That list is the whole input for the call. Leave a turn out and the model has no record of it."},
   {t:"Only the system message, because it sets the model's behaviour most",why:"The system message is one part of the list. The customer's earlier turns are sent too, so the model can follow the chat."}
  ],see:"watch"},
  {q:"The reply's `done_reason` is `length` instead of `stop`. What does that tell you?",options:[
   {t:"The reply hit the token limit and was cut off early",right:true,why:"The model ran out of room before it finished. Your code should handle that, for example by asking for a shorter answer or allowing more tokens."},
   {t:"The model finished on its own, so the answer is complete",why:"`stop` is the value for a finished answer. `length` means the reply hit the token limit before it finished."},
   {t:"The model ignored the system prompt and broke its rules",why:"`done_reason` says how the reply ended, not whether it followed the instructions. Check the text for that."}
  ],see:"example"}
 ],
 deeper:{
  paras:[
   "The three roles are system, user and assistant. You write the system and user messages. Assistant messages hold what the model said earlier, which you save and send again so the model can see the chat so far.",
   "A system prompt is guidance, not a lock. In our recording the model declined the tax poem, which is what the prompt asked for. It also mentioned questions about hours and menu, though nobody had given it a menu. Test the prompt with odd questions before you trust it, and enforce anything that must never happen in your code, not in the prompt.",
   "Token counts set the cost on a paid service. The model reads the whole list on every call, so the 96 tokens in cover everything you sent, the system message included. A long system prompt costs something on every single call, which is why the cost lesson counts it."
  ],
  sources:[
   {title:"Ollama API: generate a chat message",url:"https://docs.ollama.com/api/chat"}
  ]
 },
 recap:"Every call sends a list of messages, and the model keeps nothing between calls. The system message sets the job and holds the facts, and the reply tells you how it ended and what it cost."
}
