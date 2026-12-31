window.LESSON={
 id:"multi-agent",
 title:"Several agents together",
 minutes:8,
 lede:"Splitting a job between agents can finish it sooner. It also means more briefing, more reading of results, and more to check at the end.",
 problem:[
  "One agent that has to read a lot before it can write anything fills its window. By the end, the early results are far back in the history, and the agent may stop paying attention to them. Splitting the job so that each part gets its own clean window is one possible fix.",
  "Splitting costs something. Every helper needs a brief that says what to do, and every result has to come back and be joined. Whether the split pays off depends on how much of the job can run at the same time.",
  "The split in the watch step is a real recording. A lead agent was asked to break a job into parts. The job was about buying an entry-level e-bike, and the lead returned three parts for helpers to work on at the same time."
 ],
 watch:{
  title:"Watch one agent become three",
  caps:[
   "One agent does the whole job in one window. Each search and each result goes into the same history, and the history grows with every step.",
   "A lead agent splits the job into three parts, as in the recorded split. The three workers run at the same time, and each starts with a clean window and only its own brief.",
   "The lead gathers the three results and joins them. Overlaps and gaps show up at this point: one part repeats another, or nothing covers a question that matters.",
   "A handoff works differently. The conversation itself passes to a specialist, such as from the front desk to the repairs team, and the specialist carries on from there."
  ]
 },
 try:{
  title:"Count the time and the tokens",
  intro:"A simulation with made-up numbers. The arithmetic is real, and the settings are yours to change.",
  notice:[
   "Move “workers” from 1 to 8 and “share of the work that can be split” from 0% to 100%. With the share at 0%, extra workers save no time, because the work can't be shared. The team still has to be briefed and its results joined, so it is never faster, it is slower by however long the join takes, and it uses more tokens.",
   "Raise “tokens to brief each worker” and “minutes to join results”. The bars show the team's total time and tokens next to one agent doing the same work, and the chart shows the time for 1 to 8 workers. The work's own tokens stay the same, so the extra tokens are the briefs and the results sent back.",
   "Then choose what passes to the specialist in a handoff: “summary only”, “full chat” or “structured note”. The panel lists which of four facts the specialist has. The facts are made up: a customer's name, a bike model, a squeal from the rear brake, and a Friday deadline."
  ]
 },
 example:{
  title:"Three workers and a join",
  intro:"The workers here are fake. Each returns one line. In a real system, each would call a model with its own clean window and its own brief.",
  rows:[
   {code:`from concurrent.futures import ThreadPoolExecutor`,note:"The thread pool from the standard library, so the workers can run at the same time."},
   {code:`def worker(part):
    return part + ": done"`,note:"A fake worker. A real one would call a model with a brief of its own."},
   {code:`parts = ["Market research", "Financial breakdown", "Purchasing checklist"]`,note:"The three parts, with shorter names than the recorded split."},
   {code:`with ThreadPoolExecutor(max_workers=3) as pool:
    results = list(pool.map(worker, parts))`,note:"Runs the three workers at the same time and waits for all of them."},
   {code:`for line in results:
    print(line)`,note:"The join. Prints `Market research: done`, `Financial breakdown: done` and `Purchasing checklist: done`, one per line, in the order of the parts list."}
  ],
  after:"The join is where you check the work. Here it is a list in order. In a real job, the lead has to notice where the results overlap and where they leave gaps."
 },
 fit:{
  text:"Use several agents when the parts are independent and each part has a lot to read. Keep one agent when the parts depend on each other, because one writer keeps the story straight.",
  use:[
   "Research across several separate sources at once",
   "Parts of a job that do not depend on each other",
   "Jobs too large to fit in one agent's window"
  ],
  avoid:[
   "Splitting a short job. The briefs and the join can cost more than the split saves.",
   "Several writers on one document, where their parts clash.",
   "Handing off a conversation without checking what the specialist was told."
  ],
  next:[
   {title:"Grading an agent",why:"A team of agents is harder to judge than one agent, so you need checks on the whole path."},
   {title:"Surviving a crash",why:"A job with several workers has more parts that can fail part way, so each result needs saving."}
  ]
 },
 check:[
  {q:"A job cannot be split at all. What do extra workers do to the total time?",options:[
   {t:"The total time drops in step with the number of workers",why:"That holds only when the work can be shared. Here none of it can, so the workers have nothing to share."},
   {t:"Nothing gets faster, and joining the results adds time",right:true,why:"With no part that can be shared, the work still happens in one piece, and the lead still has to join what comes back."},
   {t:"Each worker finishes faster, so the total time drops a little",why:"The job is finished only when the lead has joined every result. Quick workers can't shorten work that cannot be split."}
  ],see:"try"},
  {q:"Why should the brief for each worker say what shape the answer should take?",options:[
   {t:"So the lead can join the results without guessing",right:true,why:"If each worker returns its answer in a different shape, the lead has to untangle them before it can compare or join them."},
   {t:"So the worker writes a longer, more detailed answer",why:"Length is not the aim. The point is that the answers fit together when they come back."},
   {t:"So the worker can leave out the goal to save space",why:"The goal still belongs in the brief. The shape of the answer is added to it, not put in its place."}
  ],see:"watch"}
 ],
 deeper:{
  paras:[
   "Work can be split in two ways. Parallel workers each take a separate part at the same time, and a lead joins them. A handoff passes the conversation along, so only one agent is active at a time. The simulation above models parallel workers only. Its arithmetic is simple: the share that can be split is divided among the workers, the rest is done in one piece, and the join takes its own minutes.",
   "Tokens behave differently from time. In the simulation, the tokens the work itself needs stay the same, whoever does the work. The extra cost comes from the briefs, from the results each worker sends back, and from the lead reading them. So a team can finish sooner and still use more tokens in total.",
   "Most of the design effort goes into the brief. Give each worker a goal, its limits (what it may and may not touch), and the shape of the answer it should return. Without limits, two workers may cover the same ground. Without a shape, the lead spends its effort reading and sorting, instead of checking."
  ],
  sources:[
   {title:"How we built our multi-agent research system",url:"https://www.anthropic.com/engineering/multi-agent-research-system"}
  ]
 },
 recap:"Several agents help when the parts are independent and the reading is heavy. They cost more tokens in total and add a join where mistakes show up, so start with one agent."
}
