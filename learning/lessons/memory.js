window.LESSON={
 id:"memory",
 title:"Memory",
 minutes:8,
 lede:"A model doesn't remember you. Whatever it seems to know about you has been sent to it again, or looked up and put into the prompt.",
 problem:[
  "Lena runs a bike workshop. In one chat she tells an assistant that she runs the workshop on Tuesdays and Thursdays, and that she likes short answers in metric units. Later, in a new chat, she asks what pressure her city tyres need. Unless something carried over, the new chat knows none of this.",
  "Memory is the word for whatever carries over. Some of it lasts only inside one chat, because the earlier messages are sent again each time. Some of it is kept between chats, in a store your program looks after. The second kind needs decisions about what to keep, and those decisions are where most of the trouble starts.",
  "Keep too little and the user has to repeat themselves. Keep the wrong things and the assistant acts on facts that are out of date or were never true."
 ],
 watch:{
  title:"Watch what carries over between chats",
  caps:[
   "Inside one chat, memory is the messages themselves. Each new message is sent along with the ones before it, so the model can refer back to what was said.",
   "A new chat starts empty. Nothing from the last chat comes along unless something was stored.",
   "After a chat, the model picks out the facts worth keeping and the program stores them. From Lena's chat, that gave four facts, and the rain was left out.",
   "In the next chat, the program looks up what is relevant and adds it to the prompt before the model sees the question. The model only knows what was stored and then found."
  ]
 },
 try:{
  title:"Choose what to remember",
  intro:"Lena's chat is invented. The four facts and the replies were recorded from Qwen3.5 9B.",
  notice:[
   "The editor shows the chat and the four facts the model picked out. Tick the facts you want stored, then ask the new question. The panel shows the prompt that would be sent with that question.",
   "Recorded replies exist only for “no memory” and “all four facts”. For any other choice, the panel shows the prompt and says that no reply was recorded.",
   "Use the conflict test, which is made up. It starts from a message saying “I've moved to Mondays”. Choose keep both, replace, or keep with dates, and see what the lookup returns for a question about her workshop days. The “forget me” button clears everything that was stored."
  ]
 },
 example:{
  title:"A small memory store",
  intro:"A dictionary stands in for the store, and word overlap stands in for the lookup. Both are simple on purpose.",
  rows:[
   {code:"store = {}",note:"Each key holds one fact. A real system would use a database or a file, but the idea is the same."},
   {code:"def remember(key, text):\n    store[key] = text",note:"Storing under a key that already exists replaces the old text. A new fact can overwrite an old one without leaving two copies behind."},
   {code:"def search(query):\n    words = set(query.lower().split())\n    scored = []\n    for text in store.values():\n        overlap = len(words & set(text.lower().split()))\n        if overlap:\n            scored.append((overlap, text))\n    return [text for overlap, text in sorted(scored, reverse=True)]",note:"Counts the words that the query and each fact share, and returns the facts that share at least one. This search only counts shared words. Real systems can search in better ways."},
   {code:"remember('style', 'User prefers short answers')\nremember('units', 'User prefers metric units')\nprint(search('answers'))",note:"Prints `['User prefers short answers']`. Only the style fact shares a word with the query."},
   {code:"remember('style', 'User prefers long answers')\nprint(search('answers'))\nprint(len(store))",note:"The same key is replaced, so the lookup now returns the new text. Prints `['User prefers long answers']`, then `2`, because there are still two keys."}
  ],
  after:"The store has no idea whether a fact is true. It keeps what the program gave it and returns what matches. So the choice of what to store is the part that needs the most care."
 },
 fit:{
  text:"Memory helps when the same facts keep coming back: a preference, a schedule, a decision. Store the facts a person would expect the assistant to remember, and let them see and delete each one.",
  use:[
   "Stable preferences, such as units or how long answers should be",
   "Decisions that were made and shouldn't have to be made again",
   "Facts that were hard to find and would be slow to look up again"
  ],
  avoid:[
   "Secrets and passwords. A stored secret is one more place where it can leak",
   "Guesses. Once written down, a guess looks like a fact the next time it is read",
   "Text from outside, such as a web page or an email, copied straight into memory. It can plant a false fact that later chats then rely on"
  ],
  next:[
   {title:"Long tasks in a small window",why:"Memory carries facts between chats. Compaction deals with the length of one long chat."},
   {title:"Surviving a crash",why:"Stored progress is what lets a long job carry on after something fails."}
  ]
 },
 check:[
  {q:"Memory gave a short answer in metric units, yet it still assumed a car. What best explains this?",options:[
   {t:"The model forgot the stored facts as soon as it read them",why:"The facts were found and added to the prompt. The gap is in what was stored, not in whether it was used."},
   {t:"The stored note only said “workshops”, with no vehicle type",right:true,why:"The stored fact didn't say bike. With nothing about bikes to go on, the answer assumed the usual case, a car."},
   {t:"The metric units fact pushed the answer towards cars",why:"The units fact only sets the measurements. It says nothing about the type of vehicle, so it doesn't explain the car."}
  ],see:"try"},
  {q:"Two facts disagree: Tuesdays and Thursdays, then Mondays. What helps the lookup pick the current one?",options:[
   {t:"Keep both with no dates, since the newest one is usually listed last",why:"The code example sorts by how many words match, not by when a fact was added. Either fact can come first, so the lookup may give the old one."},
   {t:"Never store anything that might change",why:"Many facts about a person do change. Refusing to store them means the assistant can't learn that you moved."},
   {t:"A date on each fact, so the program can tell which one is newer",right:true,why:"With a date, the program can prefer the newer fact. Without one, the lookup has only the words to go on, and both facts can match a question about workshop days."}
  ],see:"try"}
 ],
 deeper:{
  paras:[
   "Short-term memory is the chat itself. The model reads the whole conversation again on each turn, so it can refer back to what you said earlier. Long-term memory is a store the program keeps across chats. The program looks up a few facts and adds them to the prompt. The lookup decides what the model sees, so a missing or wrong fact looks, from the outside, like forgetting.",
   "Looking facts up is a search step, with the same risks as any search. A stored fact that doesn't match the question is never shown. Two facts that both match can pull the answer in opposite directions. Good stores keep each fact short, date it, and let a person review it. When a person deletes a fact, it should disappear from the store, not just from the screen.",
   "The MemGPT paper treats the model's context a little like an operating system's memory. A small, fast part holds what is needed now, and a larger store holds the rest, which is brought in when it's needed. The paper is in the sources for anyone who wants the full design."
  ],
  sources:[
   {title:"MemGPT: towards LLMs as operating systems",url:"https://arxiv.org/abs/2310.08560"}
  ]
 },
 recap:"Inside a chat, the model sees the earlier messages again each time. Across chats, it only knows what was stored and then looked up. Store few facts, date them, and let people see and delete them."
}
