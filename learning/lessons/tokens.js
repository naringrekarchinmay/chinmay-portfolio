window.LESSON = {
  id: "tokens",
  title: "Tokens: how a model reads text",
  minutes: 8,
  lede: "A model never sees letters or words. It sees tokens, and that one fact explains a surprising amount of its behaviour.",
  problem: [
    "Ask a chatbot how many times the letter r appears in strawberry. Models have got this wrong, sometimes with total confidence. It looks like a trivial task for a machine, so why does it fail?",
    "The model is not failing to count. It never receives ten separate letters. Before the model sees your text, a tokenizer cuts it into chunks called tokens. A token can be a common word, a piece of a rarer word, a space attached to a word, a punctuation mark, or a single digit. Each chunk is swapped for a number, its ID. The model only works with those numbers.",
    "So a token is not a word. Some words are one token and others are several. The cut points come from a list of merges learned from a large amount of text before the model was trained. You can see those cut points in the explorer below."
  ],
  watch: {
    title: "Watch a sentence get cut up",
    caps: [
      "The sentence “The cat untangled spaghetti” starts as single characters. Nothing has been grouped yet.",
      "Frequent neighbours join, in the order the tokenizer learned them. Common words such as cat stay whole. The rarer untangled splits into unt and angled.",
      "The finished pieces are The, cat, unt, angled and spaghetti. A space belongs to the piece that follows it, shown here as a visible mark.",
      "Each piece gets its real ID number. That list of numbers is what the model receives."
    ]
  },
  try: {
    title: "Try your own text",
    intro: "Type in the box and watch the tokens, IDs and counts change. The presets are a good place to start.",
    notice: [
      "Type strawberry, then type it again after a space. Without the space the word is three tokens. With the space it is one. Same word, different cut.",
      "Compare the English question with the Hindi greeting. They mean nearly the same thing but cost different numbers of tokens.",
      "Type 3.14159265358979. Every digit is its own token here, so a long number can take many tokens. A character split across several tokens is marked as part of that character, not shown as a broken symbol."
    ]
  },
  example: {
    title: "Why models miscount letters, and why languages cost different amounts",
    intro: "These lines show what the tokenizer returns for a few inputs. They are a sketch of the output, not a program you need to run.",
    rows: [
      { code: "text = 'strawberry'", note: "At the start of a text, the word is cut into three pieces." },
      { code: "tokens = ['str', 'aw', 'berry']", note: "Three IDs. The model never receives ten letters in a row. To count the r's it has to work from pieces it learned as units." },
      { code: "text = ' strawberry'", note: "The same word after a space." },
      { code: "tokens = [' strawberry']", note: "One token, with the space inside it. A likely reason for the miscount is that the letters are hidden inside a single unit." },
      { code: "tokens('How are you today?')", note: "5 tokens." },
      { code: "tokens('आज आप कैसे हैं?')", note: "6 tokens. The meaning is close to the English question, yet it costs one more token. Hindi letters take more bytes in UTF-8, and a tokenizer with fewer merges for a language breaks its text into smaller pieces." },
      { code: "tokens('3.14159265358979')", note: "16 tokens, because each digit is split out on its own." }
    ],
    after: "Context windows, which limit how much text a model reads at once, are counted in tokens, and so are most bills. Only the model's own tokenizer gives the right count."
  },
  fit: {
    text: "Tokens are the unit behind most limits and costs in AI engineering. You count them to fit a prompt into the context window, to estimate what a request costs, and to decide how much of a document to send. Use the provider's tokenizer for exact counts. A rough rule of thumb is only a guess.",
    use: [
      "Estimating a prompt's length before you send it",
      "Keeping a long document inside the context window",
      "Comparing what the same text costs in different languages or models"
    ],
    avoid: [
      "Assuming a token is a word, so 500 words must be 500 tokens",
      "Counting letters or characters to predict the token count",
      "Using one model's token count for another model's bill, because the tokenizers differ"
    ],
    next: [
      { title: "Attention", why: "Once text is tokens, the model must decide which tokens matter for each other." },
      { title: "Choosing the next word", why: "The model's output is also tokens, produced one at a time." }
    ]
  },
  check: [
    {
      q: "A friend says: 'My essay has 500 words, so the model sees about 500 tokens.' What is the best reply?",
      options: [
        { t: "That is correct, since each word is one token, however long it is.", why: "Only some words are single tokens. Rare words, names and text in other languages often split into several." },
        { t: "Roughly, but expect more tokens than words, since words often split.", right: true, why: "Yes. Tokens often outnumber words. The exact figure needs the model's own tokenizer." },
        { t: "No, tokens are always single letters, one per character in the text.", why: "Single characters are close to the smallest pieces. Common words are usually one token, so the tokenizer groups them." }
      ],
      see: "problem"
    },
    {
      q: "Why might a model fail to count the r's in strawberry when a person can count them easily?",
      options: [
        { t: "The model has never seen the word strawberry in training.", why: "It has seen the word in many contexts. The issue is what it receives: a few token IDs, not the letters." },
        { t: "The text is cut into tokens, so the letters are hidden in pieces.", right: true, why: "Yes. Counting letters needs the letters in view. The tokens hide them inside pieces such as berry." },
        { t: "Models can only handle numbers, so letters are never seen directly.", why: "Models handle letters and words well in many tasks. The limit comes from the token cut, not from a rule about letters." }
      ],
      see: "example"
    }
  ],
  deeper: {
    paras: [
      "A tokenizer is trained before the model. The common method, byte pair encoding (BPE), starts from single symbols and repeatedly merges the most frequent adjacent pair. The ordered merges are the tokenizer, and encoding replays them in order. Sennrich and colleagues adapted the method for machine translation.",
      "Modern byte-level tokenizers start from bytes rather than characters, so any text can be encoded without unknown symbols. A single emoji or Hindi letter may use several bytes, and each byte can remain its own piece until a merge joins it to others. This is why one character can be split across tokens.",
      "The vocabulary size is a trade-off. A larger vocabulary lets common words and phrases take fewer tokens, which saves room in the context window, but it makes the embedding table bigger. A smaller vocabulary is cheaper to store and makes text longer in tokens. Splitting every digit, as this tokenizer does, makes numbers longer but gives each digit a consistent representation."
    ],
    sources: [
      { title: "Sennrich, Haddow and Birch (2015): Neural Machine Translation of Rare Words with Subword Units", url: "https://arxiv.org/abs/1508.07909" }
    ]
  },
  recap: "A model reads token IDs, not letters or words. Tokens are chosen by a learned list of merges. Common words stay whole, rarer words split, and the same text can cost different numbers of tokens in different languages. When a model miscounts letters or hits a limit, the token cut is a likely cause. A token is not a word."
};
