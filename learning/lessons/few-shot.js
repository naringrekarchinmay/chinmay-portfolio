window.LESSON={
 id:"few-shot",
 title:"Teaching by example",
 minutes:8,
 lede:"Show a model a few finished answers and it copies the pattern. It copies what it sees, including parts you didn't mean to teach.",
 problem:[
  "A support team gets messages from customers, and each one must be sent to the right queue. The team uses three codes. T1 means something is broken. B2 means money, invoices or plans. F3 means a request for something new.",
  "Ask the model for a code without explaining them, and it makes up its own, such as SUPPORT01. You could describe the codes in words. Or you could show it a few messages with their correct codes, which is often a quick way to fix the format.",
  "This is called few-shot prompting. The examples are the few shots. The question is whether they teach the model the right thing, and that is what this lesson tests."
 ],
 watch:{
  title:"Watch the examples change the answers",
  caps:[
   "With no examples, the model is asked for a code and invents its own format. Its replies look like SUPPORT01 or N/A, and none of the eight test messages gets the right code.",
   "One example is not enough. It says T2 for almost every message, a code the team never uses, and scores 1 of 8.",
   "Six examples, two for each code, raise the score to 6 of 8. But every F3 request comes back as T1, so the examples taught the format better than the meaning.",
   "Put the rule in words, and the model scores 8 of 8. The eight test messages were kept apart from the examples."
  ]
 },
 try:{
  title:"Choose what the model sees",
  intro:"Pick how many examples the prompt has, or the written rule. You will see the prompt text, the reply for each of the eight test messages, and the score.",
  notice:[
   "With no examples, or one, the replies are wrong for almost every message. One example made the model repeat T2 for seven messages.",
   "With three examples it copies the shape of the codes, such as T4, C4 and D4, which is the letter and number pattern without the meaning. Only one of its eight replies is right.",
   "With six examples it scores 6 of 8. Both misses are F3 requests labelled T1. Choose “rule” to see the written rule score 8 of 8, and “rule + 6” to see that adding the examples changes nothing on these messages."
  ]
 },
 example:{
  title:"Build the prompt and score the replies",
  intro:"Nothing below calls the model. The six examples and eight test messages are the ones we used. The replies are the recorded outputs for six examples, and the code scores them against the right codes.",
  rows:[
   {code:"examples = [\n    (\"I can't log in on my phone.\", 'T1'),\n    ('I need a refund for March.', 'B2'),\n    ('Could you support Spanish?', 'F3'),\n    ('The search box does nothing.', 'T1'),\n    ('Why did my price go up?', 'B2'),\n    ('Please add a calendar view.', 'F3'),\n]",note:"Six examples, two for each code, each paired with its correct code."},
   {code:"def build_prompt(examples, message):\n    shots = '\\n'.join(f'Message: {m}\\nCode: {c}' for m, c in examples)\n    return f'{shots}\\nMessage: {message}\\nCode:'",note:"Puts the examples first, in the same format, and ends with an empty `Code:` for the model to finish. The examples are sent with every call."},
   {code:"tests = [\n    ('The app closes itself whenever I open settings.', 'T1'),\n    ('I was charged twice this month.', 'B2'),\n    ('Can you add a dark theme?', 'F3'),\n    ('My password reset email never arrives.', 'T1'),\n    ('Please move me to the yearly plan.', 'B2'),\n    ('It would be great to export to Excel.', 'F3'),\n    ('The invoice shows my old address.', 'B2'),\n    ('Pages take a minute to load since Tuesday.', 'T1'),\n]",note:"Eight test messages, none of them used as examples. Each has the code a person on the team would give it."},
   {code:"recorded = ['T1', 'B2', 'T1', 'T1', 'B2', 'T1', 'B2', 'T1']\nright = [code for _, code in tests]\nprint(sum(r == c for r, c in zip(recorded, right)), 'of', len(right), 'right')",note:"The recorded replies for six examples, in the same order as the tests. Prints `6 of 8 right`."},
   {code:"wrong = [m for (m, c), r in zip(tests, recorded) if r != c]\nprint(wrong)",note:"Prints `['Can you add a dark theme?', 'It would be great to export to Excel.']`. Both are requests for something new, and both were labelled T1."}
  ],
  after:"The score is only as good as the test messages. Eight is far too few to rank prompts reliably, so use a larger set before you choose."
 },
 fit:{
  text:"Use examples when the output has a format or style that is hard to describe, or when a few cases show the job more clearly than a rule does. Pick examples that cover every label you need.",
  use:[
   "Fixing the format of a reply, such as a code, a date or a short label",
   "Matching a house style, such as tone or length",
   "Giving a rule a worked case when the rule alone is unclear"
  ],
  avoid:[
   "Showing only the common labels. The rare ones may then never come back.",
   "Scoring a prompt on the same messages you used as examples. That measures copying.",
   "Adding examples to every call without checking. They cost input tokens each time."
  ],
  next:[
   {title:"Getting reliable JSON",why:"Once the reply has a format, you can ask for a fixed shape that your code can read."},
   {title:"Choosing what the model sees",why:"Examples are part of the context, so each one competes with everything else you send."}
  ]
 },
 check:[
  {q:"Your six examples score 6 of 8, and both misses are the same label. What is the most useful next step?",options:[
   {t:"Add more examples of every label, so the prompt gets longer",why:"That raises the cost of each call, and nothing shows it fixes F3. Check which label is missing its meaning first."},
   {t:"Write the rule in words and test it on the same eight messages",why:"A written rule did work in our recording. But each time you adjust a prompt to fit these eight, they become a weaker test, so you need fresh messages too."},
   {t:"Study the wrong replies, then test a label rule on new messages",right:true,why:"The misses show where the examples fail to teach. A rule written for that label, tested on messages you have not used, shows whether the fix holds."}
  ],see:"watch"},
  {q:"Why does the score on 8 test messages say little on its own?",options:[
   {t:"Eight messages are so few that one miss moves the score a lot",right:true,why:"Each miss is worth an eighth of the score. A small test can flatter a prompt or hide a real weakness, so use more messages before you choose."},
   {t:"A model always scores lower on short messages than long ones",why:"Nothing in our recording shows that. The problem is the size of the test, not the length of the messages."},
   {t:"The examples are the test, so the score is always close to 100",why:"Examples used as tests measure copying. The test messages in this lesson were kept apart from the examples for that reason."}
  ],see:"try"}
 ],
 deeper:{
  paras:[
   "Examples do three jobs. They show the format, such as a bare code and nothing else. They show the style, such as how short the answer is. And they show which labels exist. A label that never appears in the examples gives the model little to go on. So choose examples that cover every label, the rare ones too, and mix their order.",
   "Examples cost tokens on every call. Six examples are sent again with each message, which adds to the input cost. A written rule is often shorter. On these eight messages the rule alone scored 8 of 8, the same as the rule plus six examples. That is a result for this test only. The cheapest prompt that scores well on your own test set is usually the one to keep.",
   "These numbers come from one model, Qwen3.5 9B, run at temperature 0 on one laptop, so a rerun should give the same or nearly the same replies. Eight test messages are a very small test, and a difference of one or two messages is not a reliable measure. A real team would use a larger set and keep it apart from anything used as an example."
  ],
  sources:[
   {title:"Language models are few-shot learners",url:"https://arxiv.org/abs/2005.14165"}
  ]
 },
 recap:"Examples are good at showing a format or a style. If you can put the rule in words, write it down as well. Test on messages you didn't use as examples, and keep only what earns its cost."
}
