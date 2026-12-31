window.LESSON={
 id:"quantization",
 title:"Shrinking a model",
 minutes:8,
 lede:"Storing each number in fewer bits makes a model file smaller and often quicker to run. The answers can drift, so you have to measure them.",
 problem:[
  "You want to run a small model on a laptop. Qwen3.5 0.8B, with each number stored in 16 bits, is 1,559 MB on disk. A smaller file is easier to copy, store and load, and it leaves more memory free for everything else.",
  "The obvious worry is that the answers get worse. Sometimes they do, and how much depends on how far you shrink. Shrinking a model is called **quantisation**, and the rest of this lesson shows how it works and what we measured.",
  "Every number in the test below is from one small model on one laptop. Treat it as a first look, not a verdict on the method."
 ],
 watch:{
  title:"Watch numbers get rounded to fewer bits",
  caps:[
   "A model is billions of numbers, and this file stores each one in 16 bits. The file's size comes from how many numbers there are and how many bits each one takes.",
   "Quantisation rounds each number to a whole number from a short list. Keep one scale for a small group of numbers, store the whole numbers, then multiply back by the scale to rebuild an approximation.",
   "At 8 bits the marks sit close together, so the rounding error is tiny. Two of our three prompts got exactly the same reply as from the full version. At 4 bits only 15 values are allowed, and at 2 bits only 3.",
   "Perplexity scores how well a model predicts a text, and lower is better. The 8-bit file scores 14.86 against 14.83 for the full one, and Q4_K_M scores 16.54 at about a third of the size. The smallest, Q2_K, falls apart at 119.65, with broken replies."
  ]
 },
 try:{
  title:"Round a model yourself, then check the real files",
  intro:"Three parts. Part A is a toy with random numbers. Part B uses the real files, and part C is a simple memory sum.",
  notice:[
   "Part A: move the bits slider from 8 down to 2. It rounds 32 seeded numbers in groups of 8, and the panel shows each original number, its rounded value and the average error. The average error grows as the bits fall. This part is a toy, not a model.",
   "Part B: choose one of the five real sizes. The panel shows its file size, perplexity, speed and its replies to the three prompts, beside the full 16-bit version. Lower perplexity is better. Choose Q4_K_M and compare its fruit reply with BF16: where BF16 names bananas and oranges, Q4_K_M names pears and pomegranates.",
   "Part C: set the number of parameters, from 1 to 400 billion, and the bits for each number. The panel adds a made-up allowance for working space and shows whether the model fits in 8, 16, 24 or 80 GB. At 16 bits, a model of 8 billion takes about 19 GB in all, so 24 GB is the smallest of these that holds it. At 4 bits it takes under 6 GB and fits in 8 GB."
  ]
 },
 example:{
  title:"Rounding to 8 and 4 bits",
  intro:"A short list of invented weights, rounded with one scale for the whole group and then rebuilt. It needs only the standard library.",
  rows:[
   {code:"def quantise(values, bits):\n    top = 2 ** (bits - 1) - 1\n    scale = max(abs(v) for v in values) / top\n    codes = [round(v / scale) for v in values]\n    return [c * scale for c in codes]",note:"One scale for the group. It stores whole numbers, and multiplying back by the scale rebuilds approximate values."},
   {code:"weights = [0.12, -0.53, 0.97, -0.08, 0.31, 0.44, -0.90, 0.02]",note:"Invented weights, the kind of values a model stores."},
   {code:"for bits in (8, 4):\n    back = quantise(weights, bits)\n    worst = max(abs(a - b) for a, b in zip(weights, back))\n    print(f'{bits} bits: biggest error {worst:.4f}')",note:"Prints `8 bits: biggest error 0.0036` and `4 bits: biggest error 0.0686`. No error is more than half a step. The biggest value sets the step, so one very large number makes the rounding coarser for its whole group."}
  ],
  after:"Real files use the same idea with more detail. The names in Part B, such as Q4_K_M, record the choices that were made."
 },
 fit:{
  text:"Quantisation is worth trying when memory, file size or speed is the limit, and when your own test says the answers are still good enough. It is a trade you have to measure.",
  use:[
   "Fitting a model on a laptop or a smaller card",
   "Moving or downloading a model file more quickly",
   "Cutting memory for a model that already passes your own tests"
  ],
  avoid:[
   "Trusting perplexity alone. It measures a book, not your task, so run your own eval.",
   "Going down to 2 bits and expecting usable answers. Our 2-bit replies were broken.",
   "Assuming speed rises whenever size falls. Smaller is usually faster, but not in every step."
  ],
  next:[
   {title:"Rent or run it yourself",why:"Once a model fits, the next question is whether running it yourself costs less than renting it."},
   {title:"Prompt, RAG or fine-tune?",why:"Shows when a change to the model is worth its cost, compared with changing the prompt or the facts it can use."}
  ]
 },
 check:[
  {q:"Our 4-bit file scored 16.54 for perplexity, against 14.83 for the full file, and some replies changed. How should you decide whether it is good enough for your product?",options:[
   {t:"Run your own test on your own questions, and compare",right:true,why:"Perplexity measures predictions on a book, not your task. Only a test on your own questions can say whether the answers are good enough."},
   {t:"Trust the smaller file, since smaller is always better",why:"Smaller is good for memory, but the 4-bit file scored worse on the book. Size tells you what fits, not whether the answers are right."},
   {t:"Accept it, because the file is under 600 MB",why:"A small file can still give worse answers. The size only tells you that it fits, so it cannot settle quality."}
  ],see:"watch"},
  {q:"The 2-bit file (Q2_K) is 431 MB and the 3-bit file (Q3_K_S) is 445 MB. The 2-bit replies were broken. Which conclusion follows?",options:[
   {t:"Use 2 bits, since every megabyte saved counts",why:"The 2-bit file is only 14 MB smaller, and its replies fell apart, so that saving buys very little."},
   {t:"Avoid 2 bits, since it saves very little here",right:true,why:"Going from 3 bits to 2 saves 14 MB here, while the replies fall apart. That is a poor trade, and you only see it by testing."},
   {t:"Choose 2 bits, because smaller files always load faster",why:"A file 14 MB smaller loads hardly any faster, and a fast reply is no use when it is broken."}
  ],see:"try"}
 ],
 deeper:{
  paras:[
   "Each group of numbers shares one scale, and every number is stored as a whole number from a short list. At 8 bits there are 256 patterns, and at 4 bits there are 16. The simple method here leaves one unused, to keep the list even on both sides of zero. Rounding to the nearest step leaves an error of about half a step at most, so a finer list gives smaller errors. In the toy above, the biggest error is 0.0036 at 8 bits and 0.0686 at 4 bits.",
   "Perplexity is the score we used. It is measured on the opening of a public-domain book, “Alice's Adventures in Wonderland”, and lower is better. It shows how well the model predicts ordinary text. That is not the same as doing your job, so the replies in Part B matter as much as the score.",
   "Names such as Q4_K_M tell you the main number of bits and the method, not the average. Scales take space, and some layers stay at higher precision. Going by file size, our Q4_K_M averages about 5.6 bits a number, Q3_K_S about 4.6 and Q2_K about 4.4. That is why Q2_K is barely smaller than Q3_K_S. As a rule of thumb, small models lose more than big ones when they are shrunk. Speed depends on how fast memory can be read as well as on file size. Our measurements come from one laptop and one small model, so they cannot tell you how a larger model would behave."
  ],
  sources:[
   {title:"llama.cpp: quantize",url:"https://github.com/ggml-org/llama.cpp/tree/master/tools/quantize"},
   {title:"GPTQ",url:"https://arxiv.org/abs/2210.17323"}
  ]
 },
 recap:"Fewer bits give smaller and often faster files, and the loss grows as you shrink. Pick the smallest size that passes your own test, and never judge it by file size alone."
}
