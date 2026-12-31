window.LESSON={
 id:"logs-metrics",
 title:"Logs and metrics",
 minutes:8,
 lede:"Logs tell you what happened to one request. Metrics tell you how often it happens. You need both to find a problem that a user only describes as slow.",
 problem:[
  "A user writes, “It was slow at two o'clock.” Without records, you can guess, try a few requests by hand, or wait for the next complaint. None of those tells you which model was slow, by how much, or for how long.",
  "Good records answer those questions. Each request leaves a log line with its id, and numbers collected over time become metrics. With both, the complaint turns into a question you can answer in minutes.",
  "Averages are the first thing most people check, and for response times they are often the wrong measure. This lesson covers logs, metrics, percentiles, and what not to record."
 ],
 watch:{
  title:"Watch a slow afternoon get traced",
  caps:[
   "A user says it was slow at two o'clock. Without records, you can only guess when it happened, how slow it was and what caused it.",
   "A log is one event with its details: the time, the request id, the model, the tokens used and the milliseconds it took. One line tells you what happened to one request.",
   "A metric is a number over time, such as requests a minute, the share that failed, or the latency. It shows a pattern across thousands of requests, and an alert watches it.",
   "The metric shows that something is wrong and when. Search the logs for slow requests at that time, and the log lines help explain why."
  ]
 },
 try:{
  title:"Find the slow model",
  intro:"The 60 requests are made up. One model's calls slow down for ten minutes, and your job is to find which model it was.",
  notice:[
   "Look at the whole hour first. The p50 is 0.8 s and the average is 1.9 s, while p95 is 11.1 s. (p95 is the time that 95 of every 100 requests were at or under.) The average hints at trouble, but it doesn't show that a few people waited far longer.",
   "Set the time to “14:00 to 14:10”, then try each model in turn. Only one model's numbers are far higher than in the rest of the hour.",
   "Press one of the slowest requests to open its log line. There you can read its request id, model, tokens and time."
  ]
 },
 example:{
  title:"Percentiles from log lines",
  intro:"The 20 times are made up. Each one is written as a JSON log line, and the code reads the lines back before it measures anything.",
  rows:[
   {code:"import json, math",note:"The standard library's tools for reading JSON and rounding up. No outside packages are needed."},
   {code:"ms_values = [212, 240, 198, 260, 225, 231, 205, 219, 248, 233, 201, 214, 226, 209, 243, 221, 290, 3400, 3900, 4100]",note:"Twenty made-up response times in milliseconds. The last three are the slow requests."},
   {code:"lines = [json.dumps({'request_id': f'r{i:02d}', 'ms': ms}) for i, ms in enumerate(ms_values, 1)]\nlogs = [json.loads(line) for line in lines]\ntimes = [log['ms'] for log in logs]",note:"Each time becomes one JSON log line with a request id. The code then reads the lines back and keeps the times."},
   {code:"def percentile(values, p):\n    ordered = sorted(values)\n    rank = math.ceil(p / 100 * len(ordered))\n    return ordered[rank - 1]",note:"Nearest rank: the value at the position where p percent of the requests are at or below it."},
   {code:"print('p50', percentile(times, 50), 'ms')\nprint('p95', percentile(times, 95), 'ms')",note:"Prints `p50 226 ms` and `p95 3900 ms`. The typical request took 226 ms, and only one request in 20 was slower than 3.9 seconds."},
   {code:"print('average', round(sum(times) / len(times)), 'ms')",note:"Prints `average 764 ms`. The average is more than three times the typical request, so it describes neither the normal requests nor the slow ones."}
  ],
  after:"Two numbers, a middle value and a high percentile, describe the spread better than one average. A dashboard usually shows several at once."
 },
 fit:{
  text:"Logs and metrics help any app that people use. For AI apps they also cover the things that are special about models: tokens, cost, refusals and tool errors.",
  use:[
   "Latency and error rates, shown as percentiles and as shares of requests",
   "One log line per request, with its request id and model",
   "Token counts and cost per request, so a surprise shows up early"
  ],
  avoid:[
   "Logging the full prompt or a user's private text by default",
   "Judging speed by the average alone",
   "Alerts that fire on single slow requests, so people learn to ignore them"
  ],
  next:[
   {title:"Tracing a request",why:"Tracing follows one request across steps, which is the next step after a log line points at a problem."},
   {title:"Testing and shipping automatically",why:"A pipeline can check these numbers before and after each release."}
  ]
 },
 check:[
  {q:"Yesterday's average response time looks normal, but users say the app was slow. What should you look at?",options:[
   {t:"The average, because it covers every request in the whole day",why:"The average mixes fast and slow requests into one number. Over a whole day, a short slow spell can disappear into it."},
   {t:"The 95th or 99th percentile, which shows how slow requests felt",right:true,why:"The 95th percentile is the time that 95 requests in 100 were at or under, so the slowest 5 took at least that long. The slow requests that users notice show up there."},
   {t:"The log line of the first request of the day, to see the start",why:"One request tells you little about the pattern, and the first one may have been fast. Start from the numbers across all requests."}
  ],see:"example"},
  {q:"A latency metric rises for one hour. Which step should you take first?",options:[
   {t:"Read every log line from that hour, one at a time, in order",why:"That is slow. Filter first to the affected time and model, then open the lines that matter."},
   {t:"Restart every server, since that often clears the slowdown fast",why:"A restart can hide the cause and may not fix a slow model provider. Find the cause before you change anything."},
   {t:"Filter the metric by model and time, then open one slow request",right:true,why:"The metric shows when and where the problem is. The request id then finds every log line for that one request, which helps show why."}
  ],see:"try"}
 ],
 deeper:{
  paras:[
   "A percentile describes the spread of times. The p50 is the middle request: half were faster and half were slower. The p95 is the time that 95 requests in 100 were at or under. The slowest few are called the tail. Averages hide the tail, and users feel it. Alerts are often set on a high percentile, because it is closer to what the most affected users see than the average is.",
   "Log what you need to diagnose a problem: the request id, the model, the time, the size of the input and output, token counts, the time taken and the type of any error. Do not log private text or keys. Logs holding private text cause privacy and security problems, and they are hard to clean up later. Logging the length of a prompt is often enough.",
   "For AI apps, track tokens, cost, tool errors and refusals as well as time. A slow answer and an expensive answer can both come from one model choice. A rise in refusals or tool errors can be the first sign that a prompt or a tool has changed."
  ],
  sources:[
   {title:"OpenTelemetry: observability primer",url:"https://opentelemetry.io/docs/concepts/observability-primer/"},
   {title:"Monitoring distributed systems",url:"https://sre.google/sre-book/monitoring-distributed-systems/"}
  ]
 },
 recap:"A log says what happened to one request, and a metric says how often it happens. Use percentiles to see the slow tail, then search the logs for those requests to find out why."
}
