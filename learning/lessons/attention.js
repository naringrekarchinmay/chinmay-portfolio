window.LESSON = {
  id: "attention",
  title: "Attention: how a word looks back",
  minutes: 9,
  lede: "Attention is how a model decides which earlier words matter for the word it is working on right now.",
  problem: [
    "Read two sentences. A: She walked along the river to the bank. B: She took her savings to the bank. The word bank is spelled the same in both. You know which bank is meant only because of the words near it.",
    "A model cannot look up bank in a dictionary. It turns each word into a list of numbers, and attention lets each word pull in information from the others. It works with three roles. The query is what the current word is looking for, like a question. The key is what each earlier word advertises, like a label. The value is what that word hands over if it is chosen. The model compares queries with keys, turns the matches into weights, and blends the values by those weights.",
    "One limit matters from the start. A word can only look at itself and the words before it, never ahead. In sentence A, river sits before bank, so bank can use it. If the clue came after bank, the numbers for bank itself would not change. Words after the clue could still look back at both and work out the meaning."
  ],
  watch: {
    title: "Watch bank look back",
    caps: [
      "The word bank alone sits halfway between water and money on a small meaning map. All numbers in this lesson are simplified, chosen to show the idea.",
      "The word bank sends out a query. Each earlier word answers with a key, and each answer gets a match score. Higher means a better match.",
      "The scores become weights that add up to 100%, using softmax. Thicker lines mean more weight.",
      "Each word's value is blended by its weight, and bank moves towards water."
    ]
  },
  try: {
    title: "Change the sentence",
    intro: "Pick sentence A or B, tap any word to see what it looks back at, and watch where bank ends up.",
    notice: [
      "Switch to B. Savings takes most of the weight, and bank moves towards money.",
      "Tap bank, then compare the lines. The words that matter most get the thickest line, and the rest get little.",
      "Tap an early word such as walked or took. It can only use itself and the words before it, so it has much less to go on."
    ]
  },
  example: {
    title: "The calculation for bank",
    intro: "This is the same kind of calculation as the watch step, cut down to three words from sentence A so you can check it by hand. The vectors are made up. A trained model learns its numbers from data.",
    rows: [
      { code: "import math", note: "The maths module. It provides exp, the e in softmax." },
      { code: "query = [1.0, 1.0]", note: "What bank asks for. Only two numbers here. Real vectors have hundreds or thousands." },
      { code: "keys = {'river': [2.0, 0.0], 'along': [0.5, 0.0], 'the': [0.0, 0.0]}", note: "One key per word. The full sentence has more words, and each one would take a share of the weight, so these results differ from the ones in the animation." },
      { code: "values = {'river': 1.0, 'along': 0.5, 'the': 0.0}", note: "What each word hands over. Here it is one number on a line from money (-1) to water (+1)." },
      { code: "scores = {w: sum(q * k for q, k in zip(query, keys[w])) for w in keys}", note: "Dot product: multiply matching numbers and add. Scores: river 2.0, along 0.5, the 0.0." },
      { code: "exps = {w: math.exp(s) for w, s in scores.items()}", note: "Softmax, step 1: raise e to each score, giving about 7.39, 1.65 and 1.00." },
      { code: "total = sum(exps.values())", note: "Softmax, step 2: add them up. About 10.04." },
      { code: "weights = {w: e / total for w, e in exps.items()}", note: "Softmax, step 3: divide by the total. River gets about 0.74, along 0.16, the 0.10." },
      { code: "new_bank = sum(weights[w] * values[w] for w in weights)", note: "Blend the values by weight: 0.74 times 1.0, plus 0.16 times 0.5, plus 0.10 times 0.0." },
      { code: "print(round(new_bank, 2))", note: "Prints 0.82. bank began at 0, halfway between money and water, and has moved towards water." }
    ],
    after: "River had the best match, so it got the most weight, and its value pulled bank towards water. The code knows nothing about rivers. The numbers were picked so the link is visible. A real model learns its vectors, which have hundreds or thousands of numbers, and runs many heads in many layers."
  },
  fit: {
    text: "Attention is the central block of the transformer, the architecture behind most current language models. You meet it when a model misses a detail buried in a long prompt, and when you read about the KV cache, which stores keys and values so they are not recomputed for each new token.",
    use: [
      "Understanding why the order and placement of information in a prompt can matter",
      "Reading model papers and cards that mention heads, layers and context length",
      "Reasoning about why long inputs cost more to process"
    ],
    avoid: [
      "Treating attention weights as the model's reasons. A high weight shows where information flowed, not why the answer was chosen.",
      "Assuming a word can use a clue that comes after it",
      "Expecting one attention pattern to explain the whole model"
    ],
    next: [
      { title: "Inside a transformer", why: "Attention is one block. The transformer stacks it with other parts, many times over." },
      { title: "Choosing the next word", why: "After the model has blended its context, it turns the result into a choice of token." }
    ]
  },
  check: [
    {
      q: "Which change would move bank towards money in the example?",
      options: [
        { t: "Giving river the highest score, so bank leans toward water.", why: "That moves bank towards water. It is the result the example already shows." },
        { t: "Giving a word about money the highest score and most weight.", right: true, why: "Yes. Weight follows the match score, and the blend follows the weight. The top-weighted value pulls bank towards its meaning." },
        { t: "Letting the weights add up to more than 100% in total.", why: "Softmax always makes the weights add up to 100%. Changing that total would break the blend rather than steer it." }
      ],
      see: "example"
    },
    {
      q: "A sentence reads: She walked along the bank by the river. While the model works on bank, which words can it use?",
      options: [
        { t: "Every word in the sentence, river included, since it reads all of it.", why: "Even when the later words are already in your prompt, these models block each word from looking ahead." },
        { t: "Only the word directly before bank, and nothing further back.", why: "Attention can reach every earlier word, however far back, not just the neighbour." },
        { t: "Only bank itself and the earlier words, not river or any later word.", right: true, why: "Yes. River cannot change the numbers for bank. The model can still make sense of the sentence, because river and any later words can look back at bank." }
      ],
      see: "problem"
    }
  ],
  deeper: {
    paras: [
      "The core calculation is Attention(Q, K, V) = softmax(QK^T / sqrt(d_k)) V, from Vaswani et al. (2017). Q, K and V hold one row per token. QK^T gives every query-key dot product at once. Dividing by the square root of the key size, d_k, stops large dot products pushing softmax into regions where its gradients are tiny and learning slows.",
      "For n tokens the score matrix has n by n entries, so the cost grows with the square of the length. That is one reason long context is expensive. Decoder models use a causal mask that hides later positions, so each token sees only the past.",
      "Real transformers run several heads in parallel, and each layer repeats the process on the output of the layer before. Head sizes of 64 or 128 are common in published models. Heads rarely specialise cleanly, so one head's weights seldom tell the whole story. Attention weights are evidence about information flow, not a complete explanation of the model's reasoning."
    ],
    sources: [
      { title: "Vaswani et al. (2017): Attention Is All You Need", url: "https://arxiv.org/abs/1706.03762" }
    ]
  },
  recap: "Attention lets each word pull information from earlier words. Queries ask, keys advertise, and values are handed over in proportion to each match, which softmax turns into weights. A word only looks back, so a clue changes the words that come after it, not the ones before. The numbers here are made up. Real models learn theirs from data."
};
