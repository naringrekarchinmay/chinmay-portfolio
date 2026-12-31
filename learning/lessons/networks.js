window.LESSON = {
  id: "networks",
  title: "Neural networks, layer by layer",
  minutes: 9,
  lede: "A single neuron can only draw one straight boundary. Stacking neurons with a bend between them lets a network draw curves.",
  problem: [
    "Picture two groups of points. One group sits in the middle, and the other forms a ring around it. Now try to separate them with one straight line. You cannot. Whichever way you place the line, some points end up on the wrong side.",
    "A single neuron does one simple thing. It takes a weighted sum of its inputs, adds a bias, and decides yes or no. In two dimensions its decision boundary is a straight line. Many real problems are not straight, so one neuron is not enough.",
    "The fix is to use several neurons, each with its own line, and feed their outputs into another neuron. A bend between the layers lets the lines combine into a curve. The steps below show how the pieces fit together."
  ],
  watch: {
    title: "Watch the lines combine",
    caps: [
      "One neuron draws one straight boundary. On the ring data, that line gets some points wrong wherever it sits.",
      "The inner cluster and the outer ring are the problem. No straight line separates them, so a single neuron always makes mistakes here.",
      "Several neurons, each with its own line, feed the next layer. Each one contributes a piece of the boundary.",
      "The outputs pass through a bend, either ReLU or tanh. Combined, the lines close into a curved boundary around the centre."
    ]
  },
  try: {
    title: "Train a small network",
    intro: "Choose how many hidden neurons to use, switch the bend on or off, then press Train. The boundary and the accuracy update on the canvas.",
    notice: [
      "Pick 1 neuron with the bend on and press Train. The boundary stays a straight line, and accuracy stalls well short of 100%. That is the limit of one neuron.",
      "Turn the bend off and pick 8 neurons. The lines still combine into a straight boundary, because stacking straight-line steps gives another straight line. Accuracy stays poor, however many neurons you add.",
      "Turn the bend on, pick 8 neurons, and press Train. The boundary curves around the centre and accuracy rises. Training starts from a fixed seed, so the same settings give the same result. Cancel stops a run early."
    ]
  },
  example: {
    title: "A forward pass through a small network",
    intro: "A forward pass sends an input through the network to get an output. This network has two hidden neurons and one output neuron. The weights are set by hand, so you can follow every number.",
    rows: [
      { code: "def relu(z):\n    return max(0.0, z)", note: "The bend. Negative values become zero, and positive values pass through unchanged." },
      { code: "x = [-1.0, 2.0]", note: "The input: two numbers, such as the coordinates of a point." },
      { code: "h1 = relu(0.5 * x[0] + 1.0 * x[1] + 0.1)", note: "Hidden neuron 1: a weighted sum of the inputs plus a bias of 0.1, then the bend. The sum is 1.6, so the output is 1.6." },
      { code: "h2 = relu(-1.0 * x[0] + 0.5 * x[1] - 0.2)", note: "Hidden neuron 2, with its own weights and bias. The sum is 1.8, so the output is 1.8." },
      { code: "out = 1.0 * h1 + 2.0 * h2 - 0.3", note: "The output neuron combines the two hidden values with weights 1.0 and 2.0, then subtracts 0.3." },
      { code: "print(round(h1, 2), round(h2, 2), round(out, 2))", note: "Prints 1.6 1.8 4.9." }
    ],
    after: "Both hidden neurons are active for this input, so the output depends on both. If an input made a neuron's sum negative, the bend would set that neuron's output to zero, and it would contribute nothing. Without the bend, the whole stack would collapse into one straight line."
  },
  fit: {
    text: "Neural networks are the basic building block of modern AI, including the transformer models behind language assistants. You rarely build one from scratch, but you do need the vocabulary: layers, hidden units, activation functions, and what training changes. These ideas explain why more layers can represent more complex patterns, and why they can also memorise the training data.",
    use: [
      "Following a model card or paper that describes layers, widths and activation functions",
      "Working out why a small model cannot fit a pattern that a larger one learns",
      "Explaining to a colleague why a bend between layers is needed"
    ],
    avoid: [
      "Assuming more neurons always means better results. Extra capacity can memorise the training points rather than find the pattern.",
      "Reading a drawn boundary as proof of what the model understands. It shows where the model put its lines for those points.",
      "Expecting one network size to suit every problem. The right size depends on the data."
    ],
    next: [
      { title: "From raw text to assistant", why: "Networks learn from examples. The next lesson shows how a language model learns from a vast amount of text." },
      { title: "Meaning as numbers", why: "Before a network can use words, each token has to become a vector of numbers." }
    ]
  },
  check: [
    {
      q: "Why does a network with no bend between its layers fail to draw a curve, however many neurons it has?",
      options: [
        { t: "Each neuron can take only two inputs, which caps its power.", why: "Neurons can take many inputs. The limit comes from what the combination can express, not from the input count." },
        { t: "Stacked straight-line steps still give one straight line.", right: true, why: "Yes. Composing linear steps gives another linear step. The bend breaks that pattern and lets the boundary curve." },
        { t: "The total number of neurons must be odd to form a curve.", why: "There is no odd-number rule. Adding neurons without a bend still leaves the boundary straight." }
      ],
      see: "try"
    },
    {
      q: "In the example, what happens when a hidden neuron's weighted sum is negative?",
      options: [
        { t: "The neuron passes the negative value on unchanged.", why: "That would be true with no bend. The bend in relu sets negative values to zero." },
        { t: "The neuron outputs zero and adds nothing to the output.", right: true, why: "Yes. relu returns zero for a negative input, so that neuron contributes nothing for that input." },
        { t: "The network stops early and reports an error to the user.", why: "A forward pass does not stop. The bend clips the negative value, and the rest of the network carries on." }
      ],
      see: "example"
    }
  ],
  deeper: {
    paras: [
      "A neuron computes a = f(w · x + b), where w is a weight vector, b is a bias and f is an activation function. Common choices are ReLU, which is max(0, z), and tanh. Without f, a stack of layers reduces to one linear map. With f, the stack can represent far more complicated functions.",
      "Networks are trained by gradient descent on a loss, as in the previous lesson. The gradients flow backwards through the layers, which is the procedure called backpropagation. It applies the chain rule to every weight, and modern frameworks compute those gradients automatically.",
      "A wider network can fit a boundary more closely, but it can also memorise. The accuracy on points a network was trained on shows how well it fits them. Only points held back from training show how it will do on new data. Keeping those two numbers apart is one of the most useful habits in applied machine learning."
    ],
    sources: [
      { title: "Goodfellow, Bengio and Courville (2016): Deep Learning", url: "https://www.deeplearningbook.org/" }
    ]
  },
  recap: "One neuron is a weighted sum with a decision, so it draws one straight line. Several neurons feed the next layer, and a bend between layers lets their lines combine into a curve. Training finds the weights. Without the bend, extra layers add nothing, and the boundary stays straight."
};
