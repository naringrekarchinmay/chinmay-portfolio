window.LESSON = {
  id: "images",
  title: "Images, audio and documents as input",
  minutes: 8,
  lede: "A model can read a picture by cutting it into pieces and treating each piece like a token. Pictures and words can then share one sequence.",
  problem: [
    "Photograph a receipt and ask the model for the total and the cheapest item. The receipt says Tea 2.40, Soup 6.50, Toast 3.10 and total 12.00. A text-only model cannot see any of that, because a photo is not text.",
    "So the picture has to become something the transformer can process. The transformer needs vectors as input, the same kind of input the tokens lesson described. The picture is cut into patches, and each patch becomes a vector, the way a token does. Those picture vectors can then sit in the same sequence as the words of your question.",
    "The result depends on the picture's size. Size changes how many patches exist, which changes how many tokens the picture costs, and how clearly the model reads the small print. Test at the sizes you plan to send."
  ],
  watch: {
    title: "Watch a receipt become tokens",
    caps: [
      "The receipt is cut into a grid of patches. The grid is drawn large so you can count it.",
      "Each patch becomes a vector, just as a token does. Patches are the picture's version of tokens.",
      "The picture vectors and the word vectors sit in one sequence, in the order the app sends them.",
      "The model answers from both. At 128 by 96 pixels, the recorded answer was: the total is $12.00, and the cheapest item is tea at $2.40."
    ]
  },
  try: {
    title: "Pick a picture size and see the cost",
    intro: "Choose a size for the receipt, then look at its patches, its token cost and the model's recorded answer. The grid is drawn to show the idea. The token counts and answers are real, from one model (Qwen3.5 9B) on one laptop.",
    notice: [
      "Choose 64 by 48 pixels. The total is right, but the answer calls the cheapest item a coffee for $2.40, not tea. Very small pictures can get the total right and still misname items.",
      "Choose 128 by 96, then 512 by 384. Both answers match the true receipt, with total 12.00 and tea at 2.40. The token cost rises from 14 to 194 between them.",
      "Choose 1,024 by 768. The recorded answer invents two numbers: a total of $17.90 and a T-shirt at $5.00. It did the same with a second receipt. We do not know why. It may be a fault in this local setup rather than in the model, so check any answer read from a picture."
    ]
  },
  example: {
    title: "Working out what a picture costs",
    intro: "We recorded how many tokens each picture size added. The counts fit a simple pattern: one token for each square of 32 by 32 pixels, plus 2 extra. We worked that rule out from the recordings. It fits this model, and other models use other sizes.",
    rows: [
      { code: "def picture_tokens(width, height, patch=32):", note: "32 is the patch size that fits our recordings." },
      { code: "    cols = -(-width // patch)", note: "How many patches fit across. The two minus signs make the division round up." },
      { code: "    rows = -(-height // patch)", note: "The same for the height." },
      { code: "    return cols * rows + 2", note: "One token per patch, plus 2. The extra 2 are probably markers for the start and end of the picture." },
      { code: "recorded = {(64, 48): 14, (128, 96): 14, (256, 192): 50, (512, 384): 194, (1024, 768): 770}", note: "Real counts from Qwen3.5 9B on one laptop." },
      { code: "for (w, h), real in recorded.items():", note: "Compare the rule with each recording." },
      { code: "    print(w, 'x', h, 'rule:', picture_tokens(w, h), 'real:', real)", note: "The rule gives 6, 14, 50, 194 and 770. The real counts are 14, 14, 50, 194 and 770." }
    ],
    after: "The rule is right for four of the five sizes. The smallest picture costs 14 tokens, not 6, so the model seems to enlarge very small pictures first. Doubling the width and height gives about four times the tokens, which is why size matters for cost. Always budget with the count your own model or provider reports."
  },
  fit: {
    text: "Pictures, audio and documents now reach models through many apps. Engineers budget for them the way they budget for text: each picture or page adds tokens to the window. The counts depend on the model, so measure them, and check what the model reads from a picture before you trust it.",
    use: [
      "Sending a receipt, form or screenshot, asking for specific fields, and checking those fields against the original",
      "Budgeting the tokens a picture adds to the context window, at the sizes you will send",
      "Choosing between sending a page as a picture or extracting its text, depending on whether layout matters"
    ],
    avoid: [
      "Trusting numbers read from a picture without checking them against the original",
      "Assuming a larger picture is always read better. The 1,024 by 768 run shows that a larger picture can fail.",
      "Sending full page images when the plain text would do, since the images cost more tokens"
    ],
    next: [
      { title: "Your first call and the system prompt", why: "Chapter 3 starts building: you send your first messages to a model and read what comes back." }
    ]
  },
  check: [
    {
      q: "You double both the width and the height of a picture. Roughly what happens to its token cost?",
      options: [
        { t: "It doubles, because the picture is twice as big.", why: "Twice as wide and twice as tall means four times the area, so there are about four times as many patches." },
        { t: "It becomes about four times as large.", right: true, why: "Yes. Twice as many patches across and twice as many down. In the recordings, 256 by 192 cost 50 tokens and 512 by 384 cost 194." },
        { t: "It stays the same, because it is still one picture.", why: "The model counts patches, not pictures. More pixels mean more patches, apart from very small pictures, which seem to have a minimum." }
      ],
      see: "example"
    },
    {
      q: "A model reads a receipt correctly at 512 by 384 but invents numbers at 1,024 by 768. What is the right lesson?",
      options: [
        { t: "Larger pictures always give better answers, so send the biggest size.", why: "The recordings show the largest size failing. A bigger picture is not a guarantee." },
        { t: "Check answers read from pictures, and test at the sizes you will send.", right: true, why: "Yes. One recorded case does not show the cause, but checking against the original catches the problem." },
        { t: "Models cannot read receipts, so avoid pictures entirely.", why: "The 128 by 96 and 512 by 384 runs read the receipt correctly. The lesson is to test, not to give up." }
      ],
      see: "try"
    }
  ],
  deeper: {
    paras: [
      "The patch idea comes from the Vision Transformer. Dosovitskiy and colleagues split an image into fixed-size patches, turn each patch into a vector, and feed the sequence to a transformer much as text tokens are fed. The paper's title, An Image is Worth 16x16 Words, gives the best-known patch size: 16 by 16 pixels. Qwen3.5 9B's counts fit larger squares of 32 by 32.",
      "Audio follows a similar idea: a sound is cut into short slices, and each slice becomes a vector. Documents can be handled in two ways. You can extract the text and send it as text, which is cheap but loses the layout. Or you can send each page as a picture, which keeps layout and charts but costs more tokens and depends on how clearly the page reads.",
      "The trade-off is detail against cost. Bigger pictures keep fine print but add tokens, and they can fail, as the 1,024 by 768 run shows. The cause there is unknown. It may be a fault in this local setup, so the safe response is to check every answer read from a picture against the original."
    ],
    sources: [
      { title: "Dosovitskiy et al. (2020): An Image is Worth 16x16 Words: Transformers for Image Recognition at Scale", url: "https://arxiv.org/abs/2010.11929" }
    ]
  },
  recap: "A picture is cut into patches, and each patch becomes a vector that sits in one sequence with the words. Pictures cost tokens, and their size changes both cost and accuracy. Each model counts differently, so measure the cost and check what the model reads from a picture at the sizes you send."
};
