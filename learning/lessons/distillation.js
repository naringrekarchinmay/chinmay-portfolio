window.LESSON={
 id:"distillation",
 title:"Distillation",
 minutes:8,
 lede:"A small model can learn one job by studying a large model's answers, which can make that job faster and cheaper to run.",
 problem:[
  "Picture an invented support team that sorts incoming messages in real time. The best model they have is large and slow, and every message costs money to run through it. Most messages fall into a few familiar groups.",
  "Distillation trains a small model, the student, to copy a large one, the teacher. The teacher answers many inputs, and the student learns to give the same answers. The student is smaller and faster, and usually weaker outside the task it was trained on.",
  "The trick is in what the student learns from. A single right label says little. The teacher's full list of chances says which answers are close to each other, and a small model can learn a lot from that."
 ],
 watch:{
  title:"Watch a teacher pass on its judgement",
  caps:[
   "The teacher is big and slow, and it gives good answers. The student is small and fast, and it starts out knowing nothing about the task.",
   "The teacher answers many real questions. Those answers become the training material.",
   "The student learns from the answers, or from the teacher's full list of chances, which says more. A list such as “cat 70%, fox 25%, car 0.1%” shows what is close to what.",
   "The student does well on this job and is weaker on other work. Compare it with the teacher on new cases, not on the examples it learned from."
  ]
 },
 try:{
  title:"Compare the students",
  intro:"A toy in the page. The teacher is a formula that gives chances over three classes for 2D points. Each student is a small model trained on a few points, with hard labels or soft ones. Every run is seeded, and the panel averages over many seeds.",
  notice:[
   "Set the training points to 6. A hard label is only the teacher's top answer, and a soft one is its full list of chances. Soft labels match the teacher on 87.4% of fresh points on average, against 75.8% for hard ones. Go by the averages, not by the picture of one run.",
   "Set the training points to 100 and do the same comparison. The advantage is gone: hard labels come out slightly ahead, 96.0% against 95.2%. In this toy, soft labels help most when examples are few.",
   "Look at 12 and 30 points as well, where the lead of the soft labels shrinks. The panel averages 40 seeds and says how many of them each side won, so you can judge how steady the result is."
  ]
 },
 example:{
  title:"Temperature in Python",
  intro:"A softmax turns scores into chances that add up to 1. A temperature divides the scores first. The scores here are invented.",
  rows:[
   {code:"import math\n\ndef softmax(scores, temperature):\n    exps = [math.exp(s / temperature) for s in scores]\n    total = sum(exps)\n    return [round(e / total, 3) for e in exps]",note:"Turns scores into chances that add up to 1. A higher temperature flattens them."},
   {code:"scores = [5.0, 3.0, 0.0]",note:"Invented scores for three classes, such as cat, fox and car."},
   {code:"print(softmax(scores, 1))",note:"Prints `[0.876, 0.118, 0.006]` at temperature 1: the top class takes almost all of it."},
   {code:"print(softmax(scores, 4))",note:"Prints `[0.528, 0.32, 0.151]` at temperature 4: the smaller chances are much easier to see."}
  ],
  after:"The second list is the kind of soft target a student can learn from. The top answer is still the top answer, but the others now say something about the classes."
 },
 fit:{
  text:"Use distillation when one narrow task runs often, you have many real inputs, and you can measure the small model against the large one on the same cases.",
  use:[
   "A narrow, frequent task such as tagging or routing",
   "Cutting the cost of a task that the large model already does well",
   "A skill you can measure on your own cases"
  ],
  avoid:[
   "Distilling without checking the licence and terms of the teacher",
   "Judging the student on examples it trained on",
   "Expecting the student to match the teacher across every task"
  ],
  next:[
   {title:"Shrinking a model",why:"Another way to make a model smaller, by storing its numbers with fewer bits."},
   {title:"Rent or run it yourself",why:"Once the model is small, the next question is what it costs to run."}
  ]
 },
 check:[
  {q:"What can the teacher's full list of chances tell the student that one right label cannot?",options:[
   {t:"Which answer is certain to be correct",why:"The teacher can be wrong too, and its mistakes are copied into the student. The list helps by showing relations, not by being correct."},
   {t:"How big the student should be",why:"Distillation does not change the student's size. The student stays small on purpose, and the list only changes what it learns from."},
   {t:"Which answers are close to each other",right:true,why:"A list such as cat 70%, fox 25%, car 0.1% shows that fox is close to cat and car is far. One label cannot say that."}
  ],see:"watch"},
  {q:"Why compare the student with the teacher on new cases, not on the training examples?",options:[
   {t:"The student has seen the training examples",right:true,why:"A high score on examples it trained on proves little. New cases show whether the student learned the task."},
   {t:"New cases are always easier to score",why:"New cases are not easier. They are the test of whether the student learned the task rather than its examples."},
   {t:"The teacher can only label cases it has seen",why:"The teacher can label new cases too. The question is how well the student does on them."}
  ],see:"try"}
 ],
 deeper:{
  paras:[
   "A classifier ends with a score for each class, and a softmax turns those scores into chances that add up to 1. A temperature divides the scores before the softmax. At temperature 1, the top class dominates. At a higher temperature the chances flatten, so the small ones become visible to the student. The paper that introduced this idea calls these soft targets, and the student is trained to match them at the same raised temperature. Once trained, it runs at temperature 1.",
   "Distillation has costs. The teacher's mistakes are copied along with its skill, so a weak teacher gives a weak student. Some providers also write terms that forbid using their outputs to train rival models, so check the licence before you start. And the student is only as good as the questions you ask the teacher, so the inputs need to look like real traffic.",
   "Before you distil, compare with a small model plus a good prompt. Sometimes that is enough, and it costs nothing to train. If distillation wins, test the student on real cases from your own work, not only on questions you wrote to look like the teacher's training data."
  ],
  sources:[
   {title:"Distilling the knowledge in a neural network",url:"https://arxiv.org/abs/1503.02531"}
  ]
 },
 recap:"A student can learn a narrow task from a teacher's answers, and it copies the teacher's mistakes too. Judge it on new cases from your own work, and check the licence first."
}
