window.LESSON={
 id:"parsing",
 title:"Getting text out of documents",
 minutes:7,
 lede:"Search can only find words that come out of a file in the right order. A PDF makes that harder than it looks.",
 problem:[
  "The shop keeps its rental prices in a PDF. The page has two columns of text above a small table. Read each line straight across the page and the columns run together: “City bikes suit short”, then “Helmets are free with”, then “trips. They come with”. A search over that text has nothing sensible to match.",
  "A PDF doesn't store sentences. It stores short pieces of text, each with a position on the page. A parser has to rebuild the reading order from those positions, and that rebuilding is where errors creep in.",
  "The page here is invented. The pypdf outputs are real. The column split is computed from the word positions, so it shows what a correct reading order looks like."
 ],
 watch:{
  title:"Read the page with boxes",
  caps:[
   "A PDF stores words and where they sit, not sentences. The boxes drawn over the page mark the pieces of text the parser can see.",
   "Read line by line, the two columns mix. “City bikes suit short” is followed by “Helmets are free with”, which is what pypdf returns for this page.",
   "Find the blocks first and keep each column whole. The sentences then come out in the order a reader would follow them.",
   "A table needs its rows and headings kept together. Without that, 28 is only a number. Kept together, 28 is the full day price for a mountain bike."
  ]
 },
 try:{
  title:"Three ways to read the same page",
  intro:"Pick an extraction and a question. The text the answer needs is highlighted, and you can see whether it stayed in one piece. The page is invented, the pypdf output is real, and the split by hand is computed from the word positions.",
  notice:[
   "“What do city bikes come with?” The answer is in the left column. With pypdf the text is cut up by lines from the right column. With pypdf_layout the two columns still share lines, so it stays mixed. Split by hand, “City bikes suit short trips. They come with a lock and lights.” comes out whole.",
   "“What does a mountain bike cost for a full day?” With pypdf, the figures sit on separate lines below the word Mountain, far from the heading Full day. With pypdf_layout the row stays on one line, lined up under the headings. Split by hand, the row is kept whole too.",
   "Each extraction says whether the highlighted text is still in one piece. No raw extraction gets both questions right on this page. Only the split by hand does."
  ]
 },
 example:{
  title:"Rebuilding two columns from word positions",
  intro:"Each word comes with an x and y position, the same kind of data a PDF parser gets. This example rebuilds the reading order with no PDF library.",
  rows:[
   {code:"words = [\n    (20.0, 48.2, 'City'), (42.0, 48.2, 'bikes'), (70.7, 48.2, 'suit'), (90.9, 48.2, 'short'),\n    (225.0, 48.2, 'Helmets'), (268.4, 48.2, 'are'), (287.3, 48.2, 'free'), (309.4, 48.2, 'with'),\n    (20.0, 64.2, 'trips.'), (46.9, 64.2, 'They'), (74.4, 64.2, 'come'), (104.4, 64.2, 'with'),\n    (225.0, 64.2, 'every'), (255.0, 64.2, 'rental.'),\n]",note:"Fourteen words from the invented page, as (x, y, word). x runs across the page and y runs down it."},
   {code:"def split_columns(words, edge=210):\n    left = [w for w in words if w[0] < edge]\n    right = [w for w in words if w[0] >= edge]\n    return left, right",note:"Splits the words into two columns at x = 210, a gap that sits between the columns on this page. Real pages need a rule like this, or a model that finds the columns."},
   {code:"def read_column(column):\n    lines = {}\n    for x, y, text in sorted(column, key=lambda w: (round(w[1]), w[0])):\n        lines.setdefault(round(y), []).append(text)\n    return [' '.join(lines[y]) for y in sorted(lines)]",note:"Groups the words on each line, reads them left to right, then puts the lines in order from the top."},
   {code:"left, right = split_columns(words)\nfor line in read_column(left) + read_column(right):\n    print(line)",note:"Prints the left column first, `City bikes suit short` and `trips. They come with`, then the right column, `Helmets are free with` and `every rental.`"}
  ],
  after:"A real parser has to allow for small differences in y, and it has to tell a column from a table. This example assumes the layout is known in advance, which is the part a real document makes hard."
 },
 fit:{
  text:"Text extraction is the first step of any document pipeline, and its mistakes are quiet. A scrambled column still looks like text, so the search runs and returns something wrong. Check a sample by eye before you trust the index.",
  use:[
   "Digital PDFs and Word files, which already contain text",
   "Keeping page numbers and headings with the text, for citations",
   "Dropping headers and footers that repeat on every page, while keeping the page number"
  ],
  avoid:[
   "Trusting one parser for every file. No parser is right for all of them.",
   "Assuming a scanned page has text in it. A scan is a picture until optical character recognition (OCR) or a model that reads images turns it into text.",
   "Reading the output once and moving on. Look at a sample for columns, tables and numbers."
  ],
  next:[
   {title:"Chunking",why:"Once the text is clean, it has to be cut into pieces that a search can match."},
   {title:"Measuring retrieval",why:"A bad extraction shows up as missed notes, so measure what the search finds."}
  ]
 },
 check:[
  {q:"Your extracted text reads “City bikes suit short”, then “Helmets are free with”, then “trips. They come with”. What most likely went wrong?",options:[
   {t:"The PDF file is corrupt, so the words came out in the wrong order",why:"The text came out complete. It is only in the wrong order, so the file is probably fine and the reading order is the problem."},
   {t:"The parser read straight across the page, mixing two columns",right:true,why:"A PDF keeps words by position, not by sentence. Reading across the page mixes the columns, so the sentences break apart."},
   {t:"A language model misread the words in the extracted text",why:"No model was involved yet. The words came from the parser, before any question was asked."}
  ],see:"watch"},
  {q:"A search finds the number 28 in the price list, but not the heading it belongs to. What should you change?",options:[
   {t:"Cut the text into smaller pieces, so the number is found alone",why:"A lone number is the problem here. Smaller pieces would make the heading even harder to keep with it."},
   {t:"Ask the model to guess which heading the number belongs to",why:"The model would guess, and the answer could sound confident and still be wrong. Fix the extraction instead."},
   {t:"Keep each table row together with its headings, then check by eye",right:true,why:"A table only makes sense with its headings. Extract rows whole, and check a few answers against the page."}
  ],see:"try"}
 ],
 deeper:{
  paras:[
   "A PDF is closer to a set of drawing instructions than to a document. Each piece of text has a position, a font and a size, and the file usually doesn't say which pieces form a paragraph, a column or a table. Parsers rebuild that structure by grouping pieces into lines and blocks, then ordering the blocks. Layout-preserving modes keep the spacing between pieces, which helps tables and can mix columns, as the try panel shows.",
   "Scanned pages have no text to extract. They need OCR, which is optical character recognition, or a model that reads images. Those can misread characters, so a number such as 28 deserves a check against the page. Headers and footers repeat on every page, such as “Northline Bikes, page 4 of 12”. Remove them from the search text, but keep the page number, so each answer can point back to the right page.",
   "No parser is right for every file. Test on the documents you actually have, look at the output, and keep the page number and heading with each piece of text. That is what lets an answer cite its source later."
  ],
  sources:[
   {title:"pypdf: extract text",url:"https://pypdf.readthedocs.io/en/stable/user/extract-text.html"},
   {title:"Docling technical report",url:"https://arxiv.org/abs/2408.09869"}
  ]
 },
 recap:"A PDF stores positions, not sentences. Rebuild the reading order before you search, keep tables whole, and check a sample by eye."
}
