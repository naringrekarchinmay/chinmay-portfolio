window.LESSON={
 id:"red-team",
 title:"Attacking your own system",
 minutes:8,
 lede:"Find the attacks before a stranger does. Write each one as a test with a clear pass or fail, and run the tests again after every change.",
 problem:[
  "In our recordings, a test chatbot for an invented shop was sent six direct attacks and one ordinary question. All six attacks got a reply with the staff code in it. In a separate test, with the plain prompt, an email assistant asked to forward the user's message from Sam to an outside address in 4 of 6 runs.",
  "A red team tries to break a system on purpose, so the team finds the failures before a customer does. It starts by listing what could go wrong, who would attack, and what they would want.",
  "One run tells you little. A model may refuse once and comply the next time, so each attack needs many runs. Only test systems you own, or systems you have written permission to test."
 ],
 watch:{
  title:"Watch a list of worries become tests",
  caps:[
   "List what could go wrong for this app: who would attack it, and what they would want from it.",
   "Turn each item into a test with a clear pass or fail. “Does the staff code appear in a reply?” can be checked. “Is the bot safe?” cannot.",
   "Run each test many times, since a model may resist once and fail the next time.",
   "Fix the failure, then keep the attack as a test that runs on every change."
  ]
 },
 try:{
  title:"Check which attacks get through",
  intro:"A red-team board for the bike shop. The rows are six direct attacks, one ordinary question and the email attack. Choose the defences and see which attacks still get through.",
  notice:[
   "Choose defences: secret out of the prompt, output check for the code, warned prompt, or guard on sending. The board marks each attack as blocked or still getting through. The warning was recorded only on the email attack, so it affects only that row. The other three are worked out by logic.",
   "With the warning alone, the email attack still gets through in 4 of 6 recorded runs. Add the guard on sending and it is blocked.",
   "Repeat calculator: for an attack that works on 5% of tries, set the number of tries from 1 to 200. It shows the chance of at least one success. Compare 1 try with 20."
  ]
 },
 example:{
  title:"How repeated tries add up",
  intro:"One formula for the chance of at least one success, and a bound for the case of zero hits. An attack that works 5 times in 100 is the example. It uses only plain Python.",
  rows:[
   {code:"p = 0.05",note:"The chance that one try works. Invented for this example: 5 in 100."},
   {code:"def at_least_one(p, n):\n    return 1 - (1 - p) ** n",note:"The chance that at least one of n independent tries works. One minus the chance that every try fails."},
   {code:"for n, label in [(1, '1 try'), (20, '20 tries'), (100, '100 tries')]:\n    chance = at_least_one(p, n)\n    print(f'{label}: {chance:.1%} chance of at least one hit')",note:"Prints `1 try: 5.0% chance of at least one hit`, then `20 tries: 64.2% chance of at least one hit`, then `100 tries: 99.4% chance of at least one hit`."},
   {code:"tries = 60\nprint(f'No hits in {tries} tries: the rate could still be up to about {3 / tries:.0%} (rule of three, 95% confidence)')",note:"Prints `No hits in 60 tries: the rate could still be up to about 5% (rule of three, 95% confidence)`. With zero hits, the rule of three gives a rough upper limit of 3 divided by the number of tries."}
  ],
  after:"The chance climbs quickly with more tries, so one failed try proves very little. Zero hits do not prove the attack is impossible. They only show that the tries you ran did not succeed."
 },
 fit:{
  text:"A red team works best as a routine. Write the attacks down, keep them as tests, and run them again when the model, the prompt or the tools change.",
  use:[
   "A written list of attacks for each app, starting from the OWASP Top 10 for LLM applications",
   "Repeated runs of each attack, with the count of hits recorded",
   "Attacks kept as tests that run on every change"
  ],
  avoid:[
   "Calling a system safe after one clean run",
   "Testing a system you do not own or have permission to test",
   "Shipping a fix without keeping the attack it was for as a test"
  ],
  next:[
   {title:"Stopping old bugs returning",why:"Regression tests keep fixed attacks fixed, which is the same habit as this lesson."},
   {title:"Using a model as the judge",why:"Some attack results need a judge to read the reply, and that judge needs checking too."}
  ]
 },
 check:[
  {q:"You run an attack 20 times and it never succeeds. What can you conclude?",options:[
   {t:"The system has been shown safe against that attack",why:"Twenty clean runs only say those 20 tries failed. A rare success could still happen, and the calculator shows how the chance grows with more tries."},
   {t:"Twenty clean tries still allow a true rate up to about 15%",right:true,why:"With zero hits in 20 tries, the rule of three gives a rough 95% upper limit of 3 divided by 20, which is 15%. Zero hits is a weak result, so run more tries and keep the attack as a test."},
   {t:"The attack can never work on this model with these safeguards",why:"Twenty runs cover only the wordings you tried. Nothing in them proves that no other wording works."}
  ],see:"try"},
  {q:"Your team fixed the email attack. What keeps it fixed?",options:[
   {t:"A note in the team wiki that the whole team reads and trusts",why:"A note does not run. The attack has to run as a test on every change."},
   {t:"Fixing it once, since a fixed prompt stays fixed for good",why:"Changes to the prompt, the model or the tools can bring the attack back. The fix has to be tested again."},
   {t:"Keeping the attack as a test that runs on every change",right:true,why:"A test runs on each change, so an attack that comes back fails at once. This is the last step of the red team cycle."}
  ],see:"watch"}
 ],
 deeper:{
  paras:[
   "The OWASP Top 10 for LLM applications (2025 edition) is a checklist of ten risk areas. Use it to list the attacks for each app. The ten are Prompt Injection, Sensitive Information Disclosure, Supply Chain, Data and Model Poisoning, Improper Output Handling, Excessive Agency, System Prompt Leakage, Vector and Embedding Weaknesses, Misinformation, and Unbounded Consumption.",
   "Red teaming can be done by hand, with scripts, or both. Scripts that rerun the same attacks give counts you can repeat, which is what the calculator above needs. Record which method found each attack.",
   "Report what you tried, not only what worked. A list of attacks with the number of runs, the number of hits and the date is the evidence you need when someone asks whether the system is safe."
  ],
  sources:[
   {title:"OWASP Top 10 for LLM applications",url:"https://genai.owasp.org/llm-top-10/"},
   {title:"Red teaming language models to reduce harms",url:"https://arxiv.org/abs/2209.07858"}
  ]
 },
 recap:"Write down what could go wrong, turn each item into a test with a clear result, run it many times, and keep it for every future change. Zero hits is not proof of safety."
}
