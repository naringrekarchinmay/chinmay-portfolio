window.LESSON={
 id:"cost-control",
 title:"Watching and cutting cost",
 minutes:8,
 lede:"A bill that doubles while the number of users stays the same means each user now costs more, through more requests or dearer ones. Find where the money goes, then cut it one step at a time.",
 problem:[
  "Suppose the monthly bill for an assistant doubles in one month, and the number of users stays the same. That is a cost problem, not a growth problem. The total hides where the money goes. One feature may send a very large prompt on every request while the others are cheap, and the total alone will not tell you which.",
  "Cutting in the wrong order wastes effort. Find the cost first, then cut where the effect is largest. Check the quality of answers after each change, because some savings damage the answers and a smaller bill is no saving if the answers get worse.",
  "The useful unit is the cost of a solved task, not the cost of a call. A cheap call that fails and is retried can cost more than one expensive call that works first time."
 ],
 watch:{
  title:"Watch the bill break down",
  caps:[
   "The bill doubled, but the number of users did not. So each user costs more than before: they send more requests, or each request costs more.",
   "Break the bill down by feature, model and customer. One feature sends a very large prompt, so most of the cost sits in one place.",
   "Cut in order of effect: shorter context, cached prefixes, a smaller model for easy work, then shorter answers. That is the order for this bill. Yours may differ, so work it out from your own breakdown.",
   "After each cut, check quality, because some cuts hurt answers. Then set an alert on spend, so the next jump in the bill is seen early."
  ]
 },
 try:{
  title:"Cut the bill and watch the quality",
  intro:"A made-up monthly bill with four features. The prices and the quality score are invented. The quality score falls for some savings once they go past a point. Your goal is a bill under the budget with quality at least 90.",
  notice:[
   "Apply “trim context” first, then “cache the shared start”, one at a time and in that order. After each one, read how the bill moved.",
   "Add “route easy requests”, “cap answer length” and “move reports to batch”. Only two savings lower the quality score here, “trim context” and “route easy requests”, and only once they go past 40%. Try 40% on both with the shared start cached: the bill is under the budget and quality hasn't moved.",
   "Savings on the same tokens multiply. Two cuts of 30 percent each leave 49 percent, not 40 percent. Savings on different parts of the bill add up: turn on only “cap answer length” and “move reports to batch” to see that. With two or more cuts on, the panel says which is happening."
  ]
 },
 example:{
  title:"Find the feature that costs most",
  intro:"The log below is invented. Each row is one request, its feature and its cost in example units. The point is the breakdown, not the figures.",
  rows:[
   {code:"log = [('search', 1200), ('chat', 300), ('search', 900), ('reports', 4500), ('chat', 250), ('reports', 3800)]",note:"One row per request: the feature it came from, and its cost in example units."},
   {code:"totals = {}\nfor feature, cost in log:\n    totals[feature] = totals.get(feature, 0) + cost",note:"Adds up the cost of each feature."},
   {code:"ranked = sorted(totals.items(), key=lambda kv: kv[1], reverse=True)\nfor feature, cost in ranked:\n    print(feature, cost)",note:"Sorts the features from most to least costly. Prints `reports 8300`, then `search 2100` and `chat 550`, one line each."},
   {code:"top_share = ranked[0][1] / sum(totals.values())\nprint(f\"{top_share:.0%}\")",note:"Prints `76%`. The most costly feature is 76 percent of the total, so it is the first place to look."}
  ],
  after:"One feature is most of the bill. The next step is to look at its requests, which is where the large prompt usually shows up."
 },
 fit:{
  text:"Find the cost before you cut. Tag every request with its feature, model and customer, then cut the largest part first and check quality after each change.",
  use:[
   "Tagging every request, so the bill can be split by feature and customer",
   "Budgets per customer, with an alert before the bill jumps",
   "Looking at the most costly 1 percent of requests first, to find runaway loops and oversized prompts"
  ],
  avoid:[
   "Judging cost per call. Judge the cost of each task that was solved.",
   "Ignoring agent loops. A loop that calls the model again and again can cost more than any single request.",
   "Making cuts and checking quality later. Check after each change."
  ],
  next:[
   {title:"What a request costs",why:"The two meters of a request, tokens in and tokens out, are what every cut acts on."},
   {title:"Quality against cost and speed",why:"A cut is only a saving if the answers still meet your standard, and this shows how to measure that."}
  ]
 },
 check:[
  {q:"One feature makes up most of the bill. What should you do first?",options:[
   {t:"Switch every feature to the smallest model",why:"That cuts everywhere at once, hides which change helped, and can hurt answers where the big model is needed."},
   {t:"Find out why that feature costs so much",right:true,why:"Most of the cost sits in that feature, so a cut there can have the largest effect. A very long prompt is a common cause."},
   {t:"Raise the budget to match the bill",why:"A higher budget removes the alarm but not the cause. Each request still costs the same."}
  ],see:"watch"},
  {q:"A cheaper route for easy questions cuts the bill, but the quality score falls below 90. What is the right next step?",options:[
   {t:"The bill fell, so the change is a success and needs no more checks",why:"The bill is only half the goal. A saving that breaks quality is not a saving."},
   {t:"Undo every saving, because one cut has shown that cuts are unsafe",why:"Only the cut that lowers quality needs a closer look. The other savings may still be safe."},
   {t:"Tune that cut or roll it back, until quality is at least 90",right:true,why:"Savings are judged together with quality. A bill under budget with quality below 90 does not meet the goal."}
  ],see:"try"}
 ],
 deeper:{
  paras:[
   "A request costs its tokens in multiplied by the input price, plus its tokens out multiplied by the output price. The total is the number of requests times that cost. Each cut acts on one part of that sum. Shorter context lowers the tokens in. Cached prefixes lower the price of a start the model has already read. A smaller model lowers the price per token, and a cap on answer length lowers the tokens out. Moving reports to batch lowers the price of work that nobody is waiting for.",
   "Savings that act on the same tokens multiply. Take two cuts of 30 percent each. The first leaves 70 percent of the bill. The second cuts 30 percent of what is left, which is 21 percent of the start, so the bill falls to 49 percent of the original. Each saving is measured against what is left after the ones before it, so the order does not change the total but does change how much each cut seems to save. Savings on separate parts of the bill, such as two different features, simply add up.",
   "Quality needs the same care as cost. Set a quality target next to the budget and check it after every change. Agents need a limit too. A loop that retries a failing step can multiply the bill, so set a cap on steps per task, and an alert on spend, so a runaway job is seen early."
  ],
  sources:[
   {title:"FinOps for AI",url:"https://www.finops.org/wg/finops-for-ai-overview/"}
  ]
 },
 recap:"Find where the money goes before you cut, make each saving on its own, and check quality after each one. Savings on the same tokens multiply, so together they save less than the sum of the separate cuts."
}
