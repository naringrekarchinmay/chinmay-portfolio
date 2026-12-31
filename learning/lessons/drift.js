window.LESSON={
 id:"drift",
 title:"Noticing slow decay",
 minutes:8,
 lede:"Nothing was released, yet the answers got worse. The questions, the documents or the provider changed, and the code did not.",
 problem:[
  "Suppose a support assistant went live in spring and scored well on its test set. By autumn, users say its answers are getting worse. Nobody changed the code or the prompt, so no release check was run and none flagged anything.",
  "The world around the system moved. Users ask about products that did not exist at launch. The handbook it reads from still has last year's prices. The provider updated the model behind the same name. Each of these changes the answers, and none of them is a release.",
  "This is **drift**, the slow gap between the world a system was built for and the world it now serves. It does not announce itself. You have to watch the questions, a fixed test and the feedback, and compare each with its own past."
 ],
 watch:{
  title:"Watch the answers decay with no release",
  caps:[
   "Nothing was released, yet answers got worse. The change happened outside the code, so a release check will not see it.",
   "The world moved in one of three ways: new questions arrive, documents go out of date, or a provider updates its model. Each one changes the answers without any release.",
   "Compare this week's questions with those from a fixed earlier month. A growing gap between them is a warning, even before the answers look wrong to anyone.",
   "Re-run a fixed test set on a schedule and read samples of real answers. Refresh the documents or the test set when the gap is real."
  ]
 },
 try:{
  title:"Find which signal sees which change",
  intro:"A simulation of 26 weeks with made-up numbers. You choose what changes and in which week. The panel charts three signals: input distance (how far this week's questions are from those of weeks 1 to 4), the fixed test score, and thumbs up.",
  notice:[
   "Choose “users ask about a new product”. Input distance rises, but the fixed test score does not move, because the fixed test holds none of the new questions.",
   "Choose “handbook goes out of date”. The fixed test score and thumbs up both fall, while input distance stays flat, because the questions look the same. The test notices only because somebody keeps its right answers up to date. “Provider changes the model” moves the same two signals.",
   "Choose “Nothing” and set the alert level to 1. Normal week-to-week noise sets off 14 false alarms. Turn on “Alert only after 3 weeks in a row” and they all go away."
  ]
 },
 example:{
  title:"Measure how far the topics have moved",
  intro:"The topic counts below are invented: a fixed earlier month's questions and this month's, in the same four topics. The score is the population stability index, which compares two mixes.",
  rows:[
   {code:"import math\n\nbaseline = {'returns': 400, 'delivery': 300, 'repairs': 200, 'other': 100}\ncurrent = {'returns': 250, 'delivery': 260, 'repairs': 190, 'other': 300}",note:"Topic counts for the two periods. Both use the same four topics."},
   {code:"def shares(counts):\n    total = sum(counts.values())\n    return {k: v / total for k, v in counts.items()}",note:"Turns the counts into shares that add up to 1."},
   {code:"def psi(before, after):\n    p, q = shares(before), shares(after)\n    return sum((q[k] - p[k]) * math.log(q[k] / p[k]) for k in p)",note:"The population stability index. It is 0 when the two mixes match, and it grows as they move apart."},
   {code:"score = psi(baseline, current)\nprint(f'PSI: {score:.2f}')",note:"Prints `PSI: 0.30`."},
   {code:"print('clear change' if score > 0.2 else 'no clear change')",note:"Prints `clear change`. A common rule of thumb reads a score over 0.2 as a clear change. Here the “other” topic grew from 10 percent to 30 percent of the questions."}
  ],
  after:"The rule of thumb is a starting point, not a verdict. Read the questions behind the shift before you act on it."
 },
 fit:{
  text:"Watch the questions, a fixed test set and the feedback, and compare each with its own past. Different signals catch different changes, so use more than one.",
  use:[
   "A fixed reference window of past weeks to compare against",
   "A fixed test set, re-run on a schedule, to catch changes in the answers",
   "A date on every document, so stale ones can be found"
  ],
  avoid:[
   "Treating all drift as harm. New users asking new questions can mean the product is growing.",
   "Moving the reference window every week, which hides a slow change",
   "Raising an alarm on a single week's dip"
  ],
  next:[
   {title:"Stopping old bugs returning",why:"A fixed test set is the same tool that stops old bugs coming back, used here to watch for change."},
   {title:"Learning from real users",why:"Thumbs up and down are one of the feedback signals, and they have their own blind spots."}
  ]
 },
 check:[
  {q:"Users start asking about a product launched last month, and the fixed test score stays flat. Why?",options:[
   {t:"The product launch made the answers better, so the score is flat",why:"A flat score does not show better answers. The test does not ask about the product at all."},
   {t:"The fixed test holds only the old questions",right:true,why:"A test only measures what it contains. New questions have to be added to it before it can notice them."},
   {t:"Input distance and the test score always move together",why:"They are different signals. Each one catches changes the other misses, which is why both are watched."}
  ],see:"watch"},
  {q:"Input distance stays flat even though a stale handbook makes answers wrong. Why?",options:[
   {t:"Stale handbooks change the questions users ask",why:"Stale documents change the answers, not the questions, so input distance has nothing new to measure."},
   {t:"Input distance is measured on the handbook",why:"Input distance is measured on the questions users send. It never reads the handbook."},
   {t:"The questions themselves have not changed",right:true,why:"The signal watches the inputs. A change in what the documents say does not show up there."}
  ],see:"try"}
 ],
 deeper:{
  paras:[
   "Drift in the inputs is not always harm. If users start asking more about a new product, the system has changed its job rather than failed at it. The useful question is whether the answers are still right for the new questions. A fixed reference window helps here. Compare this month with a fixed past month, not with last week, or a slow change will look normal at every step.",
   "A fixed test set only tells you about the questions in it, and it catches a stale document only if its own right answers are kept current. Add new real questions as they appear, label them, and keep the old ones, so the score covers both. Read real samples by hand too. A score can stay flat while answers get worse in ways the test does not check.",
   "Date every document, so a stale one can be found when its date passes. Alerts work better over several weeks than over one. A single bad week is often just noise, so an alert that needs several weeks in a row cuts down on false alarms."
  ],
  sources:[
   {title:"Monitoring machine learning models in production",url:"https://christophergs.com/machine%20learning/2020/03/14/how-to-monitor-machine-learning-models/"}
  ]
 },
 recap:"Answers can decay with nothing released, because the world moves. Watch the questions, a fixed test set and the feedback, compare each with its own past, and read real samples."
}
