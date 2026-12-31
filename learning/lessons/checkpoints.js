window.LESSON={
 id:"checkpoints",
 title:"Surviving a crash",
 minutes:8,
 lede:"A long job can crash halfway through. Saving progress lets it carry on, and one extra detail stops a finished payment from being made twice.",
 problem:[
  "A booking agent searches for a train, chooses one, pays, emails the confirmation and adds the trip to a calendar. That is five steps. Partway through, the process crashes. Nothing in the logic was wrong. The machine restarted, the network dropped, or a deploy replaced the program.",
  "If nothing was saved, the program has no record of what finished. Starting from the beginning sounds safe. It isn't. The payment may already have gone through, so the restart pays again. A crash doesn't undo the steps that finished.",
  "Checkpoints save progress as the job goes, so a restart can skip what is done. There is still one small window between a step doing its work and the program saving that it did. Making a crash in that window harmless takes one more idea."
 ],
 watch:{
  title:"Watch a booking survive a crash",
  caps:[
   "The booking has five steps: search, choose, pay, email and add to calendar. The process crashes after step 3 with nothing saved. Starting again would search, choose and pay a second time.",
   "After each step, the program saves a checkpoint. A checkpoint records which steps have finished and what comes next, so a crash can't wipe out that progress.",
   "On restart, the program loads the last checkpoint and carries on from step 4. Steps 1 to 3 are not repeated, so the payment happens once.",
   "The gap: the process crashes after paying but before the checkpoint is saved. On restart, the program can't tell that the payment was made. An idempotency key is a code sent with the payment. If the same key arrives again, the provider can treat the second request as a repeat, so it does no harm."
  ]
 },
 try:{
  title:"Crash the booking and restart it",
  intro:"A simulation with invented steps. It shows what each setting does, not how a real payment provider behaves.",
  notice:[
   "Choose the step where the crash happens, and whether the crash comes before or after that step is saved. Then use run and restart. The timeline shows each attempt, the steps it ran, and where it crashed.",
   "Turn checkpoints on or off, and keys on or off. After each run, the panel updates the payments made and the steps repeated. In this simulation, keys apply only to the payment step.",
   "Try the same crash during the payment, before saving, with keys off and then with keys on. Compare how many payments are made in each case."
  ]
 },
 example:{
  title:"A runner with a checkpoint",
  intro:"The store is a dictionary that lives in this program. A real store would be a database or a file on disk.",
  rows:[
   {code:"STEPS = ['search', 'choose', 'pay', 'email', 'calendar']",note:"The five steps of the booking, in order."},
   {code:"class Crash(Exception):\n    pass",note:"A made-up error that stands in for a crash, such as a power cut."},
   {code:"def run(store, crash_at=None):\n    for step in STEPS:\n        if step in store['done']:\n            continue\n        print('ran', step)\n        if step == crash_at:\n            raise Crash(step)\n        store['done'].append(step)",note:"Skips the steps the store has already saved, and prints each step as it runs. The crash happens after the step has run but before it is saved. That is the gap from the watch."},
   {code:"store = {'done': []}\ntry:\n    run(store, crash_at='pay')\nexcept Crash as crash:\n    print('crashed during', crash)",note:"The first attempt crashes during the payment. Prints `ran search`, `ran choose`, `ran pay`, then `crashed during pay`."},
   {code:"run(store)",note:"The second attempt skips search and choose, which were saved, and runs the rest. Prints `ran pay`, `ran email` and `ran calendar`. The payment ran in both attempts, because it was never saved the first time."},
   {code:"print('steps saved:', store['done'])",note:"Prints `steps saved: ['search', 'choose', 'pay', 'email', 'calendar']`. Each step is saved once, but the payment still ran twice."}
  ],
  after:"Checkpoints here cover the steps that finished. Nothing in this program stops the payment from being made twice. An idempotency key does that: it is sent with the payment, so the provider can recognise a repeat and avoid charging again."
 },
 fit:{
  text:"Save progress in any job long enough to crash partway, such as several calls, slow steps, or steps that cost money. Save the inputs, the results and what comes next. Don't save live objects such as open connections, because they don't survive a restart.",
  use:[
   "Jobs with several steps that each take time or cost money",
   "Steps that may wait for a person's approval before the job continues",
   "Runs you may want to replay later, to find out what went wrong"
  ],
  avoid:[
   "Saving progress without a key on any step that moves money or sends a message. A repeat can then do the work twice",
   "Retrying every error in the same way. A brief fault can be retried, but a wrong argument goes back to the model and a missing permission needs a person",
   "Running without a limit. A job that keeps failing should stop and report what happened"
  ],
  next:[
   {title:"Asking a human first",why:"A pause for approval is a checkpoint with a person at the other end."},
   {title:"Long-running agent jobs",why:"Jobs that run for hours need the same saving, plus a way to watch them as they go."}
  ]
 },
 check:[
  {q:"The payment goes through, and then the process crashes before the checkpoint is saved. Which fix stops a second charge?",options:[
   {t:"Save a checkpoint after every step, including the payment",why:"The gap sits between the payment and its checkpoint. A checkpoint can't be saved in the moment the crash happens, so a repeat is still possible."},
   {t:"Send an idempotency key with the payment, so a repeat does no harm",right:true,why:"The provider sees the same key again and can return the first result instead of charging twice. The simulation shows the same crash with keys off and on."},
   {t:"Start the whole booking again and skip the payment if it looks done",why:"The program can't see whether the payment went through, so “looks done” is a guess. Starting again also repeats the search and the choice."}
  ],see:"try"},
  {q:"In the example, the second attempt skips search and choose, but runs pay again. Why?",options:[
   {t:"The store only keeps saved steps, so an unsaved step reruns",right:true,why:"Search and choose were saved, so they are skipped. Pay ran before its save, so it is missing from the store and runs again."},
   {t:"On restart, every step is skipped, so nothing runs twice",why:"Then nothing would finish after a crash. The restart only skips the steps the store has saved."},
   {t:"The payment is safe because it comes after the search step",why:"The order of steps doesn't protect a payment. Only a saved record, or a key the provider can match, stops a repeat."}
  ],see:"example"}
 ],
 deeper:{
  paras:[
   "Save inputs, results and the next step. Live objects such as open connections and running threads don't survive a restart, so a checkpoint holds plain data: what was asked, what came back, and which step is next. On restart, the program rebuilds what it needs from that data.",
   "Errors need different handling. A brief fault, such as a timeout, is often worth a retry, within a limit. A wrong argument should go back to the model, so it can correct the request. A missing permission needs a person, because retrying won't create it. Set a limit on attempts for all three, so a job that keeps failing stops and reports what it could not do.",
   "An idempotency key only works if the service checks it and both attempts send the same one. So make the key from the booking number, or save it before paying. Checkpoints also allow two other things. A saved state can wait for a person's approval, even for days, and then carry on. And a record of each step makes a failed run easier to replay and debug. Workflow tools such as LangGraph's persistence and Temporal save this kind of state for you, so you don't have to design the store yourself."
  ],
  sources:[
   {title:"LangGraph: persistence",url:"https://docs.langchain.com/oss/python/langgraph/persistence"},
   {title:"Temporal: workflows",url:"https://docs.temporal.io/workflows"}
  ]
 },
 recap:"Save the inputs, the results and the next step after each step, so a restart carries on from where it stopped. For any step that moves money or sends a message, add an idempotency key so a repeat does no harm."
}
