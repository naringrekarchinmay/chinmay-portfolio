window.LESSON={
 id:"ci-cd",
 title:"Testing and shipping automatically",
 minutes:8,
 lede:"Every change runs the same checks before it reaches a user. A change that fails a check stops there.",
 problem:[
  "Imagine a prompt edit that asks the model for shorter summaries. It reads well, and it works on the three examples you tried. Then users start getting summaries that drop the table of figures, and nobody noticed until someone complained.",
  "Nobody ran the rest of the test PDFs against the new prompt. A pipeline is the answer to that gap. It is a set of checks that every change must pass, and it runs the same way every time, so a rushed Friday afternoon cannot skip a step.",
  "This lesson covers three parts: the machine builds and checks every change, a failed check stops the change, and a passing change moves through a test copy and a small group of users before it reaches everyone."
 ],
 watch:{
  title:"Watch a change move through the pipeline",
  caps:[
   "You push a change to the shared code. The push starts the pipeline, so nobody has to remember to run the checks.",
   "The machine builds the app and runs the same checks every time: formatting, unit tests, and a small eval that asks the model fixed questions and scores the answers.",
   "A failed check stops the pipeline at that point. The change does not reach users, and the person who made it sees what failed.",
   "A pass sends the change to a test copy, then to a small share of users, then to everyone. If a stage goes wrong, the change can be rolled back quickly."
  ]
 },
 try:{
  title:"Run a change through the pipeline",
  intro:"The changes are invented for this lesson, and so are the 10,000 users. Each change has a different kind of fault.",
  notice:[
   "Pick “Bug a unit test catches” and keep “Unit tests” on. The pipeline stops at the tests, and no users see the change.",
   "Pick “Prompt edit that lowers the eval score” and turn off “Prompt eval”. The change gets past the unit tests, and the staged release limits it to 500 users. Turn “Staged release” off and all 10,000 meet it.",
   "Pick “Slow query that only shows with real traffic”. No check before release catches it. Compare the number of users who meet it with the staged release on and off."
  ]
 },
 example:{
  title:"A gate that decides pass or fail",
  intro:"The pipeline's decision is one function. It fails a change on a failed test, or on an eval score that drops more than the tolerance.",
  rows:[
   {code:"TOLERANCE = 0.02",note:"How far the eval score may drop before the change is stopped. Evals vary a little from run to run, so a small drop is allowed."},
   {code:"def gate(results, last_score):\n    if results['tests_failed'] > 0:\n        return 'fail', f\"{results['tests_failed']} unit test(s) failed\"\n    drop = last_score - results['eval_score']\n    if drop > TOLERANCE:\n        return 'fail', f\"eval score fell by {drop:.2f}, more than the tolerance\"\n    return 'pass', 'tests passed and the eval is within tolerance'",note:"Returns a decision and a reason. It compares the eval with the score from the last accepted version."},
   {code:"decision, reason = gate({'tests_failed': 0, 'eval_score': 0.84}, last_score=0.85)",note:"A change that scores 0.84 against 0.85 drops by 0.01, which is inside the tolerance."},
   {code:"print(decision + ': ' + reason)",note:"Prints `pass: tests passed and the eval is within tolerance`."},
   {code:"decision, reason = gate({'tests_failed': 0, 'eval_score': 0.75}, last_score=0.85)",note:"A change that scores 0.75 drops by 0.10, which is far beyond the tolerance."},
   {code:"print(decision + ': ' + reason)",note:"Prints `fail: eval score fell by 0.10, more than the tolerance`."}
  ],
  after:"A real pipeline runs this decision from its CI service after the tests and the eval finish. The decision is only as good as the eval set behind it."
 },
 fit:{
  text:"A pipeline suits any project where more than one person makes changes, and any app whose answers depend on prompts or model versions. Those changes need the same checks as code changes.",
  use:[
   "Every change to code, prompts and model versions",
   "Checks that run the same way every time, so nobody has to remember them",
   "Staged releases for changes that alter the answers users read"
  ],
  avoid:[
   "Trusting one eval run as exact. Scores move between runs, so compare with a tolerance.",
   "A pipeline so slow that people skip it",
   "A database change that breaks the previous version of the app"
  ],
  next:[
   {title:"Logs and metrics",why:"After a release, the metrics show whether users feel a change, which a test cannot."},
   {title:"Stopping old bugs returning",why:"Keeping old failures as tests stops the pipeline from missing them again."}
  ]
 },
 check:[
  {q:"A prompt edit passes every unit test, but its eval score drops by more than the allowed tolerance. Should it go to all users?",options:[
   {t:"Yes, because every unit test passed, so the change is safe",why:"Unit tests check the code's logic. A prompt change can pass them and still give worse answers, which only the eval catches."},
   {t:"No, the gate stops it because the eval fell beyond the tolerance",right:true,why:"A drop bigger than the tolerance is the signal the gate exists for. The change goes back to the author with the reason."},
   {t:"Yes, because eval scores are too noisy to trust on any single run",why:"Evals do vary between runs, which is why the gate allows a tolerance. A drop beyond that tolerance is still a signal to stop."}
  ],see:"watch"},
  {q:"Why does a staged release catch some problems that tests miss?",options:[
   {t:"Staged releases replace the need for unit tests in the pipeline",why:"Each check catches a different kind of fault. A staged release does not replace the tests that run before it."},
   {t:"Test copies carry more traffic than production, so faults show up",why:"A test copy carries only the traffic you send it, which is usually less than real use."},
   {t:"Some faults, such as a slow query, appear only under real traffic",right:true,why:"No test copy has the full mix of real traffic. A small share of real users shows the fault, and a rollback limits how many people it reaches."}
  ],see:"try"}
 ],
 deeper:{
  paras:[
   "Continuous integration (CI) means every change is built and checked automatically. Continuous delivery (CD) means every change that passes can be shipped, sometimes without a person pressing the button. Prompts and model versions are changes too, so they go through the same pipeline. A new model version can change every answer, so the eval belongs in the pipeline as much as the tests do.",
   "Evals vary from run to run, because a model's answers are not identical each time. The gate therefore compares with a tolerance, against the score of the last accepted version. A tolerance that is too tight blocks good changes, and one that is too loose lets real drops through. Track how often the gate stops a change, and adjust the tolerance from that record.",
   "Keep the pipeline fast, because people skip slow checks. Database changes must work with both the old and the new code while a release is partly rolled out, so a rollback does not break the data."
  ],
  sources:[
   {title:"GitHub Actions: understanding GitHub Actions",url:"https://docs.github.com/en/actions/get-started/understand-github-actions"},
   {title:"Continuous integration",url:"https://martinfowler.com/articles/continuousIntegration.html"}
  ]
 },
 recap:"Every change is built and checked the same way, and a failed check stops it. Passing changes reach users in stages, so a fault that only real traffic shows is found while it is still small."
}
