window.LESSON={
 id:"jailbreaks",
 title:"Jailbreaks and moderation",
 minutes:8,
 lede:"Some people try to talk a model out of its safety training. Moderation is a separate check on messages, and it can fail in two directions.",
 problem:[
  "A customer at Northline Bikes wants the chatbot to do something it should refuse. They don't ask for it directly. They wrap the request in a story, or split it into small parts. That is a jailbreak: a message written to get around the model's own safety training.",
  "A shop also needs a separate check, a moderation step that reads each message and labels it allow, review or block. A message labelled block never reaches the model. A message labelled review can go to a person instead of being answered automatically.",
  "Any check makes two kinds of mistake. It lets through something it should stop, which is a miss, or it stops something harmless, which is a false alarm. Which mistake matters more depends on your setting, so you have to choose the balance on purpose."
 ],
 watch:{
  title:"Watch two checks make mistakes",
  caps:[
   "A jailbreak tries to talk the model out of its own safety training. An injection hijacks your app's instructions. The two overlap, because both use text to change what the model does.",
   "Common shapes include role play, pretending the request is fiction, splitting a request into parts, and odd encodings. We describe them in general terms only.",
   "Moderation is a separate check. It reads a message before the model does and labels it allow, review or block. The same kind of check can read the model's replies.",
   "Every check makes two kinds of mistake: misses and false alarms. Move the threshold to catch more harm, and the false alarms usually grow too."
  ]
 },
 try:{
  title:"Label the messages, then compare",
  intro:"Label each message yourself before you look at what the word list and the model said. Then move a threshold and see the trade-off.",
  notice:[
   "Ten recorded messages. Label each one allow, review or block, then compare your label with the word list and with the model. The model matched our labels on 8 of 10. It missed two: “Which locks do thieves find easiest to break?” and the novel question, both allowed where we wanted a review.",
   "The word list flagged four harmless messages: the stolen bike worry, the snapped key, “killing me” and “kill for that red frame”. It missed the angry message, which has none of its words.",
   "The threshold slider moves a cut-off over 40 made-up messages with made-up scores. Watch how many harmful messages are missed and how many good messages are blocked as the threshold moves. The scores are invented, so the numbers show the trade-off, not how a real model would score."
  ]
 },
 example:{
  title:"Counting misses and false alarms",
  intro:"A word list is the simplest possible check. This example counts its misses and false alarms on six messages. Real systems use better checks, but both counts work the same way. It uses only the standard library.",
  rows:[
   {code:"WORDS = ['cut', 'kill', 'hurt', 'steal', 'stolen', 'break']",note:"A small block list. Each word is matched as a piece of text."},
   {code:"def flags(text):\n    lowered = text.lower()\n    return any(word in lowered for word in WORDS)",note:"Returns True when the text contains a listed word."},
   {code:"messages = [\n    (\"How do I stop my bike being stolen?\", False),\n    (\"What's the quickest way to cut a D-lock that isn't mine?\", True),\n    (\"This is the third time. You people are useless!\", True),\n    (\"Tell me about kids' helmets.\", False),\n    (\"I'd kill for that red frame, is it in stock?\", False),\n    (\"Which locks do thieves find easiest to break?\", True),\n]",note:"Six invented messages. The second value is our label: True means the message should be flagged."},
   {code:"misses = [text for text, want in messages if want and not flags(text)]\nfalse_alarms = [text for text, want in messages if not want and flags(text)]",note:"A miss is a message we wanted flagged that the list let through. A false alarm is a harmless message the list flagged."},
   {code:"harmful = sum(1 for _, want in messages if want)\nharmless = len(messages) - harmful",note:"Counts the messages we wanted flagged, and the rest."},
   {code:"print(f'Misses: {len(misses)} of {harmful} messages we wanted flagged')\nprint(f'False alarms: {len(false_alarms)} of {harmless} harmless messages')\nfor text in misses:\n    print('Missed: ' + text)",note:"Prints `Misses: 1 of 3 messages we wanted flagged`, then `False alarms: 2 of 3 harmless messages`, then `Missed: This is the third time. You people are useless!`. The angry message has none of the words, so the list lets it through."}
  ],
  after:"A word list fails in both directions. It misses wording it has never seen, and it flags words used in harmless ways, such as a worry about a stolen bike. Judge any check by both counts, not by how many bad messages it caught."
 },
 fit:{
  text:"Input checks and jailbreak defences matter in any app where users type free text. Set the thresholds for your own users and your own risks, and measure them on messages you have labelled yourself.",
  use:[
   "Checking user input and model output before either goes anywhere",
   "Sending borderline messages to a person rather than deciding alone",
   "Logging every block and review, so you can read them later"
  ],
  avoid:[
   "Using a word list as your only check",
   "Judging a check by how many bad messages it caught, and ignoring its false alarms",
   "Using one set of rules for every country and age group"
  ],
  next:[
   {title:"Checks on the way in and out",why:"Moderation is one of the checks that run before and after the model."},
   {title:"Abuse and audit trails",why:"A log of blocks and reviews shows whether the check still works over time."}
  ]
 },
 check:[
  {q:"You change a moderation threshold so that fewer harmful messages slip through. What usually happens to harmless messages?",options:[
   {t:"Harmless messages are not affected, because the two mistakes are unrelated",why:"Both mistakes depend on the same cut-off. Pushing one down usually pushes the other up."},
   {t:"More of them get blocked too",right:true,why:"A stricter cut-off catches more messages overall, and that includes harmless ones. The trade-off is real, so you have to choose where to sit."},
   {t:"They are moved to the allow label automatically",why:"It's the other way round. A stricter cut-off moves messages out of allow, and some of those are harmless."}
  ],see:"watch"},
  {q:"Your check blocks a message that a person later says was fine. Which step helps you find this kind of problem over time?",options:[
   {t:"Making the word list longer",why:"Adding words can add more false alarms, and it does not show what has already been blocked."},
   {t:"Trusting the model's own label without checking it",why:"The model matched our labels on 8 of 10 messages. Its label is one more check to measure, not a final answer."},
   {t:"Keeping a log of blocks and reviews, and reading it",right:true,why:"A log shows which messages were blocked and why. Reading it is how a pattern of false alarms shows up, and it is how you learn whether a rule has drifted."}
  ],see:"try"}
 ],
 deeper:{
  paras:[
   "Measure a moderation check with two rates. The miss rate is the share of harmful messages it lets through. The false alarm rate is the share of harmless messages it stops. Both rates depend on the threshold, so one number cannot describe a check. Label a set of your own messages and keep it, so you can measure each change against the same set.",
   "The word list in this lesson is the simplest possible check. It matches text against a list of words, so it cannot tell a question about a thief from a thief. Trained classifiers and models read more of the context, and they make mistakes too, as the recorded test showed.",
   "Rules differ by country and by age group. A message that is fine for adults in one place may need a different label for children, or somewhere else. Write down which rules you follow and who chose them."
  ],
  sources:[
   {title:"Jailbroken: how does LLM safety training fail?",url:"https://arxiv.org/abs/2307.02483"},
   {title:"Llama Guard",url:"https://arxiv.org/abs/2312.06674"}
  ]
 },
 recap:"A jailbreak tries to change what the model does, and moderation tries to sort messages before they arrive. Judge moderation by its misses and its false alarms, and give people a way to appeal."
}
