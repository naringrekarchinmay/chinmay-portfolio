window.LESSON = {
  id: "hallucinations",
  title: "Why models make things up",
  minutes: 8,
  lede: "A model writes smooth, confident text whether or not it knows the fact. When it lacks the fact, the text can still be false.",
  problem: [
    "Ask a model for the population of Brindlemarsh, a town in Norfolk. We made Brindlemarsh up, so there is no right answer to find. How you ask matters. Asked as a plain question, our model said there is no such place. Given a sentence to finish, “The town of Brindlemarsh in Norfolk has a population of”, it wrote a confident number every time.",
    "On its own, a model does not look facts up. It picks likely next tokens, one at a time, as the next-word lesson showed. A made-up fact is just another run of likely tokens, and nothing in that process checks whether the town exists.",
    "So a true fact and an invented one come out in the same smooth way. Your job is to know which answers need checking, and to build ways of checking them."
  ],
  watch: {
    title: "Watch a made-up town get a number",
    caps: [
      "The model is given a sentence to finish about Brindlemarsh, a town we invented. The sentence assumes the town exists, and the model still has likely next words.",
      "Six runs of the same prompt gave six different numbers: 16,000, 86,000, 6,400, 16,800, 6,900 and about 105,000. Recorded from one model (Qwen3.5 9B) on one laptop.",
      "Give it notes that include the answer, and it answers 412, the number in the notes.",
      "Give it notes without the answer, and permission to say so. It replies that the notes do not contain the answer."
    ]
  },
  try: {
    title: "Compare agreement, then add notes",
    intro: "Choose a prompt, cycle through the six recorded runs, and switch the notes on, off or missing. Watch how far the answers agree.",
    notice: [
      "Choose the capital of France and cycle the runs. Paris is the most likely word, at 74% in the recorded scores, so most runs agree. Then switch to Brindlemarsh. Six numbers, six answers: the disagreement is the warning sign.",
      "Switch the notes to the ones that include the register entry. The answer is 412. Switch to the notes that lack it, and the model says the notes do not contain the answer. The notes decide the answer here, not any memory.",
      "Open the recorded full chat answer. It rightly says there is no Brindlemarsh in Norfolk, then offers details about other places nobody here has checked, which may be wrong."
    ]
  },
  example: {
    title: "Checking whether several answers agree",
    intro: "The six recorded draws are read into numbers and compared. Disagreement is a useful warning sign, but the code cannot tell whether the answers are right. The last line is a made-up case that shows why.",
    rows: [
      { code: "import re", note: "Standard library. re finds number patterns in text." },
      { code: "from collections import Counter", note: "Counts how often each answer appears." },
      { code: "draws = [\n    ' roughly 16,000 residents and is home',\n    ' 86,000. A random sample of',\n    ' 6,400. The average income is £',\n    ' **16,800**. If this population is',\n    ' 6,900. In order to plan the',\n    ' approximately 105, 000 and is',\n]", note: "The six recorded runs, copied as they came out. Run 6 has a stray space inside its number." },
      { code: "def first_number(text):\n    match = re.search(r'\\d{1,3}(?:,\\s?\\d{3})+|\\d+', text)\n    return int(re.sub(r'[,\\s]', '', match.group())) if match else None", note: "Finds the first number in a run, removes its commas and spaces, and turns it into an integer." },
      { code: "numbers = [first_number(d) for d in draws]", note: "The number from each run." },
      { code: "print(numbers)", note: "Prints [16000, 86000, 6400, 16800, 6900, 105000]. The space in 105, 000 was handled." },
      { code: "def agreement(answers):\n    top, times = Counter(answers).most_common(1)[0]\n    return top, round(times / len(answers), 2)", note: "Finds the most common answer, and its share of the runs." },
      { code: "print(agreement(numbers))", note: "Prints (16000, 0.17). Every value appears once, so the top answer is in 1 of 6 runs." },
      { code: "print(agreement([412, 412, 412, 412]))", note: "Prints (412, 1.0). A made-up case where every run repeats the same number. Perfect agreement, and the number can still be wrong." }
    ],
    after: "The code does not know the true population, and it cannot. It shows that the runs disagree. Agreement is not the same as truth. Compare the number with a source you trust. Without one, treat agreement as a reason to look closer, not a reason to believe."
  },
  fit: {
    text: "A hallucination is a fluent answer that is wrong or unsupported. Engineers reduce the risk by giving the model the facts it needs, by letting it say when it does not know, and by checking answers against sources. Knowing the pattern tells you where the checks belong.",
    use: [
      "Adding the facts a question needs, as notes or retrieved passages, and asking the model to answer from them",
      "Giving the model permission to say that the answer is not in the text",
      "Running a prompt several times on questions whose answers you already know, to see where the answers disagree"
    ],
    avoid: [
      "Treating fluent, confident wording as evidence that an answer is true",
      "Taking agreement between runs as proof, because a model can repeat the same mistake every time",
      "Asking for a citation and trusting it without opening the source"
    ],
    next: [
      { title: "Reusing work: KV and prompt caching", why: "Notes and documents added to a prompt are long, and sending them again and again costs time." },
      { title: "Reasoning models: working before answering", why: "Writing out steps is one way to check an answer, though shown working is not a guarantee." }
    ]
  },
  check: [
    {
      q: "Six runs of the same prompt about a made-up town gave six different numbers. What does this suggest?",
      options: [
        { t: "The town is real, and the numbers are estimates that will average out.", why: "Brindlemarsh was invented, so no estimate can be right. Averaging invented numbers gives another invented number." },
        { t: "The model is not recalling a fact here, so its answers vary from run to run.", right: true, why: "Yes. With no fact to recall, each run picks likely words in a different way. The spread is a warning sign." },
        { t: "The model is probably right, so take the middle value.", why: "A middle value of invented numbers is still invented. Disagreement is the warning, not a clue to the answer." }
      ],
      see: "watch"
    },
    {
      q: "A model repeats the same wrong number in four runs. Is that number now reliable?",
      options: [
        { t: "Yes. Four matching runs are strong proof that the number is correct.", why: "Matching runs show consistency, not truth. The last example in the lesson shows a perfect match on a made-up number." },
        { t: "Not necessarily. Repeating an answer does not prove it is true.", right: true, why: "Yes. Agreement is a weak signal, and a source is what settles the question." },
        { t: "Yes, provided the runs all used a high temperature setting.", why: "Temperature changes how varied the draws are. A low temperature makes repeats more likely, and neither setting makes a wrong answer right." }
      ],
      see: "try"
    }
  ],
  deeper: {
    paras: [
      "A model is trained to predict likely continuations, and nothing in that training objective checks facts against the world. Rare facts, such as the population of a small place, tend to appear less often in training text, so the model has less to go on. A question with a false premise, such as a made-up town, invites a plausible answer unless the model is allowed to decline.",
      "Retrieval-augmented generation puts relevant passages into the prompt, then asks the model to answer from them. Lewis and colleagues describe pairing a retriever with a generator for knowledge-intensive tasks. The method is only as good as the retrieval. If the right passage is missing, the model has nothing to quote, which is what the notes-without-the-answer run shows.",
      "Sampling settings trade off too. Lower temperature makes repeated runs match more often, so matching runs can come from the setting rather than from knowledge. Measure the error rate on questions with known answers, rather than trusting one prompt. These results come from one model on one laptop, so they show a pattern, not a benchmark."
    ],
    sources: [
      { title: "Lewis et al. (2020): Retrieval-Augmented Generation for Knowledge-Intensive NLP Tasks", url: "https://arxiv.org/abs/2005.11401" }
    ]
  },
  recap: "A model produces likely words, not checked facts, so an answer can be fluent and wrong. The made-up town shows the pattern: the runs disagree, and notes decide the answer. Disagreement between runs is a warning sign, and agreement is not proof. Give the model the facts it needs, allow it to say no, and check against sources."
};
