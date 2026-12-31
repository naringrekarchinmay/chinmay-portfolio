window.LESSON={
 id:"agent-jobs",
 title:"Long-running agent jobs",
 minutes:8,
 lede:"A research agent can work for 20 minutes. If a deploy or a crash stops it, the job should resume rather than start over, and nobody should get the same email twice.",
 problem:[
  "Web requests are built to finish in seconds. A research agent that reads sources, checks them and writes a report can take 20 minutes. Something will interrupt it: a deploy, a crash, a timeout in a server between the user and your code. When that happens in the middle of a single request, the work is lost and the user has to start again.",
  "The usual fix is a **queue**, a list of jobs that workers take one at a time. The web app adds the job to the queue and answers at once with a job id. A worker takes the job and saves its progress after every step. If the worker dies, the job is still on the list, and another worker can pick it up from the last saved step.",
  "That fix brings a second problem. A step that is safe to repeat, such as reading a web page, is harmless to run twice. A step that sends an email is not. This lesson covers both halves: resuming the work, and making each step safe to run again."
 ],
 watch:{
  title:"Watch a job survive a restart",
  caps:[
   "A research agent runs for 20 minutes. That is far longer than a web request, so it cannot run inside one and must be handled as a job.",
   "The job goes onto a queue. A worker takes it and saves progress after each step, so the job's place is recorded as it goes.",
   "A deploy or a crash stops the worker. Another worker picks the job up from the last saved step, so the finished work is not done again.",
   "The person sees live progress while the job runs, and can cancel it. The app can read the job's state at any time."
  ]
 },
 try:{
  title:"Break the workers on purpose",
  intro:"Six jobs share two workers. The timings are made up, and the panel is a simulation. Use the buttons and the two toggles, then read the three totals.",
  notice:[
   "The panel opens with both switches off and worker 1 already killed once, 13 minutes into its job. That cost 13 minutes and 3 repeated steps, and one customer got the email twice.",
   "Turn on saved progress. The panel replays the same history, so the totals drop at once, to 3 minutes and 1 repeated step. The email still goes out twice, because the worker died after sending it and before saving that step. Then add your own trouble with “Kill worker 1”, “Kill worker 2”, “Deploy” and “Cancel a job”.",
   "Turn on safe-to-repeat tools and the second email disappears, even though the step still runs again. The two switches do different jobs: one saves time, the other stops double effects."
  ]
 },
 example:{
  title:"Send an email once, even if it runs twice",
  intro:"The store and the outbox below are plain Python stand-ins for a database table and a mail service. The idea is the key check, and the example runs as it is.",
  rows:[
   {code:"store = set()\noutbox = []",note:"A stand-in for a database table that remembers which sends have happened, and for the outbox the emails go into."},
   {code:"def send_email(key, to, body):\n    if key in store:\n        return 'skipped'\n    store.add(key)\n    outbox.append((to, body))\n    return 'sent'",note:"Sends an email only if its key is new. The key names the job and the step, so a retry of that step uses the same key."},
   {code:"first = send_email('job42-step7', 'ana@example.com', 'Your report is ready.')\nsecond = send_email('job42-step7', 'ana@example.com', 'Your report is ready.')\nprint(first, second)",note:"The same step runs twice, as it would after a crash. Prints `sent skipped`. The second call finds the key and does nothing."},
   {code:"print('emails sent:', len(outbox))",note:"Prints `emails sent: 1`. One email went out, even though the step ran twice."}
  ],
  after:"Without the key check, the same code would send the email twice. The worker still restarts, and the step still runs, but the effect happens once. One gap is left: a crash between storing the key and sending would lose the email. If the mail service accepts a key of its own, pass it along, so that a retry is safe on both sides."
 },
 fit:{
  text:"Put any work that takes longer than a web request on a queue. Save progress after each step, and make each step safe to run twice. Keep the direct request for quick answers.",
  use:[
   "Research, report and batch jobs that take minutes or hours",
   "Saved progress after each step, so a crash costs one step rather than the whole job",
   "Live progress and cancel, so the person can see and stop their own work"
  ],
  avoid:[
   "Running a 20 minute agent inside a web request, where a timeout or a deploy ends it",
   "Retrying a step that sends emails, charges money or deletes files, unless a key stops the second run",
   "Letting one customer's jobs fill every worker. Give each customer a fair share."
  ],
  next:[
   {title:"Slow work in the background",why:"This is the backend version of the same queue and worker idea, with more detail on the queue itself."},
   {title:"Surviving a crash",why:"Agents need saved state to continue after a failure, and this shows how to keep it."}
  ]
 },
 check:[
  {q:"A worker dies halfway through a 20 minute job. What does saved progress change?",options:[
   {t:"Only the work since the last saved step is lost",right:true,why:"Each finished step is recorded, so the next worker can skip what is already done."},
   {t:"The job is cancelled automatically, so nothing runs twice",why:"Cancelling throws the work away. Saved progress exists to avoid that loss."},
   {t:"The customer has to submit the job again from the beginning",why:"Starting again repeats the finished work, which saved progress is meant to prevent."}
  ],see:"watch"},
  {q:"A job retries after a timeout and its email step runs a second time. Why does the key given to send_email matter?",options:[
   {t:"It makes the email arrive faster",why:"The key does not affect speed. It records which step has already been done."},
   {t:"It stops the job from timing out",why:"A key does not change how long a job runs. It only stops the same step from taking effect twice."},
   {t:"It makes the second call do nothing",right:true,why:"The key is stored with the first send, so a retry that uses the same key is recognised and does nothing."}
  ],see:"example"}
 ],
 deeper:{
  paras:[
   "A **visibility timeout** hides a job from other workers for a set time after one of them takes it. While the worker is healthy, it sends a **heartbeat**, a short signal that says it is still working, and the timeout restarts. If the heartbeats stop, the timeout runs out and the job is offered to another worker. The timeout has to be comfortably longer than the gap between heartbeats, or a slow but working worker will lose its job to another one.",
   "Long jobs are often built as stages: gather sources, read them, write a draft, check it. Each stage passes its output to the next through a queue, so a slow stage builds up a backlog without blocking the stages before it. Priority and fairness matter too. One customer who submits 500 jobs should not push every other customer's job to the back of the line. Give each customer a share of the workers. Set a limit on time and money for each job, so one runaway agent cannot run up the bill.",
   "Durable execution systems such as Temporal take the saved-progress idea further. They record the steps of a workflow and resume it from that record after a failure, so the code carries on where it stopped."
  ],
  sources:[
   {title:"Temporal: durable execution",url:"https://docs.temporal.io/temporal"},
   {title:"Amazon SQS: visibility timeout",url:"https://docs.aws.amazon.com/AWSSimpleQueueService/latest/SQSDeveloperGuide/sqs-visibility-timeout.html"}
  ]
 },
 recap:"Put long agent jobs on a queue and save progress after each step, so a restart resumes the work. Make each step safe to run twice, because a restart can make some of them run twice."
}
