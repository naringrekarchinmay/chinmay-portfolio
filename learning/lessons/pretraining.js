window.LESSON = {
  id: "pretraining",
  title: "From raw text to assistant: pretraining and post-training",
  minutes: 9,
  lede: "A model that can finish any sentence is not yet a helpful assistant. Two later stages teach it to answer.",
  problem: [
    "Suppose you want a model that answers questions. You might assume you can show it question and answer pairs and teach it directly. Most of what a model knows about language comes earlier, from very large amounts of ordinary text.",
    "The first step, pretraining, works like a game of guess the next word. The model reads a passage with the next token hidden, makes a guess, and is corrected. Repeat that over a huge body of text and the weights start to capture grammar, facts and style. The result is good at continuing text. It has not yet learned to be helpful.",
    "The later steps, called post-training, teach it what to do with that skill. This lesson covers two of them: instruction training and preference training. Both use the same loop of guess, measure and correct that you saw in the learning lesson, applied to different kinds of examples."
  ],
  watch: {
    title: "Watch a model learn to continue text",
    caps: [
      "Pretraining hides the next word, the model guesses, the numbers are corrected, and the loop repeats over a vast amount of text.",
      "The result continues text. Given a question, it may carry on with more questions, because that is what similar text often looks like.",
      "Instruction training uses examples of questions with good answers, so the model learns the shape of a helpful reply.",
      "Preference training shows two answers and shifts the model towards the one people preferred. Each step is small, and many comparisons add up."
    ]
  },
  try: {
    title: "Compare raw text with a finished assistant",
    intro: "There are two parts. In part A, compare one prompt as plain text and in the chat format. In part B, pick the better answer four times and watch the preference scores move.",
    notice: [
      "Part A: read the two replies to “What is the capital of France?” side by side. As plain text, the model answers and then drifts on to the area of a rectangle, which nobody asked about. In the chat format it answers and stays on the topic. Both are from the finished assistant, so a true pretrained model would wander further.",
      "Part B: choose the answer you prefer in each of the four pairs. Each choice nudges three made-up scores for short, polite and careful. Watch the bars move. The update is the real logistic step from the example below, but the features are chosen for the demo.",
      "Make different choices on a second pass and the scores move in another direction. The scores record what the chosen answers had in common. They do not decide what good means for everyone."
    ]
  },
  example: {
    title: "One preference update, by hand",
    intro: "A preference model gives each answer a score, then nudges the scores so the answer that was chosen ends up higher. This is a simplified version with three features and four made-up comparisons.",
    rows: [
      { code: "import math", note: "The math module, for exp in the logistic function." },
      { code: "weights = [0.0, 0.0, 0.0]", note: "One weight each for short, polite and careful. They start at zero, so every answer scores 0." },
      { code: "rate = 0.5", note: "How big each nudge is." },
      { code: "def score(f):\n    return sum(w * x for w, x in zip(weights, f))", note: "An answer's score is the weighted sum of its features." },
      { code: "pairs = [([1, 0, 1], [0, 1, 0]), ([1, 0, 0], [0, 1, 1]), ([1, 1, 0], [0, 0, 1]), ([1, 0, 1], [0, 1, 0])]", note: "Four choices. Each pair is (winner, loser). Each list is [short, polite, careful], where 1 means the answer has that feature." },
      { code: "for win, lose in pairs:", note: "Go through the choices in order." },
      { code: "    p = 1 / (1 + math.exp(-(score(win) - score(lose))))", note: "The chance the model gives to the winner winning, worked out from the gap between the two scores." },
      { code: "    g = 1 - p", note: "How wrong the model was. Close to 1 when it expected the loser to win, so the update is large." },
      { code: "    for i in range(3):", note: "Update each feature weight." },
      { code: "        weights[i] += rate * g * (win[i] - lose[i])", note: "Raise the weights of features the winner has and the loser lacks. Lower the reverse." },
      { code: "print([round(w, 3) for w in weights], round(score([1, 0, 1]) - score([0, 1, 0]), 3))", note: "Prints [0.887, -0.379, -0.059] 1.208. Short and careful rose and polite fell. An answer that is short and careful now outscores a polite one by 1.208." }
    ],
    after: "Each update is small, and its size depends on the gap. When the model already agreed with a choice, p was near 1, g was near 0, and little changed. Real preference training follows the same idea with a neural network and a very large set of comparisons."
  },
  fit: {
    text: "Pretraining and post-training shape the behaviour you see in your application. The broad capability mostly comes from pretraining, while much of the manner, format and tone of a chat comes from post-training. For an AI engineer, this explains why a base model can know a great deal yet respond badly to instructions, and why two models of similar size can feel very different.",
    use: [
      "Choosing between a base model and an instruction-tuned model for a given task",
      "Reading a chat template and knowing that it changes the replies you get",
      "Understanding why feedback data, and not only more text, shapes what a model does"
    ],
    avoid: [
      "Assuming a pretrained model will follow instructions. It was trained to continue text, so it may answer a question with another question.",
      "Treating preference scores as a measure of truth. They record what the people who labelled the data preferred.",
      "Comparing outputs from different models without using the same prompt format, because the format changes what you see."
    ],
    next: [
      { title: "Meaning as numbers", why: "Pretraining needs text turned into numbers first. The next lesson shows how words become vectors." },
      { title: "Choosing the next word", why: "Guessing the next token is also how the finished model writes its replies." }
    ]
  },
  check: [
    {
      q: "A pretrained model is given “What is the capital of France?” and replies with another question. Why?",
      options: [
        { t: "The model does not know the answer to that question.", why: "It probably does know. The issue is that it was trained to continue text, and questions are often followed by more questions." },
        { t: "Pretraining taught it to continue text, not to answer questions.", right: true, why: "Yes. Instruction training is what teaches a reply to a question. Before that, the model continues whatever text it is given." },
        { t: "The model cannot read questions that end with a question mark.", why: "Reading questions is something it does all the time. The reply is a continuation, not a failure to read." }
      ],
      see: "watch"
    },
    {
      q: "In preference training, what does one update change?",
      options: [
        { t: "It copies the preferred answer into the model's output.", why: "Nothing is copied. The weights shift slightly so that answers like the preferred one score higher later." },
        { t: "It nudges the scores so the preferred answer ranks higher.", right: true, why: "Yes. One comparison gives a small nudge, and many comparisons together shape the model." },
        { t: "It pulls the two answers together until they match closely.", why: "The update separates the scores. It does not merge the answers." }
      ],
      see: "try"
    }
  ],
  deeper: {
    paras: [
      "Pretraining usually minimises the cross-entropy between the predicted probabilities over tokens and the token that actually comes next. It is the loss from the learning lesson, with a probability for each possible token.",
      "Instruction training is supervised fine-tuning on prompt and response pairs. Preference training fits a reward model to comparisons and tunes the model towards answers that score well. Ouyang and colleagues describe this pipeline, with human feedback, in their 2022 paper. The logistic update in the example is a simple model of pairwise choice: the chance the winner wins is a sigmoid of the score gap. Preference data records what labellers preferred, not a standard of truth."
    ],
    sources: [
      { title: "Ouyang et al. (2022): Training language models to follow instructions with human feedback", url: "https://arxiv.org/abs/2203.02155" }
    ]
  },
  recap: "A pretrained model learns to continue text by guessing the next token over a huge corpus. That skill is broad but not yet helpful. Instruction training teaches it what a good reply looks like, and preference training shifts it towards answers people prefer. The chat format and these stages together make the assistant you use."
};
