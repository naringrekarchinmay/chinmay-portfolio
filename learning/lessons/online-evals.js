window.LESSON={
 id:"online-evals",
 title:"Learning from real users",
 minutes:7,
 lede:"Your test set only has the questions you thought of. Real users show you the ones you didn't.",
 problem:[
  "The 20 questions in our set are ones we wrote. Real customers ask other things, and they phrase them differently. An assistant that passes our set can still fail the person who asks.",
  "Real use gives signals: a thumbs down, an edit, the same question asked again, or a person who gives up partway. Each one is a hint, not a verdict on the answer.",
  "An A/B test shows whether a change helps. Some people get version A, some get version B, and you compare the results. This lesson uses a simulation, not our data, to show how many people a test needs before a difference means something."
 ],
 watch:{
  title:"Watch real use feed the test set",
  caps:[
   "Your test set only has the questions you thought of. Real people will ask things you never wrote down.",
   "Real use gives signals: thumbs up or down, edits to a reply, the same question asked again, and people who give up. Each one is a hint, and none proves an answer was right or wrong.",
   "An A/B test sends some people version A and some version B, then compares the results for each group. Splitting people at random helps the two groups look alike, so a difference is more likely to come from the version. Decide how many people you need first, because stopping as soon as one version looks ahead lets chance pick the winner.",
   "Failures from real use go back into the test set, so the next change is checked against them."
  ]
 },
 try:{
  title:"Run an A/B test",
  intro:"Simulation. The true rates are made-up numbers. In a real test nobody knows them, which is why you run the test.",
  notice:[
   "Set the true success rate of A and of B, and the number of people in each group.",
   "Choose run it. The measured rates appear with 95% intervals, ranges worked out so that about 95 in 100 of them, over many repeated tests, contain the true rate. A line says whether you would be able to tell the two versions apart. The same settings give the same result each time, because the random seed is fixed.",
   "Choose run 200 times to repeat the test 200 times with the same settings. The count shows how often the better version looked worse. Try a small group, then a large one."
  ]
 },
 example:{
  title:"A p-value for two rates",
  intro:"An invented example: 120 of 200 people succeed on version A, and 136 of 200 on version B. The code works out the gap and a p-value.",
  rows:[
   {code:"import math",note:"Standard library only. The tail of the normal curve comes from math.erf."},
   {code:"def two_proportion_p(success_a, n_a, success_b, n_b):\n    p_a, p_b = success_a / n_a, success_b / n_b\n    pooled = (success_a + success_b) / (n_a + n_b)\n    se = math.sqrt(pooled * (1 - pooled) * (1 / n_a + 1 / n_b))\n    z = (p_b - p_a) / se\n    return p_b - p_a, 2 * (1 - 0.5 * (1 + math.erf(abs(z) / math.sqrt(2))))",note:"Returns the gap between the two rates and a two-sided p-value. The p-value is the chance of a gap this big or bigger if the two versions were really equal."},
   {code:"diff, p = two_proportion_p(120, 200, 136, 200)",note:"Version A: 120 of 200 succeed. Version B: 136 of 200 succeed."},
   {code:"print(f'difference {diff:.2f}')\nprint(f'p-value {p:.3f}')",note:"Prints `difference 0.08` and `p-value 0.096`. A p-value near 0.1 is not clear enough to call a winner at the usual 5% level."},
   {code:"small_diff, small_p = two_proportion_p(60, 100, 62, 100)\nprint(f'small test p-value {small_p:.2f}')",note:"Prints `small test p-value 0.77` for 60 of 100 against 62 of 100, a gap of two points, which chance alone can easily produce."}
  ],
  after:"The 8 point gap with 200 people in each group isn't clear yet. More people, or a bigger gap, might change that."
 },
 fit:{
  text:"Use real-use signals to find questions your test set is missing. Use an A/B test to choose between two versions that both passed the set. Don't pick a version from thumbs or complaints alone, without comparing groups.",
  use:[
   "Finding questions the test set is missing",
   "Comparing two versions with enough people to see a difference",
   "Watching cost and complaints during a test"
  ],
  avoid:[
   "Stopping a test as soon as it looks like a win",
   "Reading thumbs-up rates as a grade",
   "Changing two things at once and crediting one of them"
  ],
  next:[
   {title:"Releasing a change safely",why:"Releasing to a few people first and watching for harm is one way to ship a change in steps."},
   {title:"Noticing slow decay",why:"Real use drifts over time, and watching the signals helps you notice."}
  ]
 },
 check:[
  {q:"Version B's success rate is 62 out of 100, and version A's is 60 out of 100. Why isn't that enough to ship B?",options:[
   {t:"B's rate is higher, so the test has already shown B wins",why:"A higher number from one small test isn't enough. Whether the gap is real depends on the number of people and the size of the gap."},
   {t:"The gap is small, so chance could easily explain it",right:true,why:"The p-value here is 0.77. With no real difference, a gap this big or bigger would show up about 77% of the time."},
   {t:"Only a test that runs for a full year can say anything",why:"Length of time isn't the rule. The number of people and the size of the gap decide how sure you can be."}
  ],see:"example"},
  {q:"Why should you decide the sample size before the test starts?",options:[
   {t:"The test then runs faster and needs fewer servers",why:"Speed isn't the reason. The size protects the result from being picked at the moment it looked best."},
   {t:"The simulator needs a fixed number before it can start",why:"The simulator is not the reason. In a real test, the size protects the decision from chance."},
   {t:"Peeking and stopping early makes false wins likelier",right:true,why:"Each look at the data is another chance for noise to look like a win. A size chosen in advance avoids that."}
  ],see:"watch"}
 ],
 deeper:{
  paras:[
   "Decide the number of people before you start, and don't stop the moment the result looks good. Looking often and stopping at the first clear result makes false wins more likely. Writing the size down in advance keeps the decision honest.",
   "Few people click thumbs, and those who do are rarely a typical sample. A thumbs-up rate can move because of who clicked, not because the answers got better. Test one change at a time, so you know which change moved the result.",
   "Reading real chats raises privacy questions. Ask permission where you need it, remove names and personal details before anyone reads the chats, and keep only what you need. Watch a guard measure such as cost or complaints as well, so a win on one measure doesn't hide a loss on another."
  ],
  sources:[
   {title:"Practical guide to controlled experiments on the web",url:"https://www.exp-platform.com/Documents/GuideControlledExperiments.pdf"}
  ]
 },
 recap:"Real use shows you questions and failures your test set missed. Decide the size of an A/B test before you start, and use it to choose between two versions."
}
