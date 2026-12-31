window.LESSON={
 id:"planning",
 title:"Planning and self-checking",
 minutes:8,
 lede:"Some jobs go wrong because a step ran too early. A written plan shows the order, and a real check shows whether a step worked.",
 problem:[
  "Imagine you are running a 2-hour bike repair class for 8 beginners next month. Reserving the bikes comes before the list of people is final. Ordering parts depends on the instructors being briefed. If an agent starts on the first thing it thinks of, it may order parts for a class whose bikes and instructors aren't confirmed yet.",
  "A plan is a list of steps with their order written down. You can read it before anything is done, and you can change it cheaply. Agents often plan, then act, then check their own work. The last part is the hard one. A model that writes a wrong answer can also write a confident note saying the answer is right.",
  "This lesson looks at both halves. A plan shows what should happen and in what order. A check tells you whether it did. The check is only as good as the signal behind it."
 ],
 watch:{
  title:"Watch a plan meet a check",
  caps:[
   "The goal has steps that depend on each other. The class can't start until the room and bikes are ready, and some parts can't be ordered until the instructors are briefed.",
   "The model plans first and writes a numbered list you can read. Its first step reserves the bikes before the list of people is final. That may be fine, or it may be a choice you want to question before anything is done.",
   "The model's job is a sentence of exactly 12 words. Asked to check its own sentence, it still missed in 3 of 4 tries. Looking again, on its own judgement, did not fix most of the mistakes.",
   "Code counts the words and reports the number after each try. Given that count, all 4 sentences reached 12 words, after 1 to 3 corrections each."
  ]
 },
 try:{
  title:"Try a sentence, then a bike class",
  intro:"Recorded replies from Qwen3.5 9B on the sentence task. The bike class and its dependencies are made up for this lesson.",
  notice:[
   "Choose one of the 4 sentences and one of the modes: first try, asked to check itself, or told the count. Use next and back to step through the tries. The word count on the page updates at each step, so you can see how far each try is from 12.",
   "Type your own sentence in the box to count its words. The count updates as you type. Its result doesn't come from the model.",
   "On the bike class board, tick the steps that are done. The board marks which steps are ready, meaning every step they depend on is ticked. The button called “instructor cancels” shows which steps have to be planned again."
  ]
 },
 example:{
  title:"Ordering the steps",
  intro:"A sorter from the standard library finds which steps can run together. The dependencies below are ours, made up for the bike class.",
  rows:[
   {code:"from graphlib import TopologicalSorter",note:"The standard library has a sorter for steps that depend on each other. It has been there since Python 3.9."},
   {code:"steps = {\n    'venue': set(),\n    'instructors': set(),\n    'order_parts': {'instructors'},\n    'lesson_plan': {'instructors'},\n    'emails': {'venue'},\n    'set_up': {'venue', 'order_parts'},\n}",note:"Each step is mapped to the steps it needs first. A step with an empty set needs nothing first. These dependencies are made up for the example, so change them to match your own plan."},
   {code:"ts = TopologicalSorter(steps)\nts.prepare()",note:"Checks the graph and gets it ready. If two steps needed each other in a loop, this would raise an error."},
   {code:"batch = 1\nwhile ts.is_active():\n    ready = list(ts.get_ready())\n    print(f'batch {batch}: {\", \".join(sorted(ready))}')\n    ts.done(*ready)\n    batch += 1",note:"Each batch holds the steps whose needs are all finished, so they can run together. Once a batch is done, the next one becomes ready. Prints `batch 1: instructors, venue`, `batch 2: emails, lesson_plan, order_parts` and `batch 3: set_up`."},
   {code:"print(len(steps), 'steps in', batch - 1, 'batches')",note:"Prints `6 steps in 3 batches`. Steps in the same batch don't depend on each other, so they can run in parallel."}
  ],
  after:"The sorter doesn't judge whether the plan is wise. It only shows what can run together, given the needs you wrote down. If a need is missing from the dictionary, the sorter can't know about it."
 },
 fit:{
  text:"Plan first when steps depend on each other, or when a step is costly to undo, such as paying for parts. A plan is only useful while it is allowed to change.",
  use:[
   "Jobs with steps that depend on each other, where the order matters",
   "Work where a mistake would be costly, so a person should read the plan first",
   "Long jobs, where a written list shows what is done and what is left"
  ],
  avoid:[
   "Plans for one-step questions. The list costs more than the answer",
   "Relying on the model to check its own answer, with nothing outside it to check against",
   "Keeping a plan fixed when facts change. Update it, or it will keep sending people to the wrong step"
  ],
  next:[
   {title:"Memory",why:"A plan helps within one job. Memory is how facts carry over to the next one."},
   {title:"Asking a human first",why:"A step that spends money or sends a message can wait for a person to say yes."}
  ]
 },
 check:[
  {q:"The model's self-check still missed the 12-word target in 3 of 4 tries. What should you add?",options:[
   {t:"A longer prompt that asks the model to be more careful",why:"That asks the same model to judge its own output again. Our recording shows that asking it to check itself did not fix most of the mistakes."},
   {t:"An outside check, such as code that counts the words",right:true,why:"Code gives an exact count, so the model checks against a fact rather than its own sense of the sentence. All 4 sentences reached 12 within three corrections."},
   {t:"Trusting the first try, since the model sounds sure of it",why:"The first tries were all wrong. None of the four had 12 words, so confidence was no guide."}
  ],see:"watch"},
  {q:"On the bike class board, the instructors cancel. Which steps have to be planned again?",options:[
   {t:"Only the instructors step, since the other steps don't depend on it",why:"Two steps depend on the instructors directly, and a third depends on one of them. Removing the first step alone would leave those three planned around a briefing that won't happen."},
   {t:"Every step, because a change anywhere means starting again",why:"The venue and the confirmation emails don't depend on the instructors. Starting again would throw away work that still holds."},
   {t:"The order, the lesson plan and the room set-up",right:true,why:"The order and the lesson plan both need the instructors, and the room set-up waits on the order. The venue and the emails don't depend on the instructors, so they can stay as planned."}
  ],see:"try"}
 ],
 deeper:{
  paras:[
   "Planning pays off when steps depend on each other and when a step is hard to undo. A reader who sees the whole list can spot a bad order before any money is spent. A plan is still a guess about what will happen, so it has to change when the facts change. A plan that nobody updates can keep people working on a step that no longer makes sense.",
   "Reflection is the name for an agent looking back at its own output and trying again. It works best when the look-back has a real signal: a test that fails, a count, or a search that finds nothing. Without one, the model checks its work with the same sense of the sentence that produced the mistake. The recording shows the gap. Asking the model to check its sentence fixed one of the four. Counting the words with code fixed all four in the end. The comparison isn't quite even: the self-check got one go, and the count was given up to three times. After a single correction the count had also fixed only one. What the count adds is a way to know that a sentence is still wrong, and when to stop.",
   "Limit the rounds. A loop that plans, acts and reflects can go on for a long time if nothing stops it. Set a maximum number of rounds, and decide in advance what happens when the limit is reached: stop, ask a person, or report what is still open."
  ],
  sources:[
   {title:"Reflexion",url:"https://arxiv.org/abs/2303.11366"},
   {title:"Large language models cannot self-correct reasoning yet",url:"https://arxiv.org/abs/2310.01798"}
  ]
 },
 recap:"Plan when steps depend on each other, and keep the plan open to change. Let the model check its work against something real, such as a count, a test or a search result, and set a limit on how many rounds it gets."
}
