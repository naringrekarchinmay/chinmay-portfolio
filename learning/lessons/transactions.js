window.LESSON={
 id:"transactions",
 title:"Storing data safely",
 minutes:8,
 lede:"Some changes only make sense as a pair. A transaction makes the database treat them as one step, and a clever update stops two requests from spending the same thing.",
 problem:[
  "Each summary in your PDF app costs one credit. The app has to do two writes: take a credit from the user's account, then save the summary. If the first write happens and the second doesn't, the user has paid for nothing.",
  "The trouble shows up only under unlucky timing. If the server crashes between the two writes, a credit is lost. If two requests arrive together, both may read “1 credit left” and both may spend it. A quick test with one user is unlikely to show either problem."
 ],
 watch:{
  title:"Watch a credit go missing",
  caps:[
   "A summary costs 1 credit. The app does two writes: it takes a credit from the account, then it saves the summary. Those two writes belong together.",
   "If the server crashes between the two writes, the credit is gone and no summary was saved. The user has lost a credit for nothing.",
   "In a transaction, the database treats both writes as one unit. Either both happen or neither does, so a crash in the middle undoes the credit.",
   "Two requests can arrive together and both read “1 credit left”. Each then spends it. A condition checked in the same step as the change, or a lock, lets only one of them win."
  ]
 },
 try:{
  title:"Run the credit check",
  intro:"This is a simulation, not a real database. It starts with 1 credit and no summaries. Each setting changes the steps, and the final check says whether the books still balance: credits plus summaries should equal the 1 credit you started with.",
  notice:[
   "The panel starts with “Crash after the first write” ticked. The credit is gone with no summary, so the check fails. Tick “Use a transaction” and the credit comes back, no summary is saved, and the books balance.",
   "Untick the crash and “Use a transaction”, then tick “Two requests at once” with “Read then write”. Both requests read 1 credit left and both save a summary, so you end with 2 summaries and no credits. Tick “Use a transaction” again and the result is the same: a transaction alone didn't stop both reads seeing the same credit.",
   "Keep “Two requests at once” ticked and choose “One conditional update”. One request gets the credit and saves its summary. The other finds no credit left and is refused. The books balance."
  ]
 },
 example:{
  title:"A crash, then a conditional update",
  intro:"This uses SQLite, which comes with Python. The database lives in memory, so nothing is written to disk. SQLite is not Postgres, but the transaction and update ideas are the same.",
  rows:[
   {code:"import sqlite3\n\ndb = sqlite3.connect(':memory:')\ndb.execute('CREATE TABLE accounts (id INTEGER PRIMARY KEY, credits INTEGER NOT NULL CHECK (credits >= 0))')\ndb.execute('CREATE TABLE summaries (id INTEGER PRIMARY KEY, account_id INTEGER, title TEXT)')\ndb.execute('INSERT INTO accounts (id, credits) VALUES (1, 1)')\ndb.commit()",note:"Two tables and one account with 1 credit. The CHECK rule stops the database storing a negative credit, whatever the code does."},
   {code:"def make_summary(crash):\n    with db:\n        db.execute('UPDATE accounts SET credits = credits - 1 WHERE id = 1')\n        if crash:\n            raise RuntimeError('server crashed')\n        db.execute(\"INSERT INTO summaries (account_id, title) VALUES (1, 'Q3 report')\")",note:"Both writes sit inside `with db:`. If an exception escapes, the database undoes the credit. If nothing goes wrong, it commits both."},
   {code:"print('credits before:', db.execute('SELECT credits FROM accounts').fetchone()[0])\ntry:\n    make_summary(crash=True)\nexcept RuntimeError:\n    pass\nprint('credits after the crash:', db.execute('SELECT credits FROM accounts').fetchone()[0])",note:"Prints `credits before: 1` and then `credits after the crash: 1`. The credit was taken and then given back, because the second write never finished."},
   {code:"cur = db.execute('UPDATE accounts SET credits = credits - 1 WHERE id = 1 AND credits > 0')\nprint('first request rowcount:', cur.rowcount)\ncur = db.execute('UPDATE accounts SET credits = credits - 1 WHERE id = 1 AND credits > 0')\nprint('second request rowcount:', cur.rowcount)",note:"Prints `first request rowcount: 1` and then `second request rowcount: 0`. The check and the change happen in one statement, so the second request finds no credit left."},
   {code:"print('credits left:', db.execute('SELECT credits FROM accounts').fetchone()[0])",note:"Prints `credits left: 0`. The condition `credits > 0` was checked by the database, not by two separate reads in your code."}
  ],
  after:"Running the first update in your own code, reading the credit and then writing it, would let both requests read 1 before either wrote. The single statement avoids that gap."
 },
 fit:{
  text:"Anything that must stay true together, such as money, quotas, stock or seats, belongs in a database with transactions. An AI app that counts credits or usage has exactly this problem.",
  use:[
   "Credits, quotas and usage counts",
   "Saving a record together with the log of who changed it",
   "Anything two requests could change at the same moment"
  ],
  avoid:[
   "Holding a transaction open while a model call runs, so the locks and the connection wait for the model",
   "Keeping a count in your app's memory, where each server has its own copy",
   "Assuming a transaction alone stops every race. The default isolation level still lets some through"
  ],
  next:[
   {title:"Finding data fast",why:"Checks such as “credits greater than zero” only stay quick when the database can find the row without reading the whole table."},
   {title:"Rate limits, yours and theirs",why:"Limits stop one user spending too much, and they work alongside the credit check."}
  ]
 },
 check:[
  {q:"Two requests both read “1 credit left” and both save a summary. What one change stops this?",options:[
   {t:"One conditional update that works only if a credit is left",right:true,why:"The database checks the condition and changes the row in one step, so the second request finds nothing left to spend."},
   {t:"Read the credit first, then write it only if it is above zero",why:"That is the read then write pattern. Both requests can read 1 before either writes, so both still succeed."},
   {t:"Wrap the read in a second transaction, so it sees the latest value",why:"A second transaction doesn't change what was already read. Both reads can still see the same credit."}
  ],see:"try"},
  {q:"A crash happens after the credit is taken but before the summary is saved, and both writes are in one transaction. What is the result?",options:[
   {t:"The credit stays taken and the summary is saved later",why:"Nothing in a transaction finishes the work later. A failed transaction is undone as a whole."},
   {t:"Both writes are undone, so the credit comes back",right:true,why:"The database treats the two writes as one unit. When the unit fails, neither write is kept."},
   {t:"The summary is kept but the credit is not taken",why:"That would split the two writes, and a transaction exists to stop exactly that split."}
  ],see:"watch"}
 ],
 deeper:{
  paras:[
   "Postgres is a good default store for an app like this. It has tables with types, and constraints such as NOT NULL and CHECK that reject bad rows in the database itself, not only in your code. The guarantees for a transaction are often named ACID: atomicity means all or nothing, consistency means the constraints still hold, isolation means transactions running at the same time are kept apart, to a degree you choose, and durability means a committed change survives a crash.",
   "Isolation levels set how much a transaction can see of the others. Postgres's default is read committed. Under it, each statement sees the rows that were committed before that statement began, so two transactions can each read the same credit and then both write. Stronger levels, or explicit locks such as SELECT ... FOR UPDATE, close that gap, at the cost of more waiting or more retries. The conditional update in the example is often the simplest fix, because the check and the change are one statement.",
   "Keep transactions short. Open one, make the writes, commit. Never hold one open while you wait for a model call, because the locks and the connection stay taken for the whole wait. Call the model first, then write the result in a short transaction."
  ],
  sources:[
   {title:"PostgreSQL: transactions",url:"https://www.postgresql.org/docs/current/tutorial-transactions.html"},
   {title:"PostgreSQL: transaction isolation",url:"https://www.postgresql.org/docs/current/transaction-iso.html"}
  ]
 },
 recap:"Keep related writes in one transaction, so they succeed or fail together. For a shared count, make the check and the change a single statement."
}
