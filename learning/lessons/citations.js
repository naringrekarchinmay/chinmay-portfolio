window.LESSON={
 id:"citations",
 title:"Answers you can check",
 minutes:7,
 lede:"An answer that points to a source after each claim is easier to trust, and easier to catch when it is wrong.",
 problem:[
  "A staff member asks how long they have to bring a bike back. The reply gives a number of days with no source at all. The reader cannot tell whether that number comes from the 2023 policy or the 2026 one, or whether the model made it up. The reply sounds certain, which makes the gap harder to notice.",
  "The fix is to number the notes sent to the model, ask it to put the number after each fact, and then check those numbers in code. A citation shows where a claim is said to come from. It does not prove the claim is true, so a reader still has to open the note.",
  "The checks catch some mistakes and miss others. A note number that does not exist is easy to find. A changed figure is easy to find when the new figure isn't in the cited note. A swapped citation on a sentence with no figure can get through."
 ],
 watch:{
  title:"Watch a citation get checked",
  caps:[
   "An answer with no source has to be taken on trust. The reader cannot tell which policy a claim comes from, or whether it is current.",
   "The notes are numbered in the prompt, and the model is asked to put the number after each fact. In our recorded replies the citations look like [1] and [2], and they point to the first and second note sent.",
   "The reader can open the note that a number points to, and compare the sentence with the passage it came from.",
   "Your code checks that each number exists, and that each figure in the sentence appears in the cited note. A second check can ask the model whether the note supports the sentence, at the cost of another model call."
  ]
 },
 try:{
  title:"Break a cited answer",
  intro:"The recorded answer comes first. The break buttons change it in the page, and the page labels each change as edited by us.",
  notice:[
   "Click a citation to highlight its note. In the recorded answer, the 50 km rule cites note [1], the returns policy, and the gift card rule cites note [2].",
   "Use “point to a note that does not exist” and “change 50 km to 80 km”. The first is flagged as a missing note. The second is flagged because note 1 says 50, not 80, although the note number itself is fine.",
   "Use “swap the two citations”. The figure check flags the 50 km sentence, because note 2 has no 50. The gift card sentence has no figure, so that check has nothing to compare, and a reader has to open the note to be sure."
  ]
 },
 example:{
  title:"Check the numbers in code",
  intro:"The check runs on the recorded answer and on three broken copies of it. It is a simple check, and the example shows what it misses.",
  rows:[
   {code:"import re\nnotes = {\n    1: 'Bikes can be returned within 30 days if they have been ridden for less than 50 km. The customer needs the receipt.',\n    2: 'Gift cards last 24 months and cannot be swapped for cash. Lost cards can be replaced with the receipt.',\n}",note:"The first two notes sent with the question. Note 1 is the returns policy and note 2 is the gift card note."},
   {code:"def check(answer, notes):\n    problems = []\n    for sentence in re.split(r'(?<=\\.)\\s+', answer):\n        cites = [int(n) for n in re.findall(r'\\[(\\d+)\\]', sentence)]\n        numbers = re.findall(r'\\d+', re.sub(r'\\[\\d+\\]', '', sentence))\n        for n in cites:\n            if n not in notes:\n                problems.append(f'note {n} does not exist')\n                continue\n            for x in numbers:\n                if x not in re.findall(r'\\d+', notes[n]):\n                    problems.append(f'number {x} is not in note {n}')\n    return problems or ['no problems found']",note:"Splits the answer into sentences, reads each citation, and checks that the note exists and that every figure in the sentence appears in it."},
   {code:"answer = 'No, you cannot return the bike because it was ridden for more than 50 km [1]. A lost gift card can be replaced if you have the receipt [2].'",note:"The recorded answer, word for word."},
   {code:"print(check(answer, notes))",note:"Prints `['no problems found']`. The recorded answer passes both checks."},
   {code:"print(check(answer.replace('50', '80'), notes))",note:"Prints `['number 80 is not in note 1']`. The figure was changed, and the check finds it."},
   {code:"print(check(answer.replace('[2].', '[1].'), notes))",note:"Prints `['no problems found']`. The gift card sentence has no figure, so the wrong citation passes. Only a reader comparing the note would catch it."},
   {code:"print(check(answer.replace('[1]', '[5]'), notes))",note:"Prints `['note 5 does not exist']`. A made-up note number is easy to catch."}
  ],
  after:"The check is only as good as its rules. It cannot tell whether a note supports a sentence, so a second check or a human reader is still needed."
 },
 fit:{
  text:"Citations help wherever a reader needs to check an answer: policies, contracts, support replies and internal guides. They also make an error easier to trace back to its source.",
  use:[
   "Policies, prices and rules, where an old version can cause real harm",
   "Answers a staff member will act on without asking again",
   "Anything a customer may dispute, so the source can be shown"
  ],
  avoid:[
   "Trusting a citation number without opening the note",
   "Treating a citation as proof. It only shows where a claim is said to come from.",
   "Stopping at one check. Code can test numbers and note numbers, but not whether the note supports the sentence."
  ],
  next:[
   {title:"Scoring a RAG answer",why:"Checking citations is one part of scoring an answer. The rest looks at whether the answer is right and complete."},
   {title:"Using a model as the judge",why:"A second model can ask whether a note supports a sentence, and its own mistakes need testing too."}
  ]
 },
 check:[
  {q:"The checks pass a reply in which the gift card sentence cites note 1 instead of note 2. Why?",options:[
   {t:"That sentence has no figure, so there is nothing to compare",right:true,why:"The figure check compares numbers in a sentence with the cited note. With no figure, a wrong note passes unless someone reads it."},
   {t:"The check only looks at the first citation in the whole reply",why:"The example checks every citation in every sentence. The gap is in what it compares, not in how far it reads."},
   {t:"A citation to the wrong note is always caught by the note number",why:"Note 1 exists, so the existence check passes. Only a reader comparing the words can see that note 1 is about returns."}
  ],see:"example"},
  {q:"A reply cites note 7, but only two notes were sent. What should your code do?",options:[
   {t:"Ignore it, since the sentence may still be correct and useful",why:"The sentence may be correct, but the citation is not evidence for it. The reader cannot check it, so the reply should be flagged."},
   {t:"Replace 7 with the closest note number and show the reply as is",why:"Guessing a note number invents a source. That is worse than showing the reader that no source exists."},
   {t:"Flag the reply, since the citation names a note never sent",right:true,why:"A citation to something that was not sent cannot be checked. Flagging it lets a person or a retry deal with the problem."}
  ],see:"try"}
 ],
 deeper:{
  paras:[
   "The model writes the citation, so it can go wrong in the same ways as any other text. A citation can point at a real note that does not back the sentence. Our recorded reply for the bike return question cites both the 2023 policy and the 2026 policy in the same answer. Old notes stay in the store until someone removes them, so a check on the number alone will not tell you which note is current.",
   "A stronger check compares meaning, not words. A second model can read the sentence and the note and say whether the note supports it. That judge can also be wrong, so test it on cases where you already know the answer before you trust it.",
   "Show the reader the passage, not only a title. A title such as “Returns policy (old)” says less than the sentence the answer came from, and the passage shows which version the claim depends on."
  ],
  sources:[
   {title:"Enabling large language models to generate text with citations",url:"https://arxiv.org/abs/2305.14627"}
  ]
 },
 recap:"Number the notes you send, ask for a number after each fact, and check the numbers in code. A passing check means the citation is well formed, not that the claim is true, so someone still has to read the note."
}
