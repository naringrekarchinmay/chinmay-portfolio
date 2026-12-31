window.LESSON = {
  id: "transformer",
  title: "Inside a transformer",
  minutes: 10,
  lede: "A transformer is a stack of identical blocks. Each block lets the tokens exchange information, then processes each token alone, and the whole cycle repeats many times.",
  problem: [
    "Attention shows how one word can pull context from earlier words. A language model needs more than one lookup, though. It has to combine context, process it, and repeat the process, so that meaning can build up across a whole passage.",
    "The transformer does this. It takes the token vectors from the meaning lesson, passes them through a stack of blocks, and scores every possible next token at the end. Most current language models follow this design.",
    "Two rules shape every block. Each token may only look back at earlier tokens. And every block adds its output to its input, rather than replacing it."
  ],
  watch: {
    title: "Watch two tokens pass through a block",
    caps: [
      "Each token becomes a column with its own vector. Here there are two columns, for river and bank.",
      "Attention lets the columns exchange information, but only from earlier columns to later ones.",
      "The feed-forward step processes each column alone. Its result is added to what was there, not swapped for it.",
      "The block repeats many times. At the end, the model scores every possible next token."
    ]
  },
  try: {
    title: "Build a model and switch parts off",
    intro: "Set the width and the number of blocks, then tap each part of a block to see what it does. The switches remove attention or the feed-forward step, so you can see what each one contributes.",
    notice: [
      "Set the width to 4096 and the blocks to 32, the shape of Qwen3.5 9B. The live count shows about 6.4 billion from the classic formula. Most of Qwen3.5 9B's blocks use a different kind of layer in place of standard attention, so its real size is not exactly this number.",
      "Tap attention, then the feed-forward step. Attention holds about 4 times width squared numbers per block, and the feed-forward step about 8 times width squared. Together that is 12 times width squared per block, multiplied by the number of blocks.",
      "Switch attention off and compare. Each token now sees only its own vector, so no information moves between tokens. Switch the feed-forward step off instead, and each token keeps the context it mixed in but loses its own processing. The two switches cost different things, and the panel says what is lost."
    ]
  },
  example: {
    title: "One simplified block on two tokens",
    intro: "Two tokens with two numbers each. Attention uses the simplest form, where the vectors serve as queries, keys and values. The feed-forward step is one small matrix with a bend. Real blocks learn their weights, but the calculation has the same shape.",
    rows: [
      { code: "import math", note: "For exp in softmax." },
      { code: "def softmax(xs):\n    m = max(xs)\n    es = [math.exp(v - m) for v in xs]\n    s = sum(es)\n    return [e / s for e in es]", note: "Turns scores into weights that add up to 1, as in the attention lesson. Subtracting the largest score first stops exp from overflowing." },
      { code: "X = [[1.0, 0.0], [0.5, 0.5]]", note: "Two token vectors, for river and then bank." },
      { code: "out = []\nfor i in range(len(X)):\n    scores = [sum(q * k for q, k in zip(X[i], X[j])) for j in range(i + 1)]", note: "For each token, score itself and earlier tokens with dot products. The inner range stops at i, so no later token is used." },
      { code: "    w = softmax(scores)", note: "Weights for the tokens this one is allowed to see." },
      { code: "    mixed = [sum(w[j] * X[j][d] for j in range(i + 1)) for d in range(2)]", note: "Blend the visible vectors by their weights." },
      { code: "    out.append([X[i][d] + mixed[d] for d in range(2)])", note: "Residual connection: add the mix to the original vector." },
      { code: "W = [[0.5, -0.2], [0.1, 0.8]]", note: "Weights for the feed-forward step." },
      { code: "final = []\nfor v in out:\n    h = [max(0.0, sum(W[r][c] * v[c] for c in range(2))) for r in range(2)]", note: "Now each token alone: multiply by W, then apply the bend, which turns negative values into zero." },
      { code: "    final.append([v[d] + h[d] for d in range(2)])", note: "Another residual connection, adding the result to the input." },
      { code: "print([[round(a, 2) for a in v] for v in final])", note: "Prints [[3.0, 0.2], [1.73, 1.48]]. The first token sees only itself, so its mix is just its own vector. The second token has blended in the first." }
    ],
    after: "Real blocks have learned query, key and value matrices, several attention heads, normalisation layers and far larger widths. The skeleton is the same: a mix across tokens, then a step for each token alone, with each output added back to its input."
  },
  fit: {
    text: "The transformer is the architecture behind most current language models. Its parts explain why cost grows with input length, and what the size figures in a model card mean.",
    use: [
      "Reading a model card that gives layers, width, heads or context length, and knowing what each one means",
      "Estimating the rough size of a model from its width and depth before you run it",
      "Explaining why a long prompt costs more, using the attention step as the reason"
    ],
    avoid: [
      "Using the classic formula as an exact parameter count. Newer models mix in other layer types, so the formula is an estimate.",
      "Assuming one block works alone. The power comes from stacking many blocks, with residual connections between them.",
      "Dismissing the feed-forward step as minor. Each step does different work, and the try step shows what each one contributes."
    ],
    next: [
      { title: "Choosing the next word", why: "The last block produces a score for every possible next token. That lesson shows how one gets picked." },
      { title: "The context window", why: "There is a limit to how many tokens a model can take in at once, and it shapes how you build with one." }
    ]
  },
  check: [
    {
      q: "In the example, why does the first token's output not depend on the second token?",
      options: [
        { t: "The feed-forward step removes the second token from the input.", why: "The feed-forward step works on each token alone, so it cannot bring in another token." },
        { t: "Attention only lets a token look back at earlier tokens.", right: true, why: "Yes. The loop stops at the current token, so a later token cannot change an earlier output." },
        { t: "The first token has a smaller vector than the second one does.", why: "Vector size is not the reason. The first token simply has no access to later tokens." }
      ],
      see: "example"
    },
    {
      q: "A friend says: “We can drop the feed-forward step, because attention already mixes everything.” What is the best reply?",
      options: [
        { t: "That is correct. Attention alone is all a block needs to do its job.", why: "Attention moves information between tokens. It does not process each token's own vector, so dropping the feed-forward step loses that processing." },
        { t: "Not quite. Attention mixes tokens, while feed-forward processes each one alone.", right: true, why: "Yes. The two steps do different jobs. The try step shows what is lost when either one is switched off." },
        { t: "It makes no difference, because the residual connection repeats the input.", why: "A residual connection adds a step's output to its input. It does not replace the processing, so it cannot stand in for the feed-forward step." }
      ],
      see: "try"
    }
  ],
  deeper: {
    paras: [
      "The count works like this. Attention has four width-by-width matrices, for queries, keys, values and output, which gives 4 times width squared. A feed-forward step that widens by a factor of four has two matrices of that size, which gives 8 times width squared. Vaswani and colleagues introduced the transformer and its attention in 2017.",
      "Each block adds its output to its input, written x plus f(x). This residual connection makes deep stacks much easier to train (He and colleagues, 2015). The classic count is only an estimate. Qwen3.5 9B has 32 blocks of width 4,096, but its model file says only every fourth block uses full attention. Standard attention cost grows with the square of the sequence length, which is why very long contexts are expensive."
    ],
    sources: [
      { title: "Vaswani et al. (2017): Attention Is All You Need", url: "https://arxiv.org/abs/1706.03762" },
      { title: "He et al. (2015): Deep Residual Learning for Image Recognition", url: "https://arxiv.org/abs/1512.03385" }
    ]
  },
  recap: "A transformer repeats one block. Attention moves information from earlier tokens to later ones. A feed-forward step processes each token alone, and residual connections add each output to its input. The classic count is about 12 times width squared per block, but treat it as an estimate."
};
