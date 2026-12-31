window.LESSON={
 id:"cost-quality",
 title:"Quality against cost and speed",
 minutes:8,
 lede:"The highest score isn't always the right pick. You need a set-up that is good enough for the job, at a speed and a price you can live with.",
 problem:[
  "The handbook assistant ran the same 20 questions on four models, all with the second prompt. One model also ran with thinking on, which means it writes out its reasoning before it answers. The set-ups differed in how many answers were right, how long they took, and how much text they wrote.",
  "Quality, speed and cost pull against each other, so one winner rarely exists. What you want is the cheapest set-up that is good enough for the job.",
  "This lesson plots each set-up as a point and drops the ones that another set-up beats on both counts. What's left is the frontier."
 ],
 watch:{
  title:"Watch the frontier appear",
  caps:[
   "Each set-up is one point: how many of the 20 answers it got right, and how long it took. Every set-up used the second prompt.",
   "Some set-ups are beaten on both counts. The 0.8B model was just behind the 2B model on both, and the 9B model got one fewer right than Gemma 4 E4B and took twice as long. With thinking on, the 9B model got only 8 right, because our limit of 900 tokens cut off 11 of its answers before they appeared.",
   "What's left is the frontier: Qwen 2B at 14 right and 0.54 seconds, and Gemma 4 E4B at 19 right and 1.07 seconds. With these two, more right answers came with more time. Nineteen is the most any model could score here, since the search never found the theft note.",
   "Pick the cheapest or quickest set-up that is good enough for the job, and check again when the models change."
  ]
 },
 try:{
  title:"Set your bar and your prices",
  intro:"Each set-up is shown as allowed or ruled out. The prices are made-up defaults, so the cost column shows how the sum works, not what these models cost you.",
  notice:[
   "Start with the defaults: at least 14 right, a longest wait of 2 seconds, and made-up prices per million tokens. Change the least acceptable score and the longest wait to see which set-ups are allowed.",
   "Each set-up shows as allowed or ruled out. Allowed set-ups show their cost per 1,000 answers, and the panel names the cheapest one that is allowed. Every set-up is charged the same two prices, so changing them changes the costs but not the pick.",
   "Raise the least acceptable score to 19, or lower the longest wait below 1 second, and see what happens. Do both, and the panel says that nothing fits."
  ]
 },
 example:{
  title:"Keep the frontier",
  intro:"The five set-ups from the run above, each as a name, answers right out of 20, and average seconds. The code keeps the frontier: the set-ups that no other set-up beats on both counts.",
  rows:[
   {code:"setups = [('Qwen 0.8B', 13, 0.64), ('Qwen 2B', 14, 0.54), ('Qwen 9B', 18, 2.23), ('Gemma 4 E4B', 19, 1.07), ('Qwen 9B thinking', 8, 64.18)]",note:"Each set-up: name, answers right out of 20, and average seconds. The laptop was busy, so the times are rough."},
   {code:"def beaten(a, b):\n    # b is at least as good as a on both counts, and better on one\n    return b[1] >= a[1] and b[2] <= a[2] and (b[1] > a[1] or b[2] < a[2])",note:"True when set-up b beats set-up a: at least as many right, at least as fast, and better on one count."},
   {code:"frontier = [s for s in setups if not any(beaten(s, t) for t in setups)]",note:"Keeps the set-ups that no other set-up beats."},
   {code:"for name, right, secs in frontier:\n    print(name, right, secs)",note:"Prints `Qwen 2B 14 0.54` and `Gemma 4 E4B 19 1.07`."},
   {code:"print(len(setups) - len(frontier), 'dropped')",note:"Prints `3 dropped`: the 0.8B model and both 9B runs, each beaten on both counts by another set-up."}
  ],
  after:"The frontier has only two points here, so it is a small picture. A bigger set of models or questions could change which set-ups make it."
 },
 fit:{
  text:"Use a frontier when you choose a model or a set-up for a job that has a quality bar and a time limit. Repeat the check when prices, models or your questions change.",
  use:[
   "Choosing between a small and a large model for a fixed job",
   "Setting a budget per 1,000 answers",
   "Checking whether a cheaper model still meets the bar"
  ],
  avoid:[
   "Choosing the top score without testing on your own questions",
   "Reading averages and ignoring the slow end",
   "Trusting a difference of one answer on 20 questions"
  ],
  next:[
   {title:"Watching and cutting cost",why:"Cost is measured in production, and the prices in this lesson were made up."},
   {title:"Logs and metrics",why:"Speed and error rates come from measurements you keep running."}
  ]
 },
 check:[
  {q:"Set-up A gets 18 right in 2.2 seconds. Set-up B gets 19 right in 1.1 seconds. What does the frontier say about A?",options:[
   {t:"A stays, because a slower model is more careful",why:"Care isn't measured here. Only right answers and time were recorded, and B beats A on both."},
   {t:"A is ruled out, because B is better on both counts",right:true,why:"A frontier keeps only the set-ups that no other set-up beats on both counts. B has more right answers and a shorter time, so A is dropped."},
   {t:"A stays, because it is cheaper",why:"Price isn't on this chart. The frontier compares quality and time only, so cost needs its own check."}
  ],see:"watch"},
  {q:"You chose the cheapest set-up that meets a score of 14 out of 20 and a 2 second wait. Then the price of one model changes. What should you do?",options:[
   {t:"Keep the old pick, since the quality hasn't changed",why:"Quality hasn't changed, but cost has, so the cheapest set-up that meets the bar may now be a different one."},
   {t:"Choose the highest score and ignore the price",why:"The brief was the cheapest set-up that is good enough, not the best one. The highest score may cost more than it needs to."},
   {t:"Pick again with the new prices, under the same bar",right:true,why:"The bar is the score and the wait you chose. One price changed, so the cheapest set-up that meets the bar may now be another one."}
  ],see:"try"}
 ],
 deeper:{
  paras:[
   "Measure on your own task. Our 20 questions are few, so a difference of one or two answers is not real evidence. Also, 19 was the most any model could score here, since the search never found the theft note. And a score belongs to the whole set-up: the thinking run averaged 64 seconds and 804 tokens an answer, and 11 of its 20 answers came back empty because our 900-token limit ran out first. A limit that suits one set-up can break another. That run doesn't show that thinking makes answers worse, but these simple lookups didn't need it: the same model got 18 right without it.",
   "Report the slow end as well as the average. The average hides the waits that people notice most. The 95th percentile, or p95, is the time that 95 in 100 requests finish within. Report p95 next to the average.",
   "One model can check another. A small model can also handle the easy questions while a larger one takes the hard ones. The paper below describes a cascade of this kind, in which a cheaper model's answer is checked before a bigger model is called."
  ],
  sources:[
   {title:"FrugalGPT",url:"https://arxiv.org/abs/2305.05176"}
  ]
 },
 recap:"Plot each set-up by quality and speed, drop the ones another set-up beats on both, and pick the cheapest one that is good enough. Measure again when your prices or models change."
}
