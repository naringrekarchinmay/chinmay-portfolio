window.LESSON = {
  id: "reasoning",
  title: "Reasoning models: working before answering",
  minutes: 8,
  lede: "A reasoning model writes its working before the answer. On multi-step problems that can turn a wrong answer into a right one, at the cost of more time and tokens.",
  problem: [
    "Try 47 × 86, then subtract 1,379. Most people work it out in parts: first 47 × 86, then the subtraction. A model asked only for the final number can try to do all of that in one go. The recorded quick answer was 295. The correct answer is 2,663.",
    "A reasoning model gets room to work. It writes intermediate steps first, and each line becomes input for the lines that follow. That is why it can carry a multi-step problem through. No tool is involved in these recordings. The working is plain text that the model writes itself.",
    "Working has a price in time and tokens. In the recording, the quick answer arrived in about 0.2 seconds. The working for the same sum took 33 seconds and 550 tokens. Thinking pays off when the steps matter, and it wastes effort when they do not."
  ],
  watch: {
    title: "Watch a model think before it answers",
    caps: [
      "The model is asked for 47 × 86 − 1,379 and told to reply with only the final number. It says 295, which is wrong.",
      "The model writes its working first. Each line becomes input for the next, so an early result can be used later.",
      "The final answer follows from the working. In this run it is 2,663, which is right.",
      "The cost is many more tokens and more time. This question took 33 seconds and 550 tokens with thinking, against about 0.2 seconds at once."
    ]
  },
  try: {
    title: "Answer at once, or think first",
    intro: "Pick one of the three recorded problems. Compare the quick answer with the thinking run, then reveal the working part by part. The working is shown as plain text, tidied for display only. Tokens and seconds are shown for each run.",
    notice: [
      "Pick the train problem. At once, the model answered 13, which is wrong. With thinking it answered 105, which is right, after 902 tokens and about 55 seconds.",
      "Pick the cakes problem. At once, it answered 280, which is wrong. With thinking, the working reached 378 and then kept rechecking until the 1,800-token limit cut it off after about 108 seconds. It never gave a final reply. Allow enough tokens, because thinking can run over.",
      "All three recorded runs asked only for the final number. In these three problems the quick answer was wrong each time, but three problems do not make a rule. For a simple task where the quick answer is right, thinking adds cost and gains nothing."
    ]
  },
  example: {
    title: "Checking the train problem one stop at a time",
    intro: "The train problem repeats one rule: a quarter of the people get off, then 6 get on. Writing it as code makes each step visible. The division is exact here, because every count is a multiple of 4.",
    rows: [
      { code: "passengers = 280", note: "The number of people on the train before the first stop." },
      { code: "for stop in range(1, 5):", note: "Four stops, numbered 1 to 4." },
      { code: "    off = passengers // 4", note: "A quarter of the people get off. // is integer division, which is exact here." },
      { code: "    passengers = passengers - off + 6", note: "Those who stay on, plus the 6 who get on." },
      { code: "    print('after stop', stop, ':', passengers)", note: "Prints the count after each stop: 216, then 168, then 132, then 105." },
      { code: "print('people on the train:', passengers)", note: "Prints people on the train: 105. The thinking run reached the same number. The quick answer of 13 is far from it." }
    ],
    after: "Writing the steps out is the same move the model makes in its working: each line uses the result of the one before. Shown working is still no guarantee. A model can write steps that look right without matching what actually produced its answer, so check the steps as well as the result."
  },
  fit: {
    text: "Reasoning models suit problems where the answer depends on several steps, such as arithmetic chains, scheduling and checking logic. For a simple lookup or a rewrite, the extra time and tokens often buy nothing. Engineers decide per task, and measure both quality and cost.",
    use: [
      "Multi-step calculations and logic puzzles, where one wrong intermediate result spoils the answer",
      "Reading a model's steps and testing each one, rather than trusting the final line",
      "Setting a generous token limit, so the working can finish before the reply"
    ],
    avoid: [
      "Turning thinking on for every request, when the quick answer would do",
      "Assuming the shown working is the reason the answer was chosen",
      "Setting a tight token limit, which can cut the working off before any answer appears"
    ],
    next: [
      { title: "Images, audio and documents as input", why: "Reasoning over a picture or a document needs that input to be in the window first." }
    ]
  },
  check: [
    {
      q: "A model answers the train problem wrong at once (13) but right after thinking (105). Which explanation fits?",
      options: [
        { t: "The thinking run looked the answer up in a table of train problems.", why: "Nothing in the recording shows a lookup. The working is written in the same reply, step by step." },
        { t: "Each written step gives later steps something to build on.", right: true, why: "Yes. The working puts intermediate results into the text, and later lines can use them." },
        { t: "Thinking makes the model switch to a calculator for each step.", why: "No tool is involved in these recordings. The working is plain text that the model writes itself." }
      ],
      see: "example"
    },
    {
      q: "A friend says: “Turn thinking on every time, because it can only make answers better.” What is the best reply?",
      options: [
        { t: "Agreed. More working always means a better answer, with no real cost.", why: "Thinking costs time and tokens, and the cakes run shows it can run past the limit and give no reply." },
        { t: "Not always. It costs more time and tokens, and can run past the limit.", right: true, why: "Yes. Use it when the steps matter, and allow enough tokens for the working and the reply." },
        { t: "It only helps with arithmetic, so it is never useful for writing.", why: "The recordings are arithmetic puzzles and say nothing about writing. Neither 'always' nor 'never' follows from them." }
      ],
      see: "try"
    }
  ],
  deeper: {
    paras: [
      "Chain-of-thought prompting asks a model to write intermediate steps before its answer. Wei and colleagues reported large gains on arithmetic and reasoning tasks with large language models. The effect depends on the model and the task, so do not expect the same gain everywhere.",
      "Shown working is not a guaranteed record of why an answer was chosen. Turpin and colleagues found that explanations could shift with a biased hint in the prompt without the explanation mentioning the hint. A reasoning trace is evidence to read and test, not proof.",
      "The trade-off is token cost against accuracy. Working uses tokens from the same context window, and a long working can crowd out the input you need. Leave room for both the working and the reply, and test on your own problems. The three recorded problems are a small sample from one model on one laptop."
    ],
    sources: [
      { title: "Wei et al. (2022): Chain-of-Thought Prompting Elicits Reasoning in Large Language Models", url: "https://arxiv.org/abs/2201.11903" },
      { title: "Turpin et al. (2023): Language Models Don't Always Say What They Think: Unfaithful Explanations in Chain-of-Thought Prompting", url: "https://arxiv.org/abs/2305.04388" }
    ]
  },
  recap: "A reasoning model writes working before its answer, and each step becomes input for the next. That helps on multi-step problems. The cost is time and tokens, and the working can run past a limit. Shown working is evidence to check, not a guarantee of why the answer was chosen."
};
