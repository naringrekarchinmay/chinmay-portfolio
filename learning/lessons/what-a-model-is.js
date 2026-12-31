window.LESSON = {
  id: "what-a-model-is",
  title: "What a model is: numbers in, prediction out",
  minutes: 7,
  lede: "A model is a function with adjustable dials. You give it numbers, it returns a number, and training is the search for good dial settings.",
  problem: [
    "Suppose a taxi company asks you to guess the fare for a trip. The meter has not started, so all you know is the distance. You look at past trips and notice that longer rides cost more. How much more? You could draw a line through the points by eye. A model does the same job, but it finds the line with arithmetic.",
    "Here are eight made-up trips, each a distance in km and a fare: (1, 5.2), (2, 7.1), (3, 8.8) and so on up to (8, 19.1). Plot them and they form a rising band that is nearly straight. The question is which line to draw through them.",
    "A straight line needs two numbers: how steep it is, and where it crosses the vertical axis. A model with one input and one output works the same way. It has a weight, which is the slope, and a base, which is the starting value. Those two numbers are the whole model. Everything it knows is stored in them."
  ],
  watch: {
    title: "Watch a distance become a fare",
    caps: [
      "A distance goes into a machine with two dials, a weight and a base. A fare comes out.",
      "Inside, the machine multiplies the distance by the weight and adds the base. With 5 km, a weight of 1.2 and a base of 6, the sum is 12.",
      "Turn the dials and the line moves against the points. Each gap between a point and the line is a miss.",
      "The same idea scales up. This model has two numbers. Qwen3.5 9B has about 9 billion, and every one of them is set by training on examples."
    ]
  },
  try: {
    title: "Turn the dials yourself",
    intro: "Move the two sliders, then see how close the line sits to the points.",
    notice: [
      "Set the weight near 2 and the base near 3. The line runs close to the points, and the average miss gets smaller. Each vertical gap is the miss for one trip.",
      "Press Show the best line. The least squares line appears with the weight and base it chose. It is the line with the smallest total squared gap. Compare its average miss with the one you reached by hand.",
      "Push the weight down to 0. The line goes flat, the gaps grow, and the average miss rises. One number summarises how wrong a line is, and you can watch it change as the dials move."
    ]
  },
  example: {
    title: "The best line and its average miss",
    intro: "This computes the least squares line for the eight trips, then measures how far each point misses it. It uses plain Python with no libraries.",
    rows: [
      { code: "data = [(1, 5.2), (2, 7.1), (3, 8.8), (4, 11.3), (5, 12.9), (6, 15.2), (7, 16.8), (8, 19.1)]", note: "The eight made-up trips, each as (distance in km, fare)." },
      { code: "n = len(data)\nxs = [x for x, _ in data]\nys = [y for _, y in data]", note: "How many trips there are (8), then the distances and the fares as separate lists." },
      { code: "mx = sum(xs) / n\nmy = sum(ys) / n", note: "The average distance, 4.5 km, and the average fare, 12.05." },
      { code: "weight = sum((x - mx) * (y - my) for x, y in data) / sum((x - mx) ** 2 for x in xs)", note: "The slope with the smallest total squared gap. The top sums how the two move together, and the bottom sums how far the distances spread." },
      { code: "base = my - weight * mx", note: "The crossing point. The line always passes through the average distance and the average fare." },
      { code: "misses = [abs(y - (weight * x + base)) for x, y in data]", note: "Each trip's miss: the real fare minus the line's prediction, made positive." },
      { code: "print(round(weight, 2), round(base, 2), round(sum(misses) / n, 2))", note: "Prints 1.98 3.12 0.16: a weight of 1.98, a base of 3.12, and an average miss of 0.16." }
    ],
    after: "An average miss of 0.16 means a typical prediction sits about 0.16 from the real fare, in the same units as the fare. That is the first number to check when a model's output looks wrong. The line is fitted to eight made-up trips, so it says nothing about real taxi pricing."
  },
  fit: {
    text: "Every model you will use in AI engineering is this idea at a much larger scale. Inputs go in, learned dials shape the output, and the number of dials decides how much the model can express. Thinking of a model as stored numbers helps you ask the right questions about size, cost and what the model has learned.",
    use: [
      "Reading model cards that quote a parameter count, such as 9 billion, and knowing what that number counts",
      "Treating a model as a function, then checking its outputs against examples where you already know the answer",
      "Building a simple baseline, such as a straight line, before you trust a complicated model"
    ],
    avoid: [
      "Reading a prediction as a fact about the world. The line is fitted to the data you gave it, so it is only as good as that data.",
      "Judging a model by one average. The average miss hides which trips it got badly wrong.",
      "Assuming a larger model is always better. More dials can fit noise as easily as signal."
    ],
    next: [
      { title: "Learning from mistakes", why: "The dials in this lesson were set by a formula. Next you see how a computer adjusts them using the gaps." },
      { title: "Neural networks, layer by layer", why: "Stacking simple units with a bend between them is how one line becomes a curve." }
    ]
  },
  check: [
    {
      q: "In the taxi example, what does a weight of 1.98 mean?",
      options: [
        { t: "The starting fare a trip has when its distance is zero.", why: "That is the base, which is 3.12. The weight is the slope: how much the fare rises for each extra km." },
        { t: "Each extra kilometre adds about 1.98 to the fare.", right: true, why: "Yes. The slope is the change in prediction for one unit of distance." },
        { t: "The model is 1.98 times as accurate as a flat line.", why: "The weight is not an accuracy score. The average miss is the number that shows how close the line sits to the points." }
      ],
      see: "watch"
    },
    {
      q: "Your line misses each trip by about 0.16 on average. What does that tell you?",
      options: [
        { t: "The model predicts the real fare exactly for every trip.", why: "An average miss of 0.16 means the predictions are close on average, not exact. Individual misses still vary." },
        { t: "The model has learned the real rule behind taxi fares.", why: "The line is fitted to eight made-up trips. It describes those points and says nothing about real pricing." },
        { t: "A typical prediction misses the real fare by about 0.16.", right: true, why: "Yes. The average miss is the mean size of the gap, in the same units as the fare." }
      ],
      see: "try"
    }
  ],
  deeper: {
    paras: [
      "For a line y = w x + b, the least squares solution is w = sum((x - mean x)(y - mean y)) / sum((x - mean x) squared), and b = mean y minus w times mean x. These are the formulas the example uses. The line always passes through the point of average input and average output.",
      "Training minimises a loss, and squaring the gaps has two practical effects. Large misses count much more than small ones, and the total varies smoothly with the dials, so calculus can find its low point. The average absolute miss is easier to read, but it has no equally simple formula for its best line.",
      "A real model has billions of dials, and training sets them in small steps, which the next lesson covers. Weight, parameter and dial all mean a number inside the model that training sets."
    ],
    sources: [
      { title: "Goodfellow, Bengio and Courville (2016): Deep Learning", url: "https://www.deeplearningbook.org/" }
    ]
  },
  recap: "A model maps numbers to numbers through learned dials. A line has two: a weight for the slope and a base for the starting point. Least squares finds the best pair in one calculation. Large models follow the same pattern with billions of dials, and training sets them."
};
