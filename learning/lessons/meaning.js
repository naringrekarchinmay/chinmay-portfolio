window.LESSON = {
  id: "meaning",
  title: "Meaning as numbers",
  minutes: 9,
  lede: "Words become lists of numbers, and words used in similar ways end up with similar lists. That is how a model can compare meanings at all.",
  problem: [
    "Ask a computer whether cat and dog are related. A plain comparison of letters says no, because the spellings differ. Yet a person knows they are both pets, both animals, and both turn up in similar sentences. A model needs some way to capture that.",
    "The answer is to give each token a vector, which is a list of numbers. The numbers are learned from text, so tokens used in similar contexts end up close together. The model does not store a dictionary definition. It stores a position in a space with thousands of directions.",
    "To compare two vectors we need a measure. The usual one is cosine similarity. It ignores length and looks only at direction. Two arrows pointing the same way score close to 1, and arrows at right angles score close to 0. The examples below use real vectors from Qwen3.5 9B."
  ],
  watch: {
    title: "Watch words take positions",
    caps: [
      "The word cat has a token ID. That ID looks up a row of numbers, and the first six of its 4,096 are shown.",
      "Words are placed on a map by similarity. The 40 real words mostly settle into groups: animals, food, transport, feelings, and people and royals.",
      "Direction, not length. Cosine similarity is the cosine of the angle between two arrows, so vectors that point the same way score close to 1.",
      "The neighbours of cat, ranked by real scores. The best is only 0.213, but random pairs average about 0.01, so it stands out clearly."
    ]
  },
  try: {
    title: "Explore the map and compare words",
    intro: "Tap a word on the map to see its nearest neighbours, compare any two words, or test the famous analogy.",
    notice: [
      "Tap cat on the map. Its nearest neighbours appear with their real scores. The closest one is always from the same group, but the rest can surprise you: car comes second for cat. Try a food next.",
      "Choose any two words in the comparison boxes. The score is their cosine similarity. Cat and dog score 0.213, cat and car score 0.163, and random pairs of tokens average about 0.01.",
      "Press Is king minus man plus woman equal to queen? The result lists the closest of these 40 words with their real scores: king 0.654, woman 0.503, queen 0.189 and girl 0.121. The two input words score highest, so the sum does not return queen first unless you leave them out."
    ]
  },
  example: {
    title: "Cosine similarity on small vectors",
    intro: "The real vectors have 4,096 numbers each, which is too many to read, so this example uses three-number vectors that are made up. The arithmetic is exactly the same.",
    rows: [
      { code: "import math", note: "For the square root in the length of a vector." },
      { code: "def dot(a, b):\n    return sum(x * y for x, y in zip(a, b))", note: "The dot product: multiply matching numbers and add the results." },
      { code: "def norm(a):\n    return math.sqrt(dot(a, a))", note: "The length of a vector: the square root of its dot product with itself." },
      { code: "def cosine(a, b):\n    return dot(a, b) / (norm(a) * norm(b))", note: "Cosine similarity: the dot product divided by the two lengths. Always between -1 and 1, and close to 1 when the directions match." },
      { code: "cat = [0.8, 0.6, 0.1]\ndog = [0.7, 0.7, 0.0]\ncar = [0.1, 0.2, 0.9]", note: "Made-up vectors for cat, dog and car." },
      { code: "print(round(cosine(cat, dog), 3), round(cosine(cat, car), 3), round(cosine([8.0, 6.0, 1.0], cat), 3))", note: "Prints 0.985 0.311 1.0. Cat and dog point in nearly the same direction, and cat and car much less so. The last value compares cat with ten times cat, and it stays 1.0, because length does not count." }
    ],
    after: "Cosine similarity is the usual measure when comparing embeddings. Search and retrieval systems use it to rank documents against a query. A high score means the directions are close. It does not mean the two things are identical."
  },
  fit: {
    text: "Vectors for text are how AI systems compare meanings. Search, retrieval, recommendations and clustering all rely on a vector space and a distance measure. Knowing what cosine similarity measures, and what it does not, stops you from reading too much into a single score.",
    use: [
      "Ranking documents by similarity to a query in a search or retrieval system",
      "Checking whether two sentences that a model treats as similar really point the same way",
      "Choosing an embedding model, since scores depend on the model that produced the vectors"
    ],
    avoid: [
      "Comparing scores from different models as if they shared a scale. Each model has its own space.",
      "Reading a cosine score as a percentage. A score of 0.9 is not 90% of anything.",
      "Assuming a high score means the same meaning. Opposites such as happy and sad also score high here, because people use them in similar sentences."
    ],
    next: [
      { title: "Attention: how a word looks back", why: "Attention is how a model decides which earlier vectors matter for the word it is handling now." },
      { title: "Inside a transformer", why: "The vectors you compare here are the inputs that a transformer block mixes and processes." }
    ]
  },
  check: [
    {
      q: "Two vectors point in exactly the same direction, but one is ten times longer. What is their cosine similarity?",
      options: [
        { t: "About 0.1, because the longer one is ten times bigger.", why: "Length is divided out in cosine similarity. Only direction counts." },
        { t: "1, because the direction is the same.", right: true, why: "Yes. Cosine similarity divides out the lengths, so scaling a vector does not change its score." },
        { t: "It cannot be calculated when the lengths differ.", why: "It can. The lengths are divided out, so different lengths are fine." }
      ],
      see: "example"
    },
    {
      q: "The map shows words as points on a flat page. What should you conclude about two groups that look far apart on it?",
      options: [
        { t: "Their vectors point in exactly opposite directions, as the map shows.", why: "Distance on the flattened map does not establish that. The map is a picture, and it cannot show an opposite relation." },
        { t: "Far-apart groups on the map say little, so check cosine scores.", right: true, why: "Yes. The map keeps close neighbourhoods reasonably well but distorts large distances. The cosine scores are the real measure." },
        { t: "The model has no vector for those words, so it cannot place them.", why: "Every word has a vector, so every word has a place. The map is only a picture of those vectors." }
      ],
      see: "watch"
    }
  ],
  deeper: {
    paras: [
      "Cosine similarity is dot(a, b) divided by the product of the two lengths. It lies between -1 and 1 and does not depend on scale. If the vectors are normalised to length 1 first, the cosine is just the dot product, which is why many search systems normalise their embeddings.",
      "The vectors on the map are rows of the model's input table, with 4,096 numbers per token. Mikolov and colleagues showed in 2013 that word vectors learned from text can capture analogies such as king, man and woman in a roughly linear way. Real vectors do not always return the word you expect, as the recorded result shows.",
      "Two cautions. The map is a flattened picture, so trust the scores over the layout. And these are single-word vectors. Search systems use separate embedding models for whole passages, which often give much higher similarity scores for related text. Cat and car score 0.163, higher than most cross-group pairs, perhaps because the spellings are alike. We have not tested why."
    ],
    sources: [
      { title: "Mikolov et al. (2013): Efficient Estimation of Word Representations in Vector Space", url: "https://arxiv.org/abs/1301.3781" }
    ]
  },
  recap: "A model turns each token into a vector and learns those vectors from text. Similar uses lead to similar directions. Cosine similarity compares direction and ignores length. The map of 40 words shows clusters, but its distances are distorted, so trust the scores over the picture."
};
