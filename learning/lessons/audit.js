window.LESSON={
 id:"audit",
 title:"Abuse and audit trails",
 minutes:8,
 lede:"Someone who finds a way to run up your costs can do it overnight. A log that shows who did what, when, and on whose behalf helps you find it and show what happened.",
 problem:[
  "One account sends requests all night. By morning the bill for model calls is far above a normal day, and nobody on the team was awake to stop it. This is sometimes called denial of wallet: the attack costs money instead of taking the service down.",
  "A cap on requests, tokens and money for each user stops a run like this. An audit log shows what happened afterwards: who did it, on whose behalf, and what was decided.",
  "An audit log is not a debug log. It is a record people rely on, so it has to be kept safe from quiet edits."
 ],
 watch:{
  title:"Watch a run cost money, then stop",
  caps:[
   "One account runs up a large bill overnight. This is denial of wallet: the attack costs money rather than breaking the service.",
   "Limit requests, tokens and money for each user, and stop at a cap. A cap turns a surprise bill into a request that is refused.",
   "An audit log records who did what, when, on whose behalf, and what was decided. Each entry is a line you can read later.",
   "Link each entry to the one before it with a hash. Change one entry and the chain breaks from that point on."
  ]
 },
 try:{
  title:"Edit the log, then set a spend limit",
  intro:"A log of 8 invented entries, each linked to the one before by a hash. The page works out the links for you.",
  notice:[
   "The page uses a short, simple hash so you can follow it. Real logs use SHA-256, as the example below does. Edit an entry, or delete one from the middle, and the chain breaks at that point. Delete the last entry and the chain still checks out. Only the copy of the latest hash shows that something is missing.",
   "Edit an entry and press “Recompute the rest”. The page rebuilds every hash after your change, so the chain looks valid again. This is why a copy of the latest hash has to be kept somewhere else, out of reach of anyone who can edit the log.",
   "Spend limiter: there are three normal users and one abuser. Choose how the abuser behaves, then limit each user by number of requests or by cost. A request limit misses a few huge requests, and a cost limit catches them. Set a limit too low and it cuts off normal users too."
  ]
 },
 example:{
  title:"A hash chain you can verify",
  intro:"Each entry stores a hash of its own record and the hash before it. Verify the log, change one entry, and verify again. It uses only the standard library.",
  rows:[
   {code:"import hashlib\nimport json\n\ndef entry_hash(prev, record):\n    text = prev + json.dumps(record, sort_keys=True)\n    return hashlib.sha256(text.encode('utf-8')).hexdigest()",note:"A SHA-256 hash of the previous hash and this record. Sorting the keys keeps the text the same every time."},
   {code:"def add(log, record):\n    prev = log[-1]['hash'] if log else 'start'\n    log.append({'record': record, 'hash': entry_hash(prev, record)})",note:"Adds an entry that is linked to the one before it."},
   {code:"def verify(log):\n    prev = 'start'\n    for i, item in enumerate(log):\n        if item['hash'] != entry_hash(prev, item['record']):\n            return f'broken at entry {i}'\n        prev = item['hash']\n    return 'chain intact'",note:"Recomputes every hash from the start, and reports the first entry that does not match."},
   {code:"log = []\nadd(log, {'who': 'sam', 'action': 'read_invoice', 'customer': 'acme'})\nadd(log, {'who': 'agent', 'action': 'edit_invoice', 'customer': 'acme'})\nadd(log, {'who': 'agent', 'action': 'read_invoice', 'customer': 'acme'})\nadd(log, {'who': 'sam', 'action': 'read_invoice', 'customer': 'birch'})\nprint(verify(log))",note:"Four invented entries, kept short. Real ones also hold the time, on whose behalf it was done and what was decided. Prints `chain intact`."},
   {code:"log[1]['record']['action'] = 'delete_invoice'\nprint(verify(log))",note:"Changes the action in entry 1 without updating its hash. Prints `broken at entry 1`. Python counts from 0, so that is the second entry, the one that was edited."}
  ],
  after:"Each hash depends on the one before it, so hiding a change means redoing every hash after it. Someone who can edit the log can do that, or cut entries off the end, and the chain still looks intact. To catch them, keep a copy of the latest hash where they can't edit it."
 },
 fit:{
  text:"Any app that a user can drive, or that calls a paid model, needs limits and a record of what happened. Decide the limits and how long to keep the record before the first user arrives.",
  use:[
   "Caps for each user on requests, tokens and money",
   "Audit entries for every action that changes data",
   "Alerts for odd patterns, such as heavy use in the middle of the night"
  ],
  avoid:[
   "Using the debug log as the audit log",
   "Writing private text, such as card numbers, into the audit log",
   "Keeping the audit log where the app itself can rewrite it"
  ],
  next:[
   {title:"Watching and cutting cost",why:"Spend caps and cost alerts are the same tools, used at a larger scale."},
   {title:"Logs and metrics",why:"Logs help you debug. An audit log has its own rules, and this lesson sets them out."}
  ]
 },
 check:[
  {q:"One account sends a huge number of requests overnight. Which control stops the bill growing without limit?",options:[
   {t:"A per-user cap on requests, tokens or money that ends the run",right:true,why:"A cap stops the run when a limit is reached. A log records what happened, but it does not stop anything."},
   {t:"A debug log with timestamps for every request and user",why:"A log records what happened. It does not stop a request, so the bill still grows."},
   {t:"A longer prompt with a clear warning about the cost of calls",why:"A prompt cannot limit spend. The model does not count requests or money for you."}
  ],see:"watch"},
  {q:"Last week one audit entry was edited, and the chain check still passes. What is the most likely reason?",options:[
   {t:"The edit was made before the log entry was first written",why:"The question says the entry was edited last week, after it was written. Text that was wrong from the start would pass, because the chain protects only what was recorded."},
   {t:"Someone rebuilt every hash, and no copy of the last survived",right:true,why:"If every hash is rebuilt and nothing outside the log holds the latest one, the chain looks valid. A copy of the latest hash kept elsewhere lets you compare."},
   {t:"Hashes cannot detect edits at all, so a check is always blind",why:"A hash changes when its input changes, so a single edit breaks the chain at that entry, as the try panel shows."}
  ],see:"try"}
 ],
 deeper:{
  paras:[
   "An audit log has its own rules. Make it append-only, keep it apart from the people and code it watches, and limit who can read it. Keep private text out of it, such as card numbers or full messages, and store an identifier that points to the record instead.",
   "Decide how long to keep each kind of entry, and write the reason down. Keeping every log forever costs storage and widens what a breach can expose. Deleting them too soon removes the evidence you need. Tie each period to the reason you keep the entry.",
   "Watch for odd patterns, such as one account active at three in the morning, a sudden jump in requests, or the same request repeated many times. A cap for each user still lets through someone who opens many accounts, so add a cap for the whole app too."
  ],
  sources:[
   {title:"OWASP LLM10:2025 unbounded consumption",url:"https://genai.owasp.org/llmrisk/llm102025-unbounded-consumption/"},
   {title:"OWASP logging cheat sheet",url:"https://cheatsheetseries.owasp.org/cheatsheets/Logging_Cheat_Sheet.html"}
  ]
 },
 recap:"Cap what each user can spend, and record what each action did and who asked for it. Keep a copy of the latest hash out of reach of anyone who can edit the log, and a quiet change will show."
}
