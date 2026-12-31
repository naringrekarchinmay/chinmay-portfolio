window.LESSON = {
  id: "learning",
  title: "Learning from mistakes: loss and gradient descent",
  minutes: 8,
  lede: "Training is a loop. Measure how wrong the model is, then nudge its dials in the direction that makes it less wrong.",
  problem: [
    "In the last lesson the dials were set by a formula. Suppose you did not know that formula. You could still try a weight, measure the average miss, then try a slightly different weight and see whether the miss got better or worse. Repeat that, always moving towards the better answer, and you have a way to learn.",
    "This lesson turns that habit into a method. Squaring each gap between prediction and answer, then averaging, gives one number called the loss. Gradient descent is the rule for changing the dials so the loss goes down: find which way is downhill, then take a small step that way.",
    "The loss is the only thing training looks at."
  ],
  watch: {
    title: "Watch the ball roll downhill",
    caps: [
      "For each trip, the gap between the predicted fare and the real fare is the mistake. Here the base is fixed at 3 and the weight starts at zero.",
      "Square each gap, then average them. That one number is the loss. Large misses count far more than small ones.",
      "Plot the loss against the weight. The curve is a valley, and its lowest point is the best weight. The slope where the ball sits says which way is downhill.",
      "Take small steps downhill. Each step is the slope times a learning rate. As the slope flattens, the steps shrink, and the line settles on the points."
    ]
  },
  try: {
    title: "Set the step size",
    intro: "Adjust the learning rate, then press Step, Run 20 or Reset. The ball on the valley and the line on the points move together.",
    notice: [
      "Set the learning rate to its smallest value and press Run 20. The ball creeps down and the loss falls slowly. Small steps are safe, but they take many rounds.",
      "Raise the learning rate until the ball reaches the bottom in a handful of steps. That is the useful range. Push it higher still. The ball overshoots the valley, swings from side to side, and the loss grows. When the steps are too large, the page reports that the run has diverged.",
      "Press Reset and run again with the same learning rate. The path repeats exactly, because the starting point is fixed. Change only the rate to see how the path changes."
    ]
  },
  example: {
    title: "Five gradient steps, with the loss after each",
    intro: "The same taxi data, with the base fixed at 3. Each step measures the slope of the loss at the current weight, then moves the weight a small distance against that slope.",
    rows: [
      { code: "data = [(1, 5.2), (2, 7.1), (3, 8.8), (4, 11.3), (5, 12.9), (6, 15.2), (7, 16.8), (8, 19.1)]", note: "The same made-up trips." },
      { code: "base = 3.0\nweight = 0.0\nrate = 0.01", note: "The base stays fixed, the weight starts at 0, and the learning rate says how far to move for each unit of slope." },
      { code: "def loss(w):\n    return sum((w * x + base - y) ** 2 for x, y in data) / len(data)", note: "The loss for a weight w: square each gap, then average over all trips." },
      { code: "for step in range(5):", note: "Five rounds. Each one measures the slope, takes a step and prints the result." },
      { code: "    grad = sum(2 * (weight * x + base - y) * x for x, y in data) / len(data)", note: "The slope of the loss at the current weight. Positive means the loss rises as the weight rises." },
      { code: "    weight = weight - rate * grad", note: "Move the weight a small step against the slope, which is downhill." },
      { code: "    print(step + 1, round(weight, 3), round(loss(weight), 3))", note: "Prints the step, the weight and the loss. The five lines are: 1 1.023 24.657, 2 1.524 5.946, 3 1.769 1.454, 4 1.89 0.375 and 5 1.949 0.116." }
    ],
    after: "The loss falls at every step, quickly at first and then more slowly. The steps shrink because the slope shrinks near the bottom of the valley. At step five the weight is still rising, towards about 2.005, the best value when the base is fixed at 3. More steps would bring it closer."
  },
  fit: {
    text: "Gradient descent, or a variant of it, trains almost every neural network in use, from small classifiers to the largest language models. You meet it through the learning rate, through loss curves in training logs, and through the decision to stop when the loss stops improving. Knowing what the loss measures lets you read those logs sensibly.",
    use: [
      "Reading a loss curve and telling a learning rate that is too small from one that is too large",
      "Choosing a loss that matches the task, such as squared gaps for numbers",
      "Comparing two training runs by their final loss on the same data"
    ],
    avoid: [
      "Reading a low training loss as success. The loss on training data can keep falling while the model fails on new data.",
      "Setting the learning rate by feel without trying a range of values",
      "Treating the loss as a quality score for the whole product. It only measures the examples the model was trained on."
    ],
    next: [
      { title: "Neural networks, layer by layer", why: "Gradient descent adjusts the dials of one line. In a network the same loop adjusts many dials at once." },
      { title: "From raw text to assistant", why: "Pretraining runs this loop over huge amounts of text, guessing the next token each time." }
    ]
  },
  check: [
    {
      q: "In the example, what does the learning rate control?",
      options: [
        { t: "The number of trips used to compute the loss.", why: "The example uses all eight trips at every step. The learning rate controls the size of each step." },
        { t: "How far the weight moves for each unit of slope.", right: true, why: "Yes. Each step is the learning rate times the slope. Too large and the steps overshoot. Too small and training crawls." },
        { t: "The loss value the model is trying to reach.", why: "Training does not aim at a loss you set in advance. It moves downhill, and the learning rate only sets how big each move is." }
      ],
      see: "example"
    },
    {
      q: "The loss curve shoots upwards and keeps climbing after a few steps. What is the most likely cause?",
      options: [
        { t: "The model has too few dials to fit the trips well.", why: "Too few dials limit how well the model can fit. They do not make the loss grow with every step." },
        { t: "The learning rate is too large, so each step overshoots.", right: true, why: "Yes. Steps that are too big jump across the valley and land higher on the other side each time." },
        { t: "The data has too many trips for the model to handle.", why: "More trips make the average smoother. They do not cause the loss to climb step after step." }
      ],
      see: "try"
    }
  ],
  deeper: {
    paras: [
      "For the mean squared loss, the gradient with respect to the weight is the average of 2 times the gap times the input. The code computes exactly that expression. Moving against the gradient lowers the loss, provided the step is small enough.",
      "A small learning rate is stable but slow. A large one can overshoot or diverge. Practical optimisers such as Adam adjust the step size for each dial. Ruder (2016) surveys the main variants. Real training uses random batches of examples, which makes each step cheaper and noisier, but the loop is the same."
    ],
    sources: [
      { title: "Ruder (2016): An Overview of Gradient Descent Optimization Algorithms", url: "https://arxiv.org/abs/1609.04747" }
    ]
  },
  recap: "Training measures how wrong the model is with a loss, then changes the dials against the slope of that loss. The learning rate sets the step size. Too small wastes time, and too large overshoots and diverges. Training any neural network is a version of this loop."
};
