window.LESSON={
 id:"tenants",
 title:"One customer never sees another's data",
 minutes:8,
 lede:"When two firms share one search index, one missing filter can show one firm's notes to the other. The wall has to be built into the query, not into the prompt.",
 problem:[
  "Alder and Birch are two firms that use the same assistant. Both have notes in one search index: price lists, plans, and private notes for managers. A member of Birch's staff asks a question, and the closest note in the whole index belongs to Alder.",
  "Asking the model in the prompt to answer only for the user's own firm is not a wall. The prompt is only text, and the search has already returned the wrong note before the model reads anything.",
  "The wall has to be a filter in the query. The firm must come from the login, never from the words the user typed."
 ],
 watch:{
  title:"Watch a search cross a wall",
  caps:[
   "Two companies' notes sit in one index, side by side.",
   "A search with no filter returns the closest note, whoever owns it. Here that note belongs to the other firm.",
   "Filter by owner inside the query, and take the owner from the login, never from the words in the prompt.",
   "Caches, logs, files and fine-tuned models need the same wall. A cache key that leaves out the owner can serve one firm's answer to another."
  ]
 },
 try:{
  title:"Ask as each firm, with each design",
  intro:"An index with 10 invented notes for two firms, Alder and Birch. Some notes are private to managers. Each search returns the top 3 notes. Choose who is asking and how the search is filtered, then compare the results.",
  notice:[
   "Choose who is asking: Alder staff, Alder manager or Birch staff. Pick one of the two questions, then a design: no filter, “asked nicely in the prompt”, filter after search, or filter in the database. The results show which notes came back, and mark as a leak any that belong to the other firm, or that only managers may see.",
   "Try the same question under each design, and watch which notes come back. Filtering after the search stops the leak but leaves fewer than 3 notes, because blocked notes used up places. Filtering in the database fills the places with notes this person may see.",
   "Add the answer cache. Its key holds only the question, so both Birch staff and Alder staff get an Alder manager's answer, even with the database filter on. Put the firm and role in the key to stop it."
  ]
 },
 example:{
  title:"A query helper that always adds the firm",
  intro:"A small database of notes for two firms, in SQLite. The firm comes from the login, and the helper adds it to every query. It uses only the standard library.",
  rows:[
   {code:"import sqlite3\n\ndb = sqlite3.connect(':memory:')\ndb.execute('CREATE TABLE notes (firm TEXT, body TEXT, private INTEGER)')",note:"An in-memory database. It holds the firm, the note and a flag for private notes."},
   {code:"db.executemany('INSERT INTO notes VALUES (?, ?, ?)', [\n    ('Alder', 'Alder price list for spring', 0),\n    ('Alder', 'Alder manager: salary review', 1),\n    ('Birch', 'Birch opening hours', 0),\n    ('Birch', 'Birch manager: the bonus plan', 1),\n])",note:"Four invented notes for two firms. Two are private to managers."},
   {code:"def search_notes(login_firm, word, is_manager):\n    sql = 'SELECT body FROM notes WHERE firm = ? AND body LIKE ?'\n    if not is_manager:\n        sql += ' AND private = 0'\n    rows = db.execute(sql, (login_firm, f'%{word}%'))\n    return [body for (body,) in rows]",note:"The firm is always in the query, and your code takes both the firm and the manager flag from the login. The search text cannot change them."},
   {code:"print(search_notes('Alder', 'Alder', False))",note:"Prints `['Alder price list for spring']`. Alder staff see only Alder's public note."},
   {code:"print(search_notes('Birch', 'Birch', False))",note:"Prints `['Birch opening hours']`. Birch staff see Birch's public note."},
   {code:"print(search_notes('Birch', 'Alder', False))",note:"Prints `[]`. Birch asks for an Alder word, and nothing from Alder comes back."},
   {code:"print(search_notes('Alder', 'manager', True))",note:"Prints `['Alder manager: salary review']`. A manager sees the private note of their own firm only."}
  ],
  after:"The firm never comes from the search text. A test should try to cross the wall on purpose, for example asking as Birch for an Alder word, and expect nothing back. The same idea works in Postgres, where the database can enforce the filter itself."
 },
 fit:{
  text:"Any multi-user app with a search index, a cache or a vector store needs a wall between customers. The wall must live in code and data, not in the prompt.",
  use:[
   "Taking the tenant from the login session, and never from the request text",
   "A test that tries to read across the wall and expects nothing back",
   "A copy of the source permissions in the index, updated when people leave"
  ],
  avoid:[
   "Writing the firm's name into the prompt as the only control",
   "A cache key that leaves out the owner",
   "Trusting the search ranking to keep customers apart"
  ],
  next:[
   {title:"Filtering by metadata",why:"An owner filter in a vector index is a metadata filter, the same tool this lesson uses."},
   {title:"Login and permission",why:"The owner in the filter has to come from a verified login."}
  ]
 },
 check:[
  {q:"Birch staff ask a question, and the search returns a note from Alder. The prompt says “only answer about Birch”. What is the real fault?",options:[
   {t:"The prompt is too short",why:"Length is not the fault. The prompt is text the model reads, so it cannot stop the search returning another firm's note."},
   {t:"The search has no filter on the owner",right:true,why:"The search returned the closest note, whoever owns it. The wall has to be a filter in the query, with the firm taken from the login."},
   {t:"The model needs a larger context window",why:"A bigger window only lets the model read more of the notes it already has. The wrong note was already in the results."}
  ],see:"watch"},
  {q:"A cache serves the same answer to two firms. Which fix is most direct?",options:[
   {t:"Clear the cache every hour",why:"An hourly clear makes the leak shorter, but it does not stop it. The key has to carry the owner."},
   {t:"Shorten the answers stored in the cache",why:"Shorter answers still belong to one firm. Length does not stop a wrong owner being served."},
   {t:"Include the owner in the cache key",right:true,why:"Two firms with different owners then get different keys, so one firm's answer cannot be served to the other. If managers see more than staff, put the role in the key too."}
  ],see:"try"}
 ],
 deeper:{
  paras:[
   "Postgres has row-level security policies. They let the database itself filter rows, so a query that forgets its own filter still gets no rows from another firm. There is a catch: superusers, roles marked BYPASSRLS and, by default, the table's owner skip the policies. Connect your app with an ordinary role, and test that the policy applies to it.",
   "A separate table or a separate database gives a stronger wall, but each one costs more to run and to change. Choose it when the cost of a leak is higher than the cost of running separate copies.",
   "Copy the source's permissions into the index, and update them when people leave. Otherwise a former staff member can still find notes they could read last year. Write a test that tries to read across the wall, and run it on every change."
  ],
  sources:[
   {title:"PostgreSQL: row security policies",url:"https://www.postgresql.org/docs/current/ddl-rowsecurity.html"},
   {title:"OWASP LLM08:2025 vector and embedding weaknesses",url:"https://genai.owasp.org/llmrisk/llm082025-vector-and-embedding-weaknesses/"}
  ]
 },
 recap:"The firm comes from the login, and the query filters on it every time. Test the wall with a request that should fail, and carry the same owner through caches, logs and files."
}
