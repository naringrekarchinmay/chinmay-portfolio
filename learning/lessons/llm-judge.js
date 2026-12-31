window.LESSON={
 id:"llm-judge",
 title:"Using a model as the judge",
 minutes:8,
 lede:"Reading every answer by hand is slow. A model can read them too, but first you have to check how closely its verdicts match people's.",
 problem:[
  "Our handbook assistant gave two answers to each of 20 questions, one per prompt. Which answer is better? Reading all 40 takes time, and you'll want to do it again after every change. So you can ask a model to judge them.",
  "A model judge only helps if its verdicts match people's. It can have habits of its own. In our run it chose the longer answers most of the time, and the longer answers were the first prompt's.",
  "This lesson tests two ways to judge. The pair test asks which of two answers is better. The rubric asks whether one answer passes a list of written rules. We check the rubric against our own verdicts."
 ],
 watch:{
  title:"Watch a model judge",
  caps:[
   "Reading answers by hand is slow, so you ask a model to read them. Its verdict is a guess you still have to check.",
   "Put two answers side by side and ask which is better. Then swap their order and ask again. In our run the verdict changed for 7 of 20 questions, so one order alone can mislead you.",
   "A rubric asks for a pass or fail against written rules. The model writes its reason first, so the verdict can build on it and you can check whether it holds up.",
   "Before you trust a judge, check it against people. The rubric judge agreed with us on 37 of 40 answers, but most answers passed, so that figure flatters it. Kappa, a score that takes away the agreement you'd expect by chance, is 0.375."
  ]
 },
 try:{
  title:"Judge the judge",
  intro:"Part A compares two answers side by side. Part B checks the rubric judge against our verdicts. Everything here is worked out from our recorded data.",
  notice:[
   "Part A, the pair test: each of the 20 tiles is a question, and v1 and v2 are the answers from the first and second prompt. The colours show which answer the judge chose with v1 shown first, and with v2 shown first. A tile is marked as a flip when the order changed the choice.",
   "Choose a flipped tile to read both answers. Ask yourself whether one answer is clearly better, or whether a person could go either way.",
   "Part B, the rubric check: a 2 by 2 table sets the judge's pass or fail against ours for all 40 answers. Choose a cell to read its answers, including the three the judge passed that we failed."
  ]
 },
 example:{
  title:"Agreement and kappa",
  intro:"Our 40 verdicts from the rubric judge and from us, written out as pass and fail. The code works out agreement and kappa.",
  rows:[
   {code:"judge = ['pass'] * 40\njudge[21] = 'fail'",note:"The judge's 40 verdicts: 20 for the first prompt, then 20 for the second. Its one fail is the second prompt's answer about returning a bike ridden 80 km."},
   {code:"human = ['pass'] * 40\nfor i in (0, 15, 21, 35):\n    human[i] = 'fail'",note:"Our verdicts: fails on first-prompt questions 1 and 16, and second-prompt questions 2 and 16."},
   {code:"n = len(judge)\nagree = sum(j == h for j, h in zip(judge, human))\np_o = agree / n",note:"Agreement is the share of answers where the judge and we matched."},
   {code:"p_judge = judge.count('pass') / n\np_human = human.count('pass') / n\np_e = p_judge * p_human + (1 - p_judge) * (1 - p_human)\nkappa = (p_o - p_e) / (1 - p_e)",note:"p_e is the agreement expected by chance, from how often each side says pass. Kappa takes it away."},
   {code:"print(f'agreement {agree} of {n}')\nprint(f'kappa {kappa:.3f}')",note:"Prints `agreement 37 of 40` and `kappa 0.375`."}
  ],
  after:"Most answers passed, so agreement is high even by chance. Kappa corrects for that: 0 means no better than chance and 1 means perfect agreement. With only four fails, one changed verdict would move it a lot."
 },
 fit:{
  text:"Use a judge to sort, compare or filter many answers, and to find the ones a person should read. Trust its verdicts only after checking them against people on your own questions.",
  use:[
   "Comparing two prompts or two models on the same questions",
   "Finding answers that need a person's attention",
   "Checking one thing at a time, such as whether a rule was followed"
  ],
  avoid:[
   "Trusting a judge you haven't checked against people",
   "Asking for a score from 1 to 10 and reading the numbers as exact",
   "Putting several questions into one rubric"
  ],
  next:[
   {title:"Scoring a RAG answer",why:"A RAG answer has more than one way to fail, and each part needs its own check."},
   {title:"Stopping old bugs returning",why:"A judge can run on every change, so an old failure is noticed when it comes back."}
  ]
 },
 check:[
  {q:"A judge picks answer A when A is shown first, but picks answer B when B is shown first. What should you do with that question?",options:[
   {t:"Count it as a tie",right:true,why:"The choice followed the order, not the answer. Counting it as a tie stops the order from deciding the result."},
   {t:"Keep the first choice, since the judge read that answer first",why:"Reading first doesn't make a choice right. Here the choice changed when the order did."},
   {t:"Count it for whichever answer is longer",why:"Length is one habit a judge can have. Using it as the tie-break builds that habit into your score."}
  ],see:"try"},
  {q:"The rubric judge agreed with us on 37 of 40 answers, but kappa is only 0.375. Why?",options:[
   {t:"The judge disagreed with us on most answers",why:"It agreed on 37 of 40. Kappa is low because of the chance correction, not because the judge disagreed often."},
   {t:"The judge is more accurate than people on these answers",why:"Kappa compares the judge with people. It can't show that the judge is more accurate than they are."},
   {t:"Most answers passed, so chance alone would agree on a lot",right:true,why:"Kappa takes away the agreement you'd expect by chance. Here 39 of 40 judge verdicts were passes, so chance alone gives about 88%."}
  ],see:"watch"}
 ],
 deeper:{
  paras:[
   "A judge can have habits. It may prefer the answer shown first, or the longer one. In our run the judge chose v1 in 31 of 40 comparisons. With v1 shown first it chose v1 17 times out of 20. With v2 shown first it chose v2 only 6 times. The v1 answers were the longer ones, and that may be the reason, but we did not test it.",
   "Use pass or fail rather than a score from 1 to 10. A pass or a fail means one thing, while a 6 can mean different things to different readers. Ask one question per rubric, and ask for the reason before the verdict, so you can check the reasoning as well as the answer.",
   "A stronger model often makes a better judge, but we did not test that here. A judge also needs the right evidence. Two of the three fails it missed were the stolen bike answers, where it saw only the notes the search found and couldn't know one was missing. Whichever model you use, run the pair test in both orders and count a flip as a tie. Then check the judge against people, as the rubric part above does."
  ],
  sources:[
   {title:"Judging LLM-as-a-judge with MT-Bench and Chatbot Arena",url:"https://arxiv.org/abs/2306.05685"}
  ]
 },
 recap:"A model can judge many answers, but its verdicts are only worth trusting once they match people's on your own questions. Compare both orders and check the judge."
}
