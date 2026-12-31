window.LESSON={
 id:"filters",
 title:"Filtering by metadata",
 minutes:6,
 lede:"Some notes are out of date, and some only certain people may read. A search can rank them, but only a filter can keep them out.",
 problem:[
  "A staff member asks how long they have to bring a bike back. The handbook has two versions of the returns policy. The old 2023 version scores a little higher on meaning, 0.863 against 0.857 for the 2026 version, so a plain search ranks it first. Its advice is out of date: 14 days, where the current policy allows 30 days for a bike ridden less than 50 km.",
  "The same problem applies to access. The salary bands note is for managers only. A search that ranks by meaning has no idea who is asking, so it can return that note to a mechanic who asks about pay.",
  "The fix is metadata: facts stored with each note, such as its year, its department and who may read it. A filter uses those facts to drop notes before or after the ranking. The note's text does not have to say “2023” or “managers only”."
 ],
 watch:{
  title:"Watch a filter decide what is allowed",
  caps:[
   "The two return policies, 2023 and 2026, look almost the same to a search. The old one scores 0.863 and the current one scores 0.857, so the old one ranks first.",
   "Each note carries facts beside its text: the year, the department and who may read it. These facts are stored with the note, not inside its words.",
   "The filter runs first and removes what this reader may not see or what is out of date. The search then ranks only the notes that are left.",
   "Who may read a note is a rule for your database to enforce. It should never rest on a line in the prompt, because a clever question can talk a model around a line like that."
  ]
 },
 try:{
  title:"Filter the handbook",
  intro:"Pick a question and some filters. The notes that survive are ranked as usual. The scores are the recorded ones for the question you choose.",
  notice:[
   "Choose “How long do I have to bring a bike back?”, set the department to shop, the earliest year to 2026 and the role to staff. The 2023 policy drops out, and the 2026 policy ranks first.",
   "Switch from filtering before the search to filtering after the top three, and clear the year. With department shop and role staff, the filter-first view keeps three notes. The filter-after view keeps two, because the filter removes a note that the top three had already chosen.",
   "Choose “What does E-204 mean?”, filter before the search, and set the department to people. As a manager you see the salary bands note first, though it has nothing to do with the question. Switch the role to staff and it is gone, whatever its score."
  ]
 },
 example:{
  title:"Filter, then rank",
  intro:"The scores are the real ones for “How long do I have to bring a bike back?”. The example runs without a model, and it compares filtering before the search with filtering after the top three.",
  rows:[
   {code:"docs = [\n    {'id': 'd2', 'dept': 'shop', 'year': 2023, 'access': 'all', 'score': 0.8633},\n    {'id': 'd1', 'dept': 'shop', 'year': 2026, 'access': 'all', 'score': 0.857},\n    {'id': 'd15', 'dept': 'people', 'year': 2026, 'access': 'all', 'score': 0.756},\n    {'id': 'd3', 'dept': 'shop', 'year': 2026, 'access': 'all', 'score': 0.6454},\n    {'id': 'd14', 'dept': 'people', 'year': 2026, 'access': 'managers', 'score': 0.4981},\n]",note:"Five of the 28 notes with their real scores for this question, plus the fields a filter can use. The panel above searches all 28, so its lists can differ."},
   {code:"def allowed(doc, role):\n    return doc['access'] == 'all' or role == 'manager'",note:"Staff can read notes marked for everyone. Managers can read every note."},
   {code:"def search(role, dept=None, year=None, k=3):\n    hits = [d for d in docs if allowed(d, role)]\n    if dept:\n        hits = [d for d in hits if d['dept'] == dept]\n    if year:\n        hits = [d for d in hits if d['year'] >= year]\n    return [d['id'] for d in sorted(hits, key=lambda d: d['score'], reverse=True)[:k]]",note:"Filters first, then ranks what is left by score and keeps the top k."},
   {code:"def top_then_filter(role, dept, k=3):\n    top = sorted(docs, key=lambda d: d['score'], reverse=True)[:k]\n    return [d['id'] for d in top if allowed(d, role) and d['dept'] == dept]",note:"The other order: take the top k by score, then filter. It can return fewer than k notes."},
   {code:"print(search('staff', dept='shop'))\nprint(top_then_filter('staff', dept='shop'))\nprint(search('staff', dept='people'))\nprint(search('manager', dept='people'))",note:"Prints `['d2', 'd1', 'd3']`, then `['d2', 'd1']`, `['d15']` and `['d15', 'd14']`. The first is filter first for staff in shop, and it keeps three. The second filters the top three afterwards and keeps two. The third hides the salary bands from staff. The fourth shows it to a manager."}
  ],
  after:"Filtering first is the safer habit. Filtering after the top three is only safe when you can accept getting fewer than three notes back, or none at all."
 },
 fit:{
  text:"Metadata helps wherever notes differ in age, owner, team or who may read them. Attach the facts when a document is loaded, so every later search can use them.",
  use:[
   "Policies that change over time, filtered by year or version",
   "Notes that some people may not see, such as pay bands",
   "Separate teams or customers, so one never sees another's notes"
  ],
  avoid:[
   "Putting access rules only in the prompt. A model can be talked around, but a filter in your database runs whatever the question says.",
   "Filtering after a top-k cut when you need a full set of results",
   "Filters so narrow that the index struggles to find enough matching notes. Test the filtered search with the filter you will really use."
  ],
  next:[
   {title:"Finding data fast",why:"Filters and indexes work together, and a very selective filter changes how the search runs."},
   {title:"One customer never sees another's data",why:"A filter is the first step in keeping each person's notes private."}
  ]
 },
 check:[
  {q:"The 2023 and 2026 policies score almost the same. What does a year filter do that a higher score cannot?",options:[
   {t:"It removes the old policy from the search, whatever its score",right:true,why:"A score only orders the notes. A filter decides which notes take part at all, so an out of date policy cannot rank first."},
   {t:"It lowers the meaning score of the old policy by a fixed amount",why:"A filter does not change any score. It only decides which notes take part in the ranking."},
   {t:"It lets the model choose the newer policy when it writes the answer",why:"The model only sees what it is given. If the old note reaches it, the model can still quote it, which is why the filter has to come first."}
  ],see:"watch"},
  {q:"A staff member gets two notes back, not three, from a search that filters after taking the top three. Why?",options:[
   {t:"The model refuses to answer for staff and drops the rest of the notes",why:"Nothing here involves the model. The shorter list comes from the filter."},
   {t:"The notes are too short to rank well, so the filter drops some",why:"Length is not the issue here. The count drops because the filter removes notes after they were already chosen."},
   {t:"The filter ran after the cut, and one of the top three did not match it",right:true,why:"The top three is picked first. A note the filter removes leaves a gap, and nothing fills it from further down the list."}
  ],see:"example"}
 ],
 deeper:{
  paras:[
   "A filter is a condition on the metadata, such as a year of 2026 or later, or a department of shop. Most vector stores let you combine a condition like this with the similarity search. Filtering before the search narrows what has to be compared. How an approximate index handles a strict filter depends on the database, and a very strict filter can leave it short of matching notes. So test the filtered search with the filter you will really use.",
   "The facts you attach must be right. A year that was never filled in, or a note tagged with the wrong department, will quietly vanish from some searches. Set these facts when a document is loaded, check a sample by eye, and record the filters used for each search, so that a missing answer can be traced back to its cause.",
   "A model can turn a request such as “this year's policy” into a filter. Check what it writes before it runs. A filter that is slightly wrong still returns results, so nothing signals the mistake unless you look for it."
  ],
  sources:[
   {title:"pgvector: filtering",url:"https://github.com/pgvector/pgvector#filtering"}
  ]
 },
 recap:"Filters decide which notes may take part in a search, so use them for dates, owners and access. Filter before you search, and never rely on the prompt to hide a note."
}
