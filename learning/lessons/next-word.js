window.LESSON = {
  id: "next-word",
  title: "Choosing the next word",
  minutes: 8,
  lede: "A model writes one token at a time. At each step it scores every possible token, then picks one. Temperature decides how adventurous that pick is.",
  problem: [
    "Suppose you type “For breakfast I had a cup of”. What comes next? Coffee is the likeliest, but tea, hot, oat or strong could all fit. For every token in its vocabulary, which has many thousands of entries, the model produces a score. Then it chooses one.",
    "The scores are log-probabilities: numbers at or below zero, where closer to 0 means more likely. The examples here show them as percentages that add up to 100%. The model then draws one token from that spread. Always taking the top token is one choice. Drawing by chance is another, and temperature controls how much chance is allowed.",
    "Two things are easy to mix up. The scores come from training. Temperature and top-p are settings your code applies afterwards. They change how the final pick is made, not what the model knows."
  ],
  watch: {
    title: "Watch one word get picked",
    caps: [
      "The prompt is “For breakfast I had a cup of”. Its six likeliest candidates are shown with their scores, where closer to 0 is better. These scores are log-probabilities.",
      "The scores become percentages, drawn as column heights and rescaled so the 20 likeliest tokens add up to 100%. Coffee is 60%, tea 17%, hot 4%, black 3%, oat 3% and strong 1%.",
      "One word is drawn by chance. In this sequence it always lands on coffee, so the story can continue.",
      "Coffee joins the sentence. A new list of candidates appears: and 30%, comma 27%, with 26% and full stop 7%."
    ]
  },
  try: {
    title: "Change the temperature",
    intro: "Pick a prompt, change the settings, then draw. The columns show each word’s chance before you draw it.",
    notice: [
      "Set temperature to 0.1 and draw 50 times. Nearly every draw lands on the top word. Set it to 2 and draw 50 times. The tally spreads out, and unusual choices start to appear.",
      "Keep temperature at 1 and set top-p to 0.5. Coffee has 60%, which already reaches 50%, so the pool keeps only coffee.",
      "Choose “The capital of France is” and draw 50 times. At temperature 1, Paris wins about 37 times in 50. At 0.1 it wins nearly every time. The model hasn’t learned anything new: you have only made its top answer more repeatable."
    ]
  },
  example: {
    title: "A sampler in Python",
    intro: "This function applies temperature and top-p, then draws one token. Read it line by line. The input is a dictionary of token to log-probability, the same kind of values as the watch step.",
    rows: [
      { code: "import math, random", note: "Standard library. math gives exp, and random does the draw." },
      { code: "def sample(logprobs, temperature=1.0, top_p=1.0):", note: "Takes the scores, a temperature and a top-p limit. At 1.0 both leave the scores unchanged." },
      { code: "    scaled = {t: lp / temperature for t, lp in logprobs.items()}", note: "Temperature divides the log-probabilities. Below 1 widens the gaps, so the top token dominates. Above 1 narrows them. Never pass 0: real libraries treat it as always taking the top token." },
      { code: "    m = max(scaled.values())", note: "Largest value. Subtracting it before exp avoids overflow and does not change the result." },
      { code: "    exps = {t: math.exp(v - m) for t, v in scaled.items()}", note: "Turns each value into a positive number." },
      { code: "    total = sum(exps.values())", note: "The sum of the positive numbers." },
      { code: "    probs = {t: e / total for t, e in exps.items()}", note: "Softmax: divide by the total so the values add up to 1." },
      { code: "    ranked = sorted(probs.items(), key=lambda kv: kv[1], reverse=True)", note: "Orders the tokens from most to least likely." },
      { code: "    kept, running = [], 0.0", note: "Top-p: start an empty pool and a running total." },
      { code: "    for token, p in ranked:", note: "Walk down the list from the top." },
      { code: "        kept.append((token, p)); running += p", note: "Add the token to the pool and count its share." },
      { code: "        if running >= top_p: break", note: "Stop once the pool holds at least top_p of the probability." },
      { code: "    weights = [p / sum(q for _, q in kept) for _, p in kept]", note: "Rescale the pool so its shares add up to 1 again." },
      { code: "    return random.choices([t for t, _ in kept], weights=weights, k=1)[0]", note: "Draw one token by chance. A token with 60% is drawn about 60 times in 100." }
    ],
    after: "At temperature 1 and top-p 1, the pool is all 20 tokens, and coffee is drawn about 60 times in 100. Lower the temperature and coffee's share rises. Lower top-p and the pool shrinks. Roughly 0 to 0.3 suits extraction, classification and JSON, where there is one right answer. Around 0.7 to 1 suits everyday chat. These are rules of thumb, not measured results. Test them on your own task."
  },
  fit: {
    text: "Every chat reply and agent step ends in a choice like this. Engineers set temperature and top-p in API calls, and the same settings decide how repeatable a test is.",
    use: [
      "Low temperature for classification, extraction and structured output",
      "Higher temperature for brainstorming or varied drafts",
      "Running a prompt several times when you test it, rather than trusting one answer"
    ],
    avoid: [
      "Believing temperature 0 guarantees identical answers. The same input can still give slightly different output, because of hardware and batched computation. Treat it as more repeatable.",
      "Believing a low temperature makes an answer true. It makes the likeliest answer more likely, whether or not it is right.",
      "Tuning temperature on one example and assuming it holds for other inputs"
    ],
    next: [
      { title: "The context window", why: "The chosen token is added to the input, and the whole loop repeats until a limit is reached." },
      { title: "Why models make things up", why: "A fluent, likely-sounding answer is not a checked one. Sampling does not fix that." }
    ]
  },
  check: [
    {
      q: "A model gives coffee 60% and tea 17% at temperature 1. You set temperature to 0.2 and draw many times. What happens to coffee's share?",
      options: [
        { t: "It stays at about 60%, because temperature only changes the wording.", why: "Temperature changes the scores before the draw, so the shares change." },
        { t: "It rises, because low temperature widens the gap to the top token.", right: true, why: "Yes. The top token gets a bigger share, and the draws become more repeatable." },
        { t: "It drops to zero, because low temperature rules out the most likely token.", why: "A low temperature favours the likeliest token. It removes variety, not the top choice." }
      ],
      see: "example"
    },
    {
      q: "Coffee has 60%. You set top-p to 0.5. What ends up in the pool?",
      options: [
        { t: "Only coffee, because 60% already reaches 50%.", right: true, why: "Yes. Top-p keeps the smallest group of top tokens whose shares reach the limit." },
        { t: "Coffee and tea, because the pool needs at least two tokens.", why: "There is no minimum of two. The pool stops growing once the running total reaches top-p." },
        { t: "All 20 tokens, because top-p only changes temperature.", why: "Top-p limits the pool. Temperature changes the scores. They are separate settings." }
      ],
      see: "try"
    }
  ],
  deeper: {
    paras: [
      "Temperature T turns scores z into probabilities with softmax: p_i = exp(z_i / T) divided by the sum of exp(z_j / T). Here the scores are log-probabilities, so dividing by T raises each probability to the power 1/T before renormalising. As T approaches 0 the distribution collapses onto the top token, the limit behind greedy decoding. As T grows, it flattens towards uniform.",
      "Top-p, also called nucleus sampling, was proposed by Holtzman and colleagues in 2019. Rather than keeping a fixed number of tokens, it keeps the smallest set whose probability reaches p. The set adapts. It is small when the model is confident and larger when it is not. Top-k, which keeps a fixed number of tokens, is a simpler alternative with a similar aim.",
      "The trade-offs run both ways. Low temperature and small top-p give consistent output, but can cause repetition and make a model sound more certain than it is. High values add variety, but raise the chance of incoherent text. Change one setting at a time and measure the effect on your own task."
    ],
    sources: [
      { title: "Holtzman et al. (2019): The Curious Case of Neural Text Degeneration", url: "https://arxiv.org/abs/1904.09751" }
    ]
  },
  recap: "A model scores every candidate token. Temperature reshapes those scores before the draw, top-p trims the tail, and the sampler picks one token by chance. Low temperature suits tasks with one right answer, high temperature suits drafts. Neither makes the model correct."
};
