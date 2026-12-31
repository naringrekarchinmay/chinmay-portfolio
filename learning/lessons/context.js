window.LESSON={
 id:"context",
 title:"Choosing what the model sees",
 minutes:8,
 lede:"A model answers from the text you put in front of it. What you leave out, and how you label what remains, can decide whether the answer is right.",
 problem:[
  "A support bot gets one question: “I bought a plain mug and it was delivered 20 days ago. Can I get a refund, and do I get the shipping back?” The company's files hold eight notes. Two of them are refund policies, and they disagree. The model only knows what you send, so the answer depends on which notes you choose.",
  "In our recording, the same question got different answers from different sets of notes. Sending all eight without titles gave a yes, which is wrong. Adding titles and dates gave the right answer: no refund, and shipping is not returned. Keeping only the current policy also gave the right answer, using about a third of the tokens.",
  "Choosing, labelling and trimming what goes in is the work this lesson calls context engineering. More text is not automatically better, and a stale copy of a policy can lead the model to the wrong answer."
 ],
 watch:{
  title:"Watch the answer change with the notes",
  caps:[
   "Eight notes and one question. Most notes have nothing to do with refunds, but two are refund policies, and they disagree.",
   "Send all eight without titles. Nothing marks which policy is current. The reply quotes the current 14 day limit, yet still says yes, which is wrong.",
   "Add titles and dates, and the reply is right: no refund, and shipping is not refunded. The set costs 307 tokens.",
   "Keep only the current policy, and the reply is still right, with 105 tokens. The other notes were not needed for this question."
  ]
 },
 try:{
  title:"Choose the notes and see what the model would have",
  intro:"Tick the notes you want to send, and choose whether titles and dates are included. The panel shows which facts the model would have, warnings about the set, and an estimate of tokens. Each of the five recorded set-ups also has a button that loads its recorded reply.",
  notice:[
   "Tick all eight notes and leave titles off. The panel warns that two refund policies disagree, and the recorded reply says yes.",
   "Keep all eight and turn titles on. The reply is right, and the set costs 307 tokens. The warning about the two policies stays, because both are still in the set.",
   "Tick only the current policy, and the warning goes. The recorded reply is right, at 105 tokens. Keep only the March 2024 policy instead, with titles still on, and the panel warns that the current policy is missing. The recorded reply says yes, including shipping."
  ]
 },
 example:{
  title:"Pick the notes and fit them in a budget",
  intro:"Nothing below calls the model. The eight notes are the ones from the test. The code picks the notes that share words with the question, keeps only the newest note of each topic, and fills a budget of 40 words. Words stand in for tokens here. A real build would count tokens with the tokenizer of the model it uses.",
  rows:[
   {code:"notes = [\n    {'title': 'Refund policy, March 2024', 'topic': 'refund policy', 'date': '2024-03', 'text': 'Refunds are available within 30 days of purchase. Shipping is refunded too.'},\n    {'title': 'Refund policy, October 2026', 'topic': 'refund policy', 'date': '2026-10', 'text': 'Refunds are available within 14 days of delivery. Shipping is not refunded. Personalised mugs cannot be returned.'},\n    {'title': 'Glaze care guide', 'topic': 'glaze care guide', 'date': None, 'text': 'Hand wash glazed mugs in warm water. Do not use abrasive pads. The matte glaze can mark if stacked wet.'},\n    {'title': 'Warehouse rota', 'topic': 'warehouse rota', 'date': None, 'text': 'Mondays: Aisha and Ben. Tuesdays: Carol. Wednesdays: Ben and Dai. Deliveries are booked in before noon.'},\n    {'title': 'Wholesale terms', 'topic': 'wholesale terms', 'date': None, 'text': 'Wholesale customers ordering 50 or more units have 60 days to return unsold stock in original boxes.'},\n    {'title': 'Holiday hours', 'topic': 'holiday hours', 'date': None, 'text': 'The shop closes from 24 December to 1 January. Orders placed then ship from 2 January.'},\n    {'title': 'Gift card terms', 'topic': 'gift card terms', 'date': None, 'text': 'Gift cards last 24 months from purchase and cannot be exchanged for cash.'},\n    {'title': 'Shipping times', 'topic': 'shipping times', 'date': None, 'text': 'UK orders arrive in 2 to 4 working days. Overseas orders take 7 to 14 days.'},\n]",note:"The eight notes from the test. Only the two refund policies have dates, so only they are compared by date."},
   {code:"question = 'I bought a plain mug and it was delivered 20 days ago. Can I get a refund, and do I get the shipping back?'\nSTOP = {'the', 'and', 'you', 'can', 'get', 'was', 'back', 'ago', 'bought', 'days', 'with', 'from', 'that', 'this', 'your', 'have', 'does', 'plain', 'delivered'}",note:"The customer's question, and a few common words to ignore when matching."},
   {code:"def words(text):\n    return {w.strip('.,?!').rstrip('s')[:5] for w in text.lower().split() if len(w) > 3 and w not in STOP}\n\ndef overlap(note):\n    return len(words(question) & words(note['title'] + ' ' + note['text']))",note:"Word overlap is a crude match. Words are cut to a short stem, so `refunds` and `refunded` both count as `refun`."},
   {code:"newest = {}\nfor n in notes:\n    if n['topic'] not in newest or (n['date'] or '') > (newest[n['topic']]['date'] or ''):\n        newest[n['topic']] = n\nranked = sorted((n for n in newest.values() if overlap(n) > 0), key=overlap, reverse=True)",note:"Keeps one note per topic, the newest, so the March 2024 policy drops out. Then ranks the rest by overlap with the question."},
   {code:"BUDGET = 40\nchosen, used = [], 0\nfor n in ranked:\n    size = len(n['title'].split()) + len(n['text'].split())\n    if used + size <= BUDGET:\n        chosen.append(n)\n        used += size\nprint([n['title'] for n in chosen], used, 'words')",note:"Adds notes in rank order until the budget is full. Prints `['Refund policy, October 2026', 'Shipping times'] 39 words`."}
  ],
  after:"Every choice the code makes can be checked by reading its output. A long list pasted in whole gives you nothing to check."
 },
 fit:{
  text:"Give the model the facts that answer the question, with labels that say which fact is current. More context is not better by default.",
  use:[
   "Policies, prices and guides that change, each labelled with a date",
   "Documents the question depends on, chosen by relevance first",
   "Keeping instructions and tool descriptions short, as well as the documents"
  ],
  avoid:[
   "Sending every file in a folder because it might help",
   "Leaving stale copies in the set, such as an old policy next to a new one",
   "Assuming a bigger window fixes a bad set. In the recording, a full set with no titles gave the wrong answer."
  ],
  next:[
   {title:"Reusing work: KV and prompt caching",why:"A stable start to the context can be reused, which lowers the cost of a long prompt."},
   {title:"Long tasks in a small window",why:"When a task needs more than fits, you must decide what to keep and what to drop."}
  ]
 },
 check:[
  {q:"The model said yes, but the current policy says no. Both policies were in the set, without titles. What is the most likely cause?",options:[
   {t:"The model cannot read more than one note at a time in one request",why:"In the recording, the same model answered correctly when titles were added or when only the current policy was sent. It can read several notes at once."},
   {t:"The old policy was in the set, and nothing said which was current",right:true,why:"Two policies that disagree, with no titles or dates, make a muddled answer more likely. Adding titles and dates, or dropping the old note, fixed the answer in our recording."},
   {t:"The question was too long for the model to take in fully",why:"The question was the same in every run. What changed between the runs was the set of notes."}
  ],see:"watch"},
  {q:"Your bot has room for about 40 words of notes. What is the best use of that room?",options:[
   {t:"Pick the notes that bear on the question and label each one",right:true,why:"That is what the example does. The current policy is chosen, the stale copy is dropped, and each note keeps a label the model can use."},
   {t:"Fill the room with every note in the file, so nothing is missed",why:"Padding pushes out the notes that matter. In the recording, extra notes did not improve the answer."},
   {t:"Keep only the newest note, whatever the question is asked",why:"The newest note may have nothing to do with the question. Choosing by the question matters as much as choosing by date."}
  ],see:"example"}
 ],
 deeper:{
  paras:[
   "Context engineering means choosing, labelling, ordering and trimming everything the model sees: its instructions, its tools, the documents, and the history of the chat. The model reads all of it on every call. That costs tokens, and it means a fact can be present but still lead to a wrong answer. Where a fact sits in a long input can matter too. The paper on lost-in-the-middle below studies this for long contexts.",
   "Labels do real work. A title and a date tell the model which of two similar notes to trust. In our test, adding titles and dates cost 49 more tokens, 307 against 258, and changed the answer from yes to no.",
   "Measure the set against questions whose answers you already know, and remove stale copies before you trim anything else. The example keeps the newest note of each topic and then fills a fixed budget. It counts words, not tokens, so read its numbers as a rough guide. The test itself is small: one question and five sets of notes, from one model on one laptop."
  ],
  sources:[
   {title:"Lost in the middle: how language models use long contexts",url:"https://arxiv.org/abs/2307.03172"},
   {title:"Effective context engineering for AI agents",url:"https://www.anthropic.com/engineering/effective-context-engineering-for-ai-agents"}
  ]
 },
 recap:"The model answers from what you send. Choose the notes that bear on the question, remove stale copies, and label each one with its title and date."
}
