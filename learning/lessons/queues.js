window.LESSON={
 id:"queues",
 title:"Slow work in the background",
 minutes:8,
 lede:"Some work takes too long for a web request to wait for. A queue lets the app accept the job at once and do the slow part in the background.",
 problem:[
  "A summary of a long PDF can take about 40 seconds. If the browser waits for the model inside the request, the connection stays open for all of that time. Many systems cut off requests that take too long, and 40 seconds may be over their limit.",
  "A queue fixes the waiting. The API saves a job, answers straight away, and a separate worker picks the job up and does the slow part. The browser can check progress later, or be told when the summary is ready."
 ],
 watch:{
  title:"Watch a job go through a queue",
  caps:[
   "A 40-second summary inside the request means the browser waits the whole time, and it may give up before the answer comes.",
   "Instead, the API stores a job and answers at once with 202 Accepted and a job id. The browser is free to do other things.",
   "A worker takes the job when it is free, does the slow work, and saves the result. The worker can be on another machine.",
   "The browser asks for the job's status, or is told when it is done. If a worker dies part way, the job goes back to the queue for another worker to take."
  ]
 },
 try:{
  title:"Add jobs and workers",
  intro:"This is a simulation over 30 minutes. Jobs arrive at random, from a seeded generator, so the same settings always give the same chart. No real model is called; each job takes the time you set. Worker use is jobs per minute times seconds per job, divided by 60 and by the number of workers.",
  notice:[
   "Start at 3 jobs a minute, 20 seconds a job and 2 workers. Worker use is 50%, and the queue stays short.",
   "Raise jobs a minute to 9. Worker use goes to 150%, the queue grows through the half hour, and the worst wait keeps climbing. At 100% or more, the queue never settles.",
   "Add workers until worker use is below 100%, then compare the average and worst wait with the first run. The queue levels off once the workers keep up."
  ]
 },
 example:{
  title:"One worker and three jobs",
  intro:"This uses Python's standard queue and one worker thread. The worker stands in for the slow summary, so the example runs in an instant. The output is the same every run because we wait for the worker to finish before printing.",
  rows:[
   {code:"import queue, threading\n\njobs = queue.Queue()\nstatus = {}",note:"A queue of job ids and a dictionary that holds each job's status. A real app would store this in a database."},
   {code:"def worker():\n    while True:\n        job_id = jobs.get()\n        if job_id is None:\n            jobs.task_done()\n            break\n        status[job_id] = 'done'  # stands in for the slow summary\n        jobs.task_done()",note:"The worker takes one job at a time. A `None` in the queue is the signal to stop."},
   {code:"for job_id in ['job-1', 'job-2', 'job-3']:\n    status[job_id] = 'queued'\n    jobs.put(job_id)\njobs.put(None)\n\nt = threading.Thread(target=worker)\nt.start()\nt.join()",note:"Each job is marked queued as it is added. The worker starts, works through the three jobs and stops."},
   {code:"print(status)",note:"Prints `{'job-1': 'done', 'job-2': 'done', 'job-3': 'done'}`. Every job has been processed."}
  ],
  after:"The status dictionary is what the browser would check. Here it is read after the worker has finished, so the answer is fixed. In a real app, the browser reads it while the worker is still running."
 },
 fit:{
  text:"Use a queue when the work takes longer than a request should wait, or when it can fail and need a retry. Summaries, batch imports and report builds all fit.",
  use:[
   "Summaries and other model calls that take seconds or minutes",
   "Batches, such as summarising 500 uploads overnight",
   "Work that can be retried without harm"
  ],
  avoid:[
   "Queueing work whose answer the user needs in the same second",
   "Running a queue with no limit on its length, no timeout, and no place to set aside jobs that keep failing",
   "Assuming each job runs exactly once"
  ],
  next:[
   {title:"When things fail",why:"A job can run more than once, so the retry rules and the repeat-safe design matter here."},
   {title:"Logs and metrics",why:"The age of the oldest waiting job tells you more about trouble than the queue length does."}
  ]
 },
 check:[
  {q:"A summary takes 40 seconds. Why is it better to queue it than to run it inside the request?",options:[
   {t:"The job runs faster inside a queue because workers are quicker",why:"Queues don't make the work faster. They stop the browser from waiting on it."},
   {t:"The API answers at once with 202, so the browser is not held open",right:true,why:"The browser gets a receipt straight away and checks back later. The slow part runs on a worker, not in the open request."},
   {t:"Queues remove the need to call the model for each user request",why:"The model is still called. The queue only decides when, and by whom."}
  ],see:"problem"},
  {q:"A worker takes a job and crashes before it saves the result. What should happen?",options:[
   {t:"The job goes back to the queue, so another worker can take it",right:true,why:"A job that is not confirmed as finished becomes visible again after a timeout. That is why jobs must be safe to repeat."},
   {t:"The job is lost for good, so the user has to upload again",why:"A queue that loses jobs on a crash would be unsafe. Jobs are kept until someone finishes them."},
   {t:"The job is marked done, since a worker has already picked it up",why:"Starting a job is not finishing it. Marking it done would hide the work that never got saved."}
  ],see:"watch"}
 ],
 deeper:{
  paras:[
   "Most queues deliver at least once. If a worker finishes the work but dies before it confirms, the job runs again. A job must therefore be safe to repeat, which the lesson on when things fail covers. A dead letter queue collects jobs that keep failing, so they stop blocking the rest and you can look at them later.",
   "Watch the age of the oldest waiting job, not only the length of the queue. A short queue with an old job often means a worker is stuck. Set a limit on the queue as well. When it is full, new work should be refused with a clear message, instead of piling up without end.",
   "A simple queue can run inside one process, but a real deployment usually uses a broker such as RabbitMQ or a managed service such as Amazon SQS. In SQS, a received message is hidden for a visibility timeout. If the worker doesn't delete it in time, the message appears again for another worker to take."
  ],
  sources:[
   {title:"RabbitMQ: work queues",url:"https://www.rabbitmq.com/tutorials/tutorial-two-python"},
   {title:"Amazon SQS: visibility timeout",url:"https://docs.aws.amazon.com/AWSSimpleQueueService/latest/SQSDeveloperGuide/sqs-visibility-timeout.html"}
  ]
 },
 recap:"Accept the job at once, do the slow work in a worker, and let the browser check back. Make jobs safe to repeat, because a crash can run them again."
}
