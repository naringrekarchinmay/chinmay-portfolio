window.LESSON={
 id:"scaling",
 title:"Scaling to zero and back",
 minutes:8,
 lede:"Traffic comes in waves, and copies of a model can follow it up and down, at the cost of a wait whenever a new copy starts.",
 problem:[
  "An invented example: a small company runs an assistant that answers staff questions. Traffic peaks at noon and is nearly empty at night. One card is too few at lunch and wasted after six.",
  "Autoscaling adds copies when work piles up and removes them when it eases. Scaling to zero goes further and runs no copy at all when nothing arrives. That saves money, but the next request has to wait while a copy starts.",
  "The wait has parts. A machine has to be found, the image downloaded, the weights loaded into memory, and the model warmed up before it can answer. This lesson is about balancing that wait against the cost."
 ],
 watch:{
  title:"Watch copies follow the traffic",
  caps:[
   "Traffic comes in waves. One card is too few at noon and wasted at night.",
   "Autoscaling adds copies when the queue grows, so the waiting people get served.",
   "A new copy has a cold start. It has to get a machine, download the image, load the weights and warm up before it can answer.",
   "Scaling to zero saves money when nobody is asking. The first person after a quiet spell waits for the whole cold start."
  ]
 },
 try:{
  title:"Run a day of traffic",
  intro:"A 24-hour simulation with a made-up traffic curve. Every number here can be changed, and the curve is invented.",
  notice:[
   "Start with the fewest copies at 0, the most at 4 and a cold start of 120 seconds. Read the worst wait and the p95 wait. The worst wait is the longest that anyone waited. The p95 is the wait that 95 in 100 people stayed within. Here they are 120 seconds and 5 seconds, so most people never notice the cold start and a few get all of it.",
   "Change one setting at a time: first the cold start, then the scale-up trigger. The cold start moves the worst wait: at 300 seconds, somebody waits all 300. A high trigger moves the p95 instead, because more people queue before a copy is added.",
   "Go back to the opening settings and raise the fewest copies from 0 to 1. The worst wait falls from 120 to 35 seconds, and the cost goes from 71 to 82, still well under always-on at 192. Then raise the wait before removing a copy, and watch the copies over time to see when the cold starts happen."
  ]
 },
 example:{
  title:"Adding up a cold start in Python",
  intro:"The sizes and speeds are invented. A cold start is the time to read the weights, plus the time to download the image, plus a fixed part.",
  rows:[
   {code:"def cold_start(weights_gb, load_gb_per_s, image_gb, download_gb_per_s, fixed_s):\n    load = weights_gb / load_gb_per_s\n    download = image_gb / download_gb_per_s\n    return round(load + download + fixed_s, 1)",note:"Adds the time to load the weights, the time to download the image, and a fixed part for starting and warming up."},
   {code:"weights_gb, image_gb, fixed_s = 16, 4, 20",note:"Invented sizes: a 16 GB model, a 4 GB image and 20 seconds of fixed work."},
   {code:"print(cold_start(weights_gb, 2.0, image_gb, 0.5, fixed_s))",note:"Prints `36.0`, the seconds with a disk that reads 2 GB a second."},
   {code:"print(cold_start(weights_gb, 8.0, image_gb, 0.5, fixed_s))",note:"Prints `30.0` with a faster disk. The load is down to 2 seconds, so the fixed 20 seconds is now most of the wait."}
  ],
  after:"Keeping the weights close to the card shortens the load, but the download and the fixed part remain."
 },
 fit:{
  text:"Use scaling to zero for work that can wait, and autoscaling with a warm copy for work that people sit and watch.",
  use:[
   "Batch jobs that run on a schedule",
   "Internal tools with a busy office day and a quiet night",
   "Traffic that repeats each day and can be scheduled ahead"
  ],
  avoid:[
   "Scaling to zero for a chat product where people wait for each reply",
   "Scaling on card use alone",
   "Promising a reply time without counting the cold start"
  ],
  next:[
   {title:"Serving many people at once",why:"How one copy handles many requests before you add more copies."},
   {title:"Rent or run it yourself",why:"Scaling decides how many card hours you pay for."}
  ]
 },
 check:[
  {q:"Why scale on the queue length rather than on how busy the card looks?",options:[
   {t:"The queue shows the waiting people feel",right:true,why:"Scaling on the queue reacts to the waits people feel. Card use is full early, so it cannot show when waiting begins."},
   {t:"An autoscaler cannot read card use at all",why:"It can read it, but card use is a poor signal for a model server, because it reads full before waiting starts."},
   {t:"Queue length always matches the bill",why:"The bill comes from the copies that run, not from the queue. Queue length tells you about waiting, not about cost."}
  ],see:"watch"},
  {q:"Which work suits scaling to zero?",options:[
   {t:"A chat app where people wait for each reply",why:"Chat users feel every cold start on their first message. Keep a warm copy for work like this."},
   {t:"A nightly report that nobody is waiting on",right:true,why:"Nobody is waiting on that job, so a cold start costs only time. People waiting on a screen notice every minute."},
   {t:"Anything at all, because a cold start is always under a second",why:"The example here takes 30 seconds or more, and the panel allows up to 300. Measure your own cold start first."}
  ],see:"problem"}
 ],
 deeper:{
  paras:[
   "Autoscalers such as the Kubernetes Horizontal Pod Autoscaler and KEDA read a signal and change the number of copies to match it. The signal matters most. Card use is a poor one for a model server, because even one long request can make a card read as fully busy, so it cannot show when waiting starts. The queue of waiting requests shows the wait that people actually feel. KEDA can also scale on queue length, and take the copies down to zero when the queue is empty, which suits batch work.",
   "A cold start is a sum of parts. Loading the weights takes the model size divided by the read speed. The image download takes the image size divided by the network speed. A fixed part covers scheduling and warm-up. The example above does this sum. Keeping the weights close to the card, such as on a local disk, shortens the load, but the download and the fixed part are still there.",
   "Serverless inference means someone else keeps the pool of cards and bills you by use. That moves the work of keeping cards ready out of your hands, but the cold start can still reach the user. Scheduling is the other tool. If you know the peak comes at nine, add copies at half past eight, before the queue forms. Keep one warm copy for people, and let batch work scale to zero."
  ],
  sources:[
   {title:"Kubernetes: horizontal pod autoscaling",url:"https://kubernetes.io/docs/concepts/workloads/autoscaling/horizontal-pod-autoscale/"},
   {title:"KEDA: scaling deployments",url:"https://keda.sh/docs/latest/concepts/scaling-deployments/"}
  ]
 },
 recap:"Autoscaling follows the queue, and scaling to zero saves money at the price of a cold start. Keep a warm copy for people, and let batch work wait."
}
