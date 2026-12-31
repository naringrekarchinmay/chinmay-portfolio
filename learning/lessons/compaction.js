window.LESSON={
 id:"compaction",
 title:"Long tasks in a small window",
 minutes:8,
 lede:"A chat can only hold so much. When it fills up, you can shorten it, but the shorter version keeps only what you thought to write down.",
 problem:[
  "A team is planning a trip. Nine people are going to Leeds in May, two of them use wheelchairs, and the total budget is set. One hotel has been ruled out for a reason, and the manager still has to approve the booking. After 14 messages, the chat is already long, and the trip isn't planned yet.",
  "Every new message is sent to the model along with the ones before it. The model has a fixed window, and when the chat fills that window, something has to go. Often the easiest choice is to drop the oldest messages, and that can remove a decision someone still needs.",
  "Compaction replaces old messages with a summary, and keeps the newest ones as they are. The hard part is writing a summary that keeps the right things."
 ],
 watch:{
  title:"Watch a chat outgrow its window",
  caps:[
   "The planning chat keeps growing. Every message is sent again with each new request, so the space left in the window keeps shrinking.",
   "Compaction replaces the old messages with one summary and keeps the latest messages as they are. The model reads the summary in place of the old chat.",
   "A careless summary can drop the hotel that was ruled out, and the reason with it. Without that, the agent may book the very hotel it was told to avoid.",
   "A better summary says what must survive: the goal, the numbers, the decisions and their reasons, what was ruled out, and what must not happen yet."
  ]
 },
 try:{
  title:"Compare three ways to shorten a chat",
  intro:"Recorded replies from Qwen3.5 9B. The 14-message chat is invented.",
  notice:[
   "Choose no compaction, one sentence, or keep-list. The panel shows the messages turning into the summary, with the tokens before and after. No answers were recorded for no compaction, so its questions are not marked.",
   "Each of the five questions shows the recorded answer, marked right or lost. Use the highlight to see where each lost fact sits in the original chat.",
   "Read the keep-list summary against the chat, line by line. Look for a currency nobody named, and for the word “Selected”. Then turn on “Show what the keep-list added”: the summary put a pound sign on all four amounts. The word “Selected” sits next to Station Lodge and Copper Pan, which is firmer than anything the user said."
  ]
 },
 example:{
  title:"A stand-in summariser",
  intro:"The real summary would come from a model. This stand-in keeps only lines with a number or the word “not”, so it is crude on purpose.",
  rows:[
   {code:"def summarise(messages):\n    keep = [m for m in messages if any(ch.isdigit() for ch in m) or ' not ' in f' {m} ']\n    return 'Summary: ' + ' | '.join(keep)",note:"Keeps the lines that have a digit or the word “not”, and joins them into one summary line."},
   {code:"def compact(messages, keep_last, summarise):\n    old, recent = messages[:-keep_last], messages[-keep_last:]\n    return [summarise(old)] + recent",note:"Replaces everything except the last few messages with one summary message, and keeps those last messages as they are."},
   {code:"chat = [\n    'Team trip for 9 people, 14 to 16 May.',\n    'Budget is 2,400 in total.',\n    'Near the station, step-free access is a must.',\n    'The Weaver is ruled out, its lift is not working until June.',\n    'Book nothing yet, I need Aisha to approve.',\n    'Minibus then, Dai will drive.',\n    'Copper Pan does vegan food.',\n]",note:"Seven invented messages in the style of the trip chat. Only the last two are kept word for word."},
   {code:"new = compact(chat, keep_last=2, summarise=summarise)\nprint(len(chat))\nprint(len(new))\nprint(new[0])",note:"Prints `7`, then `3`, then `Summary: Team trip for 9 people, 14 to 16 May. | Budget is 2,400 in total. | The Weaver is ruled out, its lift is not working until June.` The summary kept the budget and the Weaver, but dropped the step-free request and the wait for Aisha's approval, because those lines have no digit and no “not”."}
  ],
  after:"What a summary keeps depends entirely on what the summariser decides matters. So a summary needs checking, ideally against questions whose answers you already know."
 },
 fit:{
  text:"Compaction is for long chats and long jobs that are about to run out of room. Replacing old messages with a summary frees space, but only what the summary keeps is still available to the model.",
  use:[
   "Long planning or support chats where early decisions still matter later",
   "Jobs that run for hours and can write their progress down",
   "Chats you can test with questions, so you can see what the summary lost"
  ],
  avoid:[
   "Summaries you never check. A summary can drop a rule and add a detail nobody gave",
   "Compacting only when the window is already full, which leaves little room for the summary itself",
   "One-sentence summaries for anything with numbers, reasons or limits"
  ],
  next:[
   {title:"Surviving a crash",why:"Notes written to a file survive a restart, so an agent can read them back and carry on."},
   {title:"Several agents together",why:"A big side job can go to a helper with its own clean window, which returns only its result."}
  ]
 },
 check:[
  {q:"In our test, the one-sentence summary answered 2 of 5 questions and the keep-list answered all 5. What is the main lesson?",options:[
   {t:"Use the shortest summary you can, since it costs fewest tokens",why:"The one-sentence summary used 60 tokens and lost the budget and the hotel. The keep-list used 232 tokens and kept them. The aim is a summary that keeps what matters, not the smallest one."},
   {t:"Keep a must-survive list, then test the summary with questions",right:true,why:"Naming what must survive gave the summary a checklist. Testing with questions showed which facts were lost, and that a summary can read well and still fail."},
   {t:"Keep the full chat, since then nothing can ever be lost",why:"The full chat here is 279 tokens, and a real one keeps growing with each message. Compaction exists so a long job stays inside the window."}
  ],see:"watch"},
  {q:"The keep-list summary adds a pound sign to the budget. The chat only said 2,400. Why does that matter?",options:[
   {t:"A summary can invent details, and the agent may act on them",right:true,why:"The chat named no currency, but the summary turned the budget into pounds. A later step that pays or books would be working from a fact nobody gave."},
   {t:"It doesn't matter much, since 2,400 is still the same amount",why:"The amount is the same, but the currency is new. A later step might rely on it, and nobody in the chat agreed to it."},
   {t:"The model is trying to help, so the extra detail is harmless",why:"Being helpful isn't the same as being accurate. A detail that looks harmless can still shape a later booking."}
  ],see:"try"}
 ],
 deeper:{
  paras:[
   "Compaction is one tool among several. Writing notes to a file and reading them back works well when the notes are short and you choose what goes in them. Old tool results are often the bulkiest part of a chat, and they can usually be fetched again, so dropping them first is a sensible start. A big side job can go to a helper with its own window, which sends back only its result.",
   "The way to see what a summary lost is to test it. Write questions whose answers you already know, then ask them of each version of the chat. In our test, the one-sentence summary lost the hotel, the budget and the vegan count. A summary can read well and still fail that test. The keep-list kept all five facts, but at 232 tokens against 279 it saved little here. The saving grows when the chat being replaced is much longer.",
   "Compact before the window is full, not after. The summary is itself a model call, and that call needs room too, so waiting until the window is full leaves little space to work in."
  ],
  sources:[
   {title:"Effective context engineering for AI agents",url:"https://www.anthropic.com/engineering/effective-context-engineering-for-ai-agents"}
  ]
 },
 recap:"A shortened chat keeps only what the summary keeps. Say what must survive, such as the goal, numbers, decisions and reasons, and test the summary with questions before you trust it."
}
