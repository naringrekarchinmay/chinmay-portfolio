window.LESSON={
 id:"error-analysis",
 title:"Read your failures first",
 minutes:7,
 lede:"A score such as 19 of 20 can hide what went wrong. Read the failures before you build anything that measures them.",
 problem:[
  "The handbook assistant from the last chapter answers questions about Northline Bikes, an invented shop, from its handbook. A customer asks, “How long do I have to return a bike?” The reply sounds sure of itself. Is it right? That depends on which note the model saw and whether it used that note well.",
  "We asked 20 questions with two prompts. The automatic check passed 18 answers for the first prompt and 19 for the second. Those totals say nothing about which questions failed or why. When we read the answers ourselves, we passed 18 for each prompt.",
  "So the first job is reading. Look at the answers that failed, write down in plain words what went wrong, and group the failures. The groups show what to fix first."
 ],
 watch:{
  title:"Watch a score hide the failures",
  caps:[
   "The automatic check said 19 of 20 for the second prompt, and our own reading said 18. A score like that is a summary. It doesn't say which questions failed, or why.",
   "Read each failing answer and write one plain sentence on what went wrong. The first prompt, for example, listed the 2023 rule and the 2026 rule and never picked one.",
   "Group the failures by kind and count each group. Across both prompts, the search missed the theft note, one answer listed two policies, and one ignored a note it had. The search group is the largest, with two entries, because the same question failed under both prompts.",
   "Fix the biggest group first, which here means the search, since no change to the prompt can bring back a note that was never found. Keep these questions as a test set, sometimes called a golden set."
  ]
 },
 try:{
  title:"Be the reviewer",
  intro:"Eight answers from the two prompts. Judge each one before you see ours.",
  notice:[
   "Choose pass or fail for each answer. For a fail, choose a kind of failure: retrieval, ignored a note, or two policies. Our verdict and the automatic check’s verdict appear only after you choose.",
   "Move through the eight answers with previous and next. Find the answer where the automatic check and our verdict disagree, then read the notes the model saw.",
   "When you have judged all eight, the groups you made appear. Compare them with the count in the example below."
  ]
 },
 example:{
  title:"Count the failures",
  intro:"The four fails from the handbook run, each with the kind we gave it. The code counts them, biggest group first.",
  rows:[
   {code:"from collections import Counter",note:"A standard library tool that counts how often each item appears."},
   {code:"fails = [('v1', 1, 'two policies'), ('v1', 16, 'retrieval'), ('v2', 2, 'ignored a note'), ('v2', 16, 'retrieval')]",note:"Each failed answer as (prompt, question number, kind). These are our four fails."},
   {code:"groups = Counter(kind for _, _, kind in fails)",note:"Counts the fails in each kind."},
   {code:"for kind, count in groups.most_common():\n    print(kind, count)",note:"Prints `retrieval 2`, then `two policies 1` and `ignored a note 1`. The search group is the biggest because the same question failed under both prompts."}
  ],
  after:"Counting kinds is the first step toward a fix. It doesn't tell you how common a failure is in real use, because 20 questions is a small set."
 },
 fit:{
  text:"Read failures whenever an answer can go wrong in more than one way. It works before you have any metric, and it shows which metric you need.",
  use:[
   "Starting a new feature, before any score exists",
   "Explaining a drop in quality to the team, with real examples",
   "Building the first golden set from real questions"
  ],
  avoid:[
   "Trusting one score without reading any answers",
   "Arguing about each verdict without a written rule for what a pass means",
   "Building a metric before you know what goes wrong"
  ],
  next:[
   {title:"Using a model as the judge",why:"Once you know what to look for, a model can check many answers, if you check the model too."},
   {title:"Measuring retrieval",why:"Our biggest group was the search missing a note, and that lesson covers how to measure the search."}
  ]
 },
 check:[
  {q:"Our automatic check passed an answer that a person failed. What does that tell you?",options:[
   {t:"The answer must be right, since the check passed it",why:"A passing check is a test result, not proof. This check had only looked for a word such as “not”."},
   {t:"The check has a blind spot that reading exposed",right:true,why:"“The notes do not say.” passed because the check only looked for a word such as “not”. A person who read the notes saw that they did have the answer."},
   {t:"The question was unfair, so it should come out of the set",why:"Removing the question hides the failure instead of explaining it. The question is useful because it exposed a gap in the check."}
  ],see:"try"},
  {q:"Why read real cases before you build a metric?",options:[
   {t:"Bigger samples make the metric's numbers look more precise",why:"Looking precise isn't the same as measuring the right thing. A metric built too early can count something easy and miss what goes wrong."},
   {t:"Once a metric exists, reading the answers adds nothing new",why:"Reading takes time, and it still needs doing. The reading is what tells you which metric is worth building."},
   {t:"Real failures show what the metric should measure",right:true,why:"A metric built before reading can measure something easy to count rather than what goes wrong. Reading first points it at real failures."}
  ],see:"watch"}
 ],
 deeper:{
  paras:[
   "Start with 50 to 100 real cases before you build any metric. That is a rule of thumb, not a law. Reading that many answers shows you the failures that really happen, so the metric you build later has something real to measure.",
   "One person who knows the subject should own the verdict on each answer. If several people judge, the verdicts depend on who read them. Write down what a pass means, so the next reader applies the same rule.",
   "A golden set holds three things for each question: the question, what a good answer must contain, and where the answer is found. Our set holds the question, the note that answers it, and a pattern the answer should match. Include questions the assistant should refuse, such as a question the notes don't cover. Keep part of the set unseen, and use it only for the final check, so you don't tune the system to it."
  ],
  sources:[
   {title:"Your AI product needs evals",url:"https://hamel.dev/blog/posts/evals/"}
  ]
 },
 recap:"A score tells you how many failed. Reading the failures tells you why, and that decides what to fix first and what to measure."
}
