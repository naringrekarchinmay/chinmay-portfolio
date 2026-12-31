window.LESSON={
 id:"batch",
 title:"Batch inference",
 minutes:7,
 lede:"Batch processing sends a large set of requests as one job, to be done later at a lower price. It suits work that nobody is waiting for.",
 problem:[
  "Suppose a team has a million documents to label by topic, and nobody is waiting for any one of them. Sending a million live requests and waiting for each answer is the wrong shape for that job. It is slow to manage, and each request is charged at the full live price.",
  "**Batch processing** hands the provider one file that holds all the requests. The provider runs them when it has spare capacity and returns the results later. At the time of writing (December 2026), Anthropic and OpenAI both offer batches at 50% of the standard price, and both give a 24 hour limit. Anthropic says most batches finish in less than an hour, but a batch can take up to the full 24 hours, and requests that haven't run by then expire and have to be sent again.",
  "Batch trades time for money. It fits work that can wait and does not fit a deadline shorter than 24 hours. Results also come back in any order, so each one has to be matched to its input by an id, never by its position in the file."
 ],
 watch:{
  title:"Watch a million labels go as one batch",
  caps:[
   "A million documents need labels, and nobody is waiting for any one of them. That makes the job a good fit for batch rather than live requests.",
   "The requests are handed over in a file, not sent one by one. Services cap the size of a batch, so a real job this big would go in as several. The provider runs them when it has room, so the work fits around other demand instead of competing with it.",
   "Results come back within hours, each with its own id, in any order. Matching by id is the only safe way to join them to the inputs.",
   "Some requests fail. Only those are sent again, so the work already done is not repeated."
  ]
 },
 try:{
  title:"Plan a batch against a live run",
  intro:"Plan a labelling job. The prices and the live rate limit are made up. The batch discount starts at 50%, the figure both services advertise at the time of writing.",
  notice:[
   "Set the number of items, the tokens each, the price and the deadline in hours. Compare the cost and time of a live run with a batch. If the deadline is under 24 hours, the batch line says it does not fit.",
   "Change the live rate limit to see how the live time moves. The limit is in tokens a minute, so a lower one shows up as a longer live run. The batch line doesn't change.",
   "Shuffle the results file, which has two failures. Compare “match by position” with “match by id”. Matching by position gives most documents another document's label, with no error. Matching by id gets all six returned labels right and leaves two gaps. Send the 2 failed ones again to fill them."
  ]
 },
 example:{
  title:"Join results back to inputs by id",
  intro:"The inputs and results below are invented. The results come back shuffled and with two failures, as a real batch can.",
  rows:[
   {code:"inputs = {'doc-1': 'Refund request', 'doc-2': 'Shipping delay', 'doc-3': 'Broken item', 'doc-4': 'Store hours'}",note:"Four documents, each with an id that never changes."},
   {code:"results = [\n    {'id': 'doc-4', 'error': 'timeout'},\n    {'id': 'doc-3', 'label': 'damage'},\n    {'id': 'doc-2', 'error': 'rate limited'},\n    {'id': 'doc-1', 'label': 'billing'},\n]",note:"The results in no particular order, with two failures. Each result names its document by id."},
   {code:"labels, failed = {}, []\nfor r in results:\n    if 'error' in r:\n        failed.append(r['id'])\n    else:\n        labels[r['id']] = r['label']",note:"Joins each result to its id. Failed results go into a list, so only those are sent again."},
   {code:"print('labelled:', sorted(labels.items()))",note:"Prints `labelled: [('doc-1', 'billing'), ('doc-3', 'damage')]`. Each label is matched to the right document."},
   {code:"print('send again:', sorted(failed))",note:"Prints `send again: ['doc-2', 'doc-4']`. Only the two failed documents go into the next batch."}
  ],
  after:"Matching by position would have paired the first result with doc-1, and the first result here belongs to doc-4."
 },
 fit:{
  text:"Use batch for large jobs where nobody waits for each answer and the deadline is a day or more. Use live requests for anything a person is waiting on.",
  use:[
   "Labelling, tagging or summarising large sets of documents",
   "Evaluations and analyses that can wait a full day",
   "Re-running only the failed items from an earlier batch"
  ],
  avoid:[
   "Batching a job with a deadline under 24 hours",
   "Matching results to inputs by position. The results can come back in any order.",
   "Sending a million items before a small sample has been checked"
  ],
  next:[
   {title:"Watching and cutting cost",why:"Batch is one of the levers for cutting cost, and this lesson shows how to weigh it against the others."},
   {title:"Fast for one, fast for many",why:"Batching on your own hardware changes throughput, and the same trade-off appears there."}
  ],
 },
 check:[
  {q:"Your results are needed in 6 hours. Why might a batch not fit this job?",options:[
   {t:"Batch prices are higher than live prices at this volume",why:"Batch is half the standard price, so the price does not explain the problem."},
   {t:"A batch may take up to 24 hours",right:true,why:"The discount does not help if the results arrive too late. A 6 hour deadline is shorter than the batch window."},
   {t:"Batch needs a customer to be waiting on the screen",why:"That is the reverse. Batch is for work that nobody is waiting for."}
  ],see:"problem"},
  {q:"The results file comes back in a different order from the inputs. Why match by id rather than by position?",options:[
   {t:"Position only goes wrong when a request fails",why:"The order can change even when nothing fails, so position can go wrong with no error at all."},
   {t:"The order of the results is not guaranteed",right:true,why:"Each result carries its own id, so matching by that id keeps every label with its document."},
   {t:"Ids make the results file smaller",why:"Ids are for matching, not for size. The reason to use them is that the order can change."}
  ],see:"example"}
 ],
 deeper:{
  paras:[
   "Check a small sample before you send the whole file. Run a few dozen items through the batch, read the answers, and fix the prompt if they are wrong. A discount on a bad prompt only gives you a cheaper set of wrong labels. Services also limit how many requests one batch can hold. Anthropic's limit is 100,000, so a million documents means at least ten batches. Give every item a unique id that stays the same across runs, so you can match results and resend only the failures. Keep a record of the prompt and the model version with the results. A later run may use a different one, and then the labels will not be directly comparable.",
   "On your own hardware, batching works differently. Sending several requests together lets the graphics chip work on larger pieces at once, which tends to raise how much of the chip is used. Each request may then wait a little longer, which is the same trade-off explored in the throughput lesson.",
   "The batch discount applies to the tokens you pay for. It does not improve the answers, so it pays off most once a prompt is already working well."
  ],
  sources:[
   {title:"OpenAI: batch API",url:"https://platform.openai.com/docs/guides/batch"},
   {title:"Claude API: batch processing",url:"https://platform.claude.com/docs/en/build-with-claude/batch-processing"}
  ]
 },
 recap:"Batch processing trades waiting time for a lower price. Use it for large jobs that nobody is waiting on, check a sample first, and match every result to its input by id."
}
