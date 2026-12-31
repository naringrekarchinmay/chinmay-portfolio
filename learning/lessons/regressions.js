window.LESSON={
 id:"regressions",
 title:"Stopping old bugs returning",
 minutes:7,
 lede:"A fix in one place can break something else. A set of questions that runs on every change catches the break before a customer does.",
 problem:[
  "Our second prompt fixed a real problem. A customer asked how long they had to return a bike, and the first prompt listed the 2023 and 2026 rules without picking one. The second prompt answered with the 2026 rule.",
  "The second prompt also broke something. Another customer asked about returning a bike ridden 80 km, and the first prompt correctly said no. The second prompt said “The notes do not say.”, which is wrong, because the 2026 note covers it. By our verdicts, both prompts scored 18 of 20, so the totals look unchanged.",
  "A regression is an answer that used to be right and turns wrong after a change. To catch one, compare the answers question by question, and run the set again on every change."
 ],
 watch:{
  title:"Watch a fix break something",
  caps:[
   "Prompt v2 fixes the return-time question. The first prompt listed the 2023 and 2026 rules without choosing, and the second answered with the 2026 rule.",
   "The same change breaks another. The 80 km question was answered properly by v1. Under v2 the model said “The notes do not say.”, although the 2026 note covers it.",
   "Totals hide this. Both prompts scored 18 of 20 by our verdicts, so the summary looks like no change. Compare question by question, and the fixed and broken answers show up.",
   "Keep prompts under version control, run the set on every change, and block the release when a question that passed now fails."
  ]
 },
 try:{
  title:"Compare the prompts by question",
  intro:"Our verdicts and the automatic check for the two prompts, question by question.",
  notice:[
   "Compare v1 and v2 question by question. Each question is marked fixed, broke or same, and you can read both answers.",
   "Switch between “automatic check” and “our own verdict”. The automatic check says 18 and 19. It missed the broken question because it only looked for a word such as “not”, which the wrong answer contains.",
   "Choose a gate rule. With our verdicts, “total must not fall” lets v2 through, and “no question may break” stops it. Switch to the automatic check and see what changes."
  ]
 },
 example:{
  title:"Diff two prompts and gate the change",
  intro:"Our verdicts for the two prompts, reduced to pass or fail for each question. The code finds what was fixed and what broke, then runs the gate.",
  rows:[
   {code:"v1 = {q: q not in (1, 16) for q in range(1, 21)}\nv2 = {q: q not in (2, 16) for q in range(1, 21)}",note:"Our verdicts as True (pass) or False (fail) for questions 1 to 20. The first prompt fails questions 1 and 16, and the second fails 2 and 16."},
   {code:"fixed = [q for q in v2 if v2[q] and not v1[q]]\nbroke = [q for q in v1 if v1[q] and not v2[q]]",note:"Questions that pass only under the second prompt, and questions that pass only under the first."},
   {code:"def gate(rule, before, after, broke):\n    if rule == 'total must not fall':\n        return 'ship' if sum(after.values()) >= sum(before.values()) else 'block'\n    return 'ship' if not broke else 'block'",note:"The gate. The total rule ships when the total doesn't drop. The other rule ships only when nothing broke."},
   {code:"print('fixed', fixed)\nprint('broke', broke)\nfor rule in ['total must not fall', 'no question may break']:\n    print(rule, gate(rule, v1, v2, broke))",note:"Prints `fixed [1]`, then `broke [2]`, then the gate's decision for each rule: `total must not fall ship` and `no question may break block`."}
  ],
  after:"The total rule let the broken answer through, because one fix and one break cancelled out. The rule that checks each question caught it."
 },
 fit:{
  text:"Use a regression check whenever you change a prompt, a model, the search or the notes. It is most useful when the change looks small.",
  use:[
   "Changing a prompt that already works",
   "Switching to a smaller or cheaper model",
   "Editing the notes, which can change what the search finds"
  ],
  avoid:[
   "Comparing only totals",
   "Trusting a check you haven't tested",
   "Accepting a change because the total went up while a question broke"
  ],
  next:[
   {title:"Watching and cutting cost",why:"Switching to a cheaper model is a change that needs this check too."},
   {title:"Releasing a change safely",why:"A gate that blocks a bad change is one part of a safe release."}
  ]
 },
 check:[
  {q:"A gate is there to stop regressions. A change raises the total by one question, but breaks a question that passed before. What should the gate do?",options:[
   {t:"Block it, because a question that passed now fails",right:true,why:"The total can rise while a working answer breaks. A rule that no question may break catches that, and the total does not."},
   {t:"Ship it, since the overall pass total went up by one",why:"The total hides which questions changed. This change may have broken an answer a customer relies on."},
   {t:"Ship it, and fix the broken question in the next release",why:"A later fix depends on someone noticing the break. The gate exists so the break is caught before the change ships."}
  ],see:"try"},
  {q:"Why compare question by question, rather than only the totals?",options:[
   {t:"The totals are rounded, so the detail is more exact",why:"The totals aren't rounded. They just add up passes, so one fix and one break can cancel out."},
   {t:"The totals can hide a fix and a break that cancel out",right:true,why:"Both prompts scored 18 by our verdicts, so the totals looked unchanged. Question by question showed one fix and one break."},
   {t:"Question by question runs faster than adding totals",why:"Speed isn't the reason. The reason is that totals can hide changes that cancel each other."}
  ],see:"watch"}
 ],
 deeper:{
  paras:[
   "Treat a prompt as code. Give each version a number, and record which version produced each answer. Then a bad result can be traced back to the change that caused it.",
   "The check itself needs testing. Our automatic check passed the 80 km answer, because it looked for a word such as “not”, and a wrong answer can contain that word too. Test the check with answers you already know are wrong.",
   "Run evals in continuous integration, which means automatically on each change. A small, fast set can run on each change, and the full set can run every night. Answers can vary from run to run. We ran each question once, so we can't say how much they vary. Repeat runs, or leave a margin, before you call a change better or worse."
  ],
  sources:[
   {title:"promptfoo: CI/CD integration",url:"https://www.promptfoo.dev/docs/integrations/ci-cd/"}
  ]
 },
 recap:"A change can fix one answer and break another while the total stays the same. Compare question by question, keep prompts under version control, and block any change that breaks a question that passed."
}
