window.LESSON={
 id:"fine-tune-or-not",
 title:"Prompt, RAG or fine-tune?",
 minutes:8,
 lede:"Before you train a model, check whether a better prompt or a lookup would do the job. Training is usually the last of the three to try.",
 problem:[
  "Picture an invented support bot for a bike shop. It quotes the refund rules from memory and gets them wrong. It also writes in a chatty style that the legal team dislikes. Before anyone changes anything, the question is what the model is missing: instructions, facts or a skill.",
  "There are three tools for this, and each does a different job. Prompting changes what the model is told in each request. RAG (retrieval-augmented generation) looks up your documents when a question comes in and places the matching parts in the prompt. Fine-tuning trains the model on examples, which changes the numbers inside it.",
  "People often reach for fine-tuning first, because it sounds like the serious option. It takes the most data and work of the three, and it is the wrong place to keep facts that change. Try the three from cheapest to most costly, and measure each one."
 ],
 watch:{
  title:"Watch one problem get a method",
  caps:[
   "The bot gets the refund rules wrong and writes in the wrong tone. The first job is to find out what is missing: instructions, facts or a skill.",
   "Prompting changes what the model is told, in the request itself. It takes minutes to try, and you can undo it at once.",
   "RAG gives the model facts it can look up in your documents, and it can cite them. When the rules change, you update the documents and the model stays the same.",
   "Fine-tuning changes the model's own numbers. It suits a steady style, a fixed format and narrow skills, and it is a poor place to keep facts that change."
  ]
 },
 try:{
  title:"Pick a method for each case",
  intro:"The cases are invented. Pick prompt, RAG, fine-tune or a mix, and read the reasoning. Then move the sliders to see what changes the advice.",
  notice:[
   "Take the case “answers must quote this week's prices”. Choose fine-tune first and read the reasoning. It points out that the prices change every week, so a trained model would be out of date soon after training. Then choose RAG, which fits.",
   "Take “always reply in our legal format”. Once there are enough examples, the advice moves toward fine-tuning, because a format is a steady pattern. Move “Examples you have” down to a handful and the advice falls back to a prompt.",
   "Raise “How often facts change” to monthly or more, and the advice adds RAG. Raise “Requests a month” to a million or more. High volume can make a cheaper model worth a look, but only after its quality is measured. These cut-offs are a rule of thumb we chose, not a measured law."
  ]
 },
 example:{
  title:"A rule of thumb in Python",
  intro:"Three invented cases and a short rule, written as ordinary Python. You can change the thresholds and run it again.",
  rows:[
   {code:"def advise(needs):\n    if needs['facts_change']:\n        return 'RAG: the facts change, so look them up.'\n    if needs['style_or_format'] and needs['examples'] >= 200:\n        return 'Fine-tune: a steady style, with enough examples to train on.'\n    return 'Prompt: try better instructions first, and measure.'",note:"Checks the facts first, then the style and the number of examples, and falls back to a prompt. The 200 is a rule of thumb."},
   {code:"first_case = {'facts_change': True, 'style_or_format': False, 'examples': 0}",note:"An invented case: the facts change, and there are no examples."},
   {code:"second_case = {'facts_change': False, 'style_or_format': True, 'examples': 1000}",note:"An invented case: a steady style with a thousand examples."},
   {code:"third_case = {'facts_change': False, 'style_or_format': False, 'examples': 3}",note:"An invented case: a plain task with three examples."},
   {code:"for needs in [first_case, second_case, third_case]:\n    print(advise(needs))",note:"Prints `RAG: the facts change, so look them up.`, then `Fine-tune: a steady style, with enough examples to train on.`, then `Prompt: try better instructions first, and measure.`"}
  ],
  after:"The rule is a starting point. The eval you run on your own cases decides, not the rule."
 },
 fit:{
  text:"Use this order whenever a model misses your task: prompt first, then RAG for facts, then fine-tuning for style and format. Measure at every step.",
  use:[
   "Choosing between a prompt, RAG and training for a new task",
   "Facts that change, such as prices and policies, with RAG",
   "A steady style or format, once you have hundreds of good examples"
  ],
  avoid:[
   "Fine-tuning first because it sounds more serious",
   "Putting facts that change into training data",
   "Skipping the test set, so you cannot tell whether a change helped"
  ],
  next:[
   {title:"Why RAG exists: the whole pipeline",why:"The lookup step from this lesson, built in full."},
   {title:"LoRA",why:"A cheaper way to fine-tune, for when training is the right call."}
  ]
 },
 check:[
  {q:"The model must quote this week's prices. Which method fits best?",options:[
   {t:"Fine-tune it on last week's prices",why:"Training fixes the numbers in the model at one moment. The next price change would need another round of training."},
   {t:"RAG, looking up the current price list",right:true,why:"The prices live in documents you can update. The model reads the current ones for each question and can cite the one it used."},
   {t:"Ask it to remember the prices from its training data",why:"A model only knows what was in its training data. It cannot know this week's prices unless they are given to it."}
  ],see:"watch"},
  {q:"Your prompt keeps missing the legal format, and fine-tuning is on the table. What should you do first?",options:[
   {t:"Build a test set and measure the prompt against it",right:true,why:"A held-out set shows how often answers pass. Without one, you cannot tell whether a later change helped."},
   {t:"Write hundreds of training examples straight away",why:"Examples take the most effort. Write them only after a test shows that a better prompt cannot fix the format."},
   {t:"Fine-tune now, since it is always the most accurate",why:"Fine-tuning is not always the most accurate. It can make the model worse at other skills and must be redone when the base model changes."}
  ],see:"try"}
 ],
 deeper:{
  paras:[
   "A prompt only changes the input, so trying one costs a few test requests, and undoing it means changing the text back. RAG adds a step before the model: a search over your documents, with the results placed in the prompt as text. The model can cite them, and the answer changes when the documents change, with no retraining. Its quality depends on the search, though. If a near miss is retrieved, the model can use it with confidence.",
   "Fine-tuning adjusts the weights on examples of good answers. That is why it suits style and format, which are patterns in how answers look. Facts are harder. A fact learned in training is fixed at the date of training, and you cannot easily check which facts the model absorbed. Narrow training can also make the model worse at tasks it used to handle, which is why you test for forgetting as well as for the new skill.",
   "The test set is what makes the order work. Keep a held-out set of examples that you never train on or tune against, and run it after every change. A fine-tuned model has to be trained again when the base model changes, so keep the data and the test set in a form you can rerun. The methods also combine: a fine-tuned model can answer in the right format while RAG supplies the current facts."
  ],
  sources:[
   {title:"RAG vs fine-tuning: pipelines, tradeoffs, and a case study on agriculture",url:"https://arxiv.org/abs/2401.08406"},
   {title:"Fine-tuning or retrieval? Comparing knowledge injection in LLMs",url:"https://arxiv.org/abs/2312.05934"}
  ]
 },
 recap:"Try a better prompt first, then add RAG when the model needs facts it can look up. Fine-tune for a steady style or format, once you have enough examples to train on and to test with."
}
