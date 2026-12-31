window.LESSON={
 id:"cost",
 title:"What a request costs",
 minutes:7,
 lede:"A model is billed for the tokens it reads and the tokens it writes. A single chat looks cheap, and a busy service can make it expensive.",
 problem:[
  "A café's chatbot answers a customer in a sentence or two. One answer costs very little, which makes it easy to forget how the total grows. A busy day can mean thousands of chats, each with several turns.",
  "Every request has two meters. One counts the tokens you send in, and the other counts the tokens the model writes out. Output usually costs more per token, so both matter.",
  "The first meter grows over a chat. Each turn sends the whole history again. In our recording, the first turn sent 99 tokens and the eighth sent 464."
 ],
 watch:{
  title:"Watch a chat get more expensive",
  caps:[
   "A request has two meters: tokens sent in and tokens written out. Output usually costs more per token, so both count.",
   "In a real café chat, tokens in rise each turn, from 99 to 464, because the earlier turns are sent again with each new question.",
   "Turn 8 alone sends 464 tokens. Across all eight turns, the chat sends 2,225 tokens in and writes 281 out.",
   "Multiply that by users and by days, and one small number becomes a budget. Change the settings and see which meter moves."
  ]
 },
 try:{
  title:"Set your own chat and watch the bill",
  intro:"Move the sliders to describe a chat of your own. The cost per chat, the cost per month, the share caused by resending the history, and the tokens in for each turn all update together. The prices are made up, so the cost is in example units.",
  notice:[
   "Raise the system prompt tokens. Every turn sends the system prompt again, so the extra cost appears on every turn, not only the first.",
   "Turn on “keep only the last 6 turns”. The tokens in for each turn stop climbing after turn 6, and the share caused by resending history goes down.",
   "Increase chats per day. The chats per day slider uses a log scale, so each step is a multiple. The cost per month grows by the same multiple."
  ]
 },
 example:{
  title:"Price the recorded chat",
  intro:"The turns below are from the recorded café chat. Each pair is the tokens in and the tokens out for one turn. The prices are example prices, chosen so the sums are easy. They are not any provider's price.",
  rows:[
   {code:"turns = [(99, 37), (150, 21), (190, 28), (236, 43), (301, 44), (364, 40), (421, 24), (464, 44)]",note:"The tokens in and out for each of the 8 recorded turns."},
   {code:"PRICE_IN = 2.00 / 1_000_000\nPRICE_OUT = 10.00 / 1_000_000",note:"Example prices, chosen for easy sums: 2.00 per million tokens in, 10.00 per million out."},
   {code:"tokens_in = sum(i for i, _ in turns)\ntokens_out = sum(o for _, o in turns)\nprint(tokens_in, tokens_out)",note:"Prints `2225 281`. The eight turns sent 2,225 tokens in and wrote 281 out."},
   {code:"cost = tokens_in * PRICE_IN + tokens_out * PRICE_OUT\nprint(round(cost, 5))",note:"Prints `0.00726`. That is the cost of one chat of this length, in example units."},
   {code:"print(f\"{cost * 10_000:.2f}\")",note:"Prints `72.60`. That is 10,000 chats of this length, in example units."},
   {code:"print(turns[-1][0])",note:"Prints `464`. The last turn sends 464 tokens in, because it carries the whole history with it."}
  ],
  after:"The bill is a sum over every request. Halving the history, or the reply length, lowers one meter directly."
 },
 fit:{
  text:"Estimate the cost before you build, using realistic chat lengths. Then limit what you send and what the model may write.",
  use:[
   "Setting a maximum reply length, so one answer cannot run on",
   "Capping how much history you resend, such as the last few turns",
   "Setting an alert on spend, so a surprise shows up early"
  ],
  avoid:[
   "Working out the cost from one request. Multiply by turns, users and days.",
   "Keeping a long system prompt you no longer need. It is sent on every call.",
   "Forgetting thinking tokens. They usually count as output, so a reasoning model can cost more even when the visible answer is short."
  ],
  next:[
   {title:"Reusing work: KV and prompt caching",why:"Caching lowers the price of a start the model has already read, at many providers."},
   {title:"Choosing what the model sees",why:"Choosing what goes into the context is the main way to lower the input meter."}
  ]
 },
 check:[
  {q:"Why does the tokens-in figure rise from turn to turn in a chat?",options:[
   {t:"The model charges more per token for longer conversations",why:"The price per token was the same on every turn here. What grows is how much text your code sends each time."},
   {t:"Each turn sends the earlier turns again, so the input grows",right:true,why:"The model keeps nothing between calls. Your code sends the whole history each time, which is why the figure went from 99 to 464 in the recording."},
   {t:"The answers get longer each turn, so the input gets longer too",why:"In the recording the answers stayed between 21 and 44 tokens. The growth comes from the history being sent again."}
  ],see:"watch"},
  {q:"A system prompt is 1,000 tokens long and every chat has eight turns. Where does its cost show up?",options:[
   {t:"On every turn, since the system prompt is sent again each time",right:true,why:"Each request sends the system prompt again, so it adds to every turn. Multiplied by turns and chats per day, a long prompt can be a large share of the bill."},
   {t:"Only on the first turn, because the model keeps it afterwards",why:"The model keeps nothing between calls. Without a cache, the system prompt is sent in full every time."},
   {t:"Nowhere, because the system prompt is free to send each time",why:"Prompt tokens are the input meter. The system prompt is part of what you send, so it counts."}
  ],see:"try"}
 ],
 deeper:{
  paras:[
   "The arithmetic is simple. For turn t, the tokens in are the system prompt, plus the user messages so far, plus the answers so far. Each new turn adds the new question and the last answer to every later request. Keeping only the last few turns caps that growth. The cost is that the model no longer sees the older turns.",
   "Three controls keep the bill in hand. A maximum reply length limits the tokens out. A cap on how much history you resend limits the tokens in. An alert on daily spend tells you when the numbers move. Many providers also charge less for a start they have already read, which is what caching is for, so a long, unchanging system prompt can be cheaper than it looks. Check the live price page of the service you use before you trust any figure.",
   "Thinking tokens usually count as output. A reasoning model can therefore cost more per reply than its visible answer suggests. Measure this on your own chats before you choose a model for a busy service."
  ],
  sources:[
   {title:"OpenAI API pricing",url:"https://openai.com/api/pricing/"},
   {title:"Claude pricing",url:"https://claude.com/pricing"}
  ]
 },
 recap:"Each request is billed on the tokens it sends and the tokens it writes. A chat resends its history every turn, so a long chat costs much more than its first reply."
}
