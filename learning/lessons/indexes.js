window.LESSON={
 id:"indexes",
 title:"Finding data fast",
 minutes:7,
 lede:"A database can find one row among millions in a few steps, but only if you give it the right index. Without one, it looks at every row.",
 problem:[
  "Your PDF app stores every summary with its owner. When someone opens their history, the database has to find that person's rows among millions. Without help, it has to check every row in the table.",
  "That works on a small test table and slows down on a real one. In our measurement, with SQLite on one laptop, a full scan over 1,000 rows took 0.0261 ms, and over 1,000,000 rows it took 25.9 ms. An indexed lookup took 0.0055 ms at a million rows."
 ],
 watch:{
  title:"Watch a search with and without an index",
  caps:[
   "Without an index, the database looks at every row to find the ones that match. Each row costs a little time, so a big table costs a lot.",
   "An index is a sorted copy of one or more columns, with a pointer back to each row. The big sort happens once, when the index is built. After that, the database keeps it in order.",
   "A sorted list can be searched by halving. Each step cuts what is left in two, so 1,000,000 rows need about 20 steps. Real databases use a B-tree, which splits many ways at each step instead of two, so it needs only a few levels.",
   "The price is paid on writes. Every insert must also update each index, so more indexes make adding rows slower."
  ]
 },
 try:{
  title:"Measure the search and test a query",
  intro:"The left side is arithmetic: how many steps a scan and a halving search take at the size you pick. The right side shows times measured on a real SQLite database on an Apple M4. The measured numbers only cover the sizes shown there.",
  notice:[
   "Move the rows slider from 1,000 up to 1,000,000,000. The scan's steps grow with every row. The halving search's steps grow by about 3 each time the table becomes 10 times bigger.",
   "Look at the measured chart. At 1,000,000 rows a scan took 25.9 ms, and a lookup through the index took 0.0055 ms. Those are measured numbers, not estimates.",
   "Choose a query to see whether an index on (customer, date) can help. “customer only”: yes. “customer and date”: yes. “date only”: no, in general. “lower(customer)”: no, because the function hides the sorted order."
  ]
 },
 example:{
  title:"Ask the database for its plan",
  intro:"This builds a table of 10,000 orders in SQLite, which comes with Python, then asks the database how it would run one query before and after adding an index. The plans are text, so they don't change between runs, unlike timings.",
  rows:[
   {code:"import sqlite3\n\ndb = sqlite3.connect(':memory:')\ndb.execute('CREATE TABLE orders (id INTEGER PRIMARY KEY, customer TEXT, date TEXT, total REAL)')\nrows = [(i, f'customer{i % 500}', f'2026-{(i % 12) + 1:02d}-01', i * 0.5) for i in range(10000)]\ndb.executemany('INSERT INTO orders VALUES (?, ?, ?, ?)', rows)",note:"An orders table with 10,000 rows and 500 customers, so each customer has 20 orders."},
   {code:"query = \"SELECT total FROM orders WHERE customer = 'customer7'\"\n\ndef show_plan(sql):\n    return ', '.join(row[3] for row in db.execute('EXPLAIN QUERY PLAN ' + sql))\n\nprint('rows found:', len(db.execute(query).fetchall()))\nprint('before:', show_plan(query))",note:"Prints `rows found: 20` and then `before: SCAN orders`. Without an index, the database scans the whole table."},
   {code:"db.execute('CREATE INDEX by_customer ON orders (customer)')\nprint('after:', show_plan(query))",note:"Prints `after: SEARCH orders USING INDEX by_customer (customer=?)`. The same query now jumps straight to the matching rows."},
   {code:"print('rows found:', len(db.execute(query).fetchall()))",note:"Prints `rows found: 20` again. The index changes how the rows are found, not which rows come back."}
  ],
  after:"Read the plan before you trust an index. A plan that still says SCAN means the index isn't being used, and it still costs you on every write."
 },
 fit:{
  text:"Indexes are the first tool to reach for when a read is slow. They help where you filter, join or sort, and they cost space and write time, so each one should earn its place.",
  use:[
   "Columns in WHERE clauses that run often, such as owner or customer",
   "Join columns, such as the document id a summary belongs to",
   "Sort columns for lists, such as newest first"
  ],
  avoid:[
   "Indexing every column, because each index slows every insert and update",
   "Adding an index without checking the query plan to see whether it's used",
   "Wrapping an indexed column in a function, such as lower(customer), and expecting the index to help"
  ],
  next:[
   {title:"Caching with Redis",why:"An index makes each query faster. A cache skips the query altogether when the answer is the same."},
   {title:"Logs and metrics",why:"You find the slow queries by measuring them, not by guessing which ones to index."}
  ]
 },
 check:[
  {q:"Your table has 1,000,000 rows and you search with a sorted index on customer. Roughly how many steps does a halving search take?",options:[
   {t:"About 1,000,000, one for each row in the table",why:"That is what a scan does. A halving search cuts the remaining rows in two at each step, so it needs far fewer steps."},
   {t:"About 1,000, the square root of the table's row count",why:"Square roots aren't how halving works. Each step halves what is left, which is a logarithm, not a root."},
   {t:"About 20, because each step halves the rows still left",right:true,why:"Halving a million 20 times leaves less than one row. That is why log2 of a million is about 20."}
  ],see:"watch"},
  {q:"Which query is most likely to be helped by an index on (customer, date)?",options:[
   {t:"Filter by date alone, across the whole table",why:"The index is sorted by customer first. Dates are scattered through the whole list, so a date-only search can't jump in."},
   {t:"Filter by customer and date together",right:true,why:"The index is sorted by customer and then date within each customer, so both parts of the filter can jump straight to the rows."},
   {t:"Filter by lower(customer), then by date",why:"Wrapping the column in a function hides the sorted order from the index, unless you build an index on that expression."}
  ],see:"try"}
 ],
 deeper:{
  paras:[
   "The usual index structure is a B-tree. It is a tree whose nodes each hold many keys, so a lookup in a table of a billion rows often needs only a few levels of reads. The database keeps the tree balanced as rows are added and removed, and each entry points back to its row. The cost on writes is measured too: adding 200,000 rows took 56 ms with no index, 147 ms with one index and 448 ms with four.",
   "Column order matters in a multi-column index. An index on (customer, date) is sorted by customer, then by date within each customer. It helps a search on customer alone and a search on customer and date together. It usually doesn't help a search on date alone, because the dates are spread through the whole sorted list. Some databases can skip through the index when there are only a few customers. A function on the column also breaks the match, unless you index that expression.",
   "Check the plan before you trust an index. In Postgres, EXPLAIN ANALYZE runs the query and shows the real plan with timings. In SQLite, EXPLAIN QUERY PLAN shows the plan without running the query, as the example does. An index the planner never uses still slows every write, so remove it unless it also enforces a rule, such as no duplicates."
  ],
  sources:[
   {title:"PostgreSQL: indexes",url:"https://www.postgresql.org/docs/current/indexes.html"},
   {title:"Use the index, Luke",url:"https://use-the-index-luke.com/"}
  ]
 },
 recap:"Index the columns you filter, join and sort on. Then check the plan to see whether the database uses them, because every index costs writes."
}
