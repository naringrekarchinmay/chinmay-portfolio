window.LESSON={
 id:"speculative",
 title:"Speculative decoding",
 minutes:7,
 lede:"A small model guesses the next few tokens, and the big model checks them all in one pass. When the big model always takes its most likely token, the text is the same as its own.",
 problem:[
  "A big model writes one token per pass through its weights. That pass is slow, and most of its time goes on reading the weights from memory, so writing a long answer one token at a time takes a long time.",
  "Many answers are predictable. Our list reply began “Here are the twelve months of the year in order”, and after that the next words are easy to guess. A small model is cheap to run, so it can guess ahead. The big model can then check several guesses in a single pass, instead of writing each one itself.",
  "This lesson uses real replies from a 9B model and the guesses a 0.8B model made for them. We counted how often the guesses matched. We did not time a full run, so the numbers here are about agreement, not speed."
 ],
 watch:{
  title:"Watch the big model check a row of guesses",
  caps:[
   "A big model writes one token per pass, and most of each pass goes on reading its weights from memory. Writing a long answer one token at a time is therefore slow.",
   "A small model guesses the next 4 tokens quickly. Those guesses cost little, because the small model is fast to run.",
   "The big model checks all 4 guesses in one pass. It keeps the guesses up to the first wrong one, then adds its own next token. So one pass can give several tokens.",
   "With plain greedy choice, which always takes the most likely token, the text is the same as the big model's own. Only the number of passes changes."
  ]
 },
 try:{
  title:"Count the passes",
  intro:"The replies are real: Qwen3.5 9B wrote them, and Qwen3.5 0.8B made the guesses. The panel counts passes and estimates the speed-up. It does not time anything.",
  notice:[
   "Choose one of the three real replies, the months list, the bread explanation or the code, and a guess length k from 1 to 8. Press “Next round” to step through the reply, or “Run to the end”. Kept guesses are green. The first wrong guess is replaced by the big model's own token, in another colour.",
   "Read the counts of big-model passes against tokens written. For the bread reply, k = 1 takes 25 passes for 42 tokens, and k = 8 takes 14. For this reply k = 6 and k = 8 both take 14 passes, so the gain does not grow past 6.",
   "Set the small model's cost, from 5% to 50% of a big pass. The estimate is tokens divided by passes times (1 plus k times the cost). Push the cost up and the guesses stop paying off: for the bread reply at k = 8 and 50%, the estimate is 0.60, so guessing is slower than the big model alone."
  ]
 },
 example:{
  title:"Count the big-model passes",
  intro:"The match list is from our recording of the bread reply, 42 tokens long. A 1 means the small model's guess matched the big model's token at that place, and a 0 means it did not.",
  rows:[
   {code:"def big_passes(match, k):\n    passes = 0\n    i = 0\n    while i < len(match):\n        accepted = 0\n        while accepted < k and i + accepted < len(match) and match[i + accepted] == 1:\n            accepted += 1\n        i += accepted + 1\n        passes += 1\n    return passes",note:"One pass accepts the matching guesses, up to k, then adds one token from the big model. The first wrong guess is replaced by that token."},
   {code:"match = [1,1,1,0,1,0,0,0,1,1,0,1,1,1,1,0,1,1,1,0,1,1,0,1,0,1,0,1,1,1,1,1,1,1,1,1,1,0,0,1,1,1]",note:"Recorded from the bread reply. 1 means the 0.8B guess matched the 9B token."},
   {code:"print(f'tokens in the reply: {len(match)}')",note:"Prints `tokens in the reply: 42`."},
   {code:"for k in (1, 2, 4, 6, 8):\n    passes = big_passes(match, k)\n    print(f'k={k}: {passes} passes, {len(match) / passes:.2f} tokens per pass')",note:"Prints `k=1: 25 passes, 1.68 tokens per pass`, `k=2: 19 passes, 2.21 tokens per pass`, `k=4: 15 passes, 2.80 tokens per pass`, `k=6: 14 passes, 3.00 tokens per pass` and `k=8: 14 passes, 3.00 tokens per pass`."}
  ],
  after:"These are counts of big-model passes, not time. Time also depends on how much the small model's guesses cost, which the try panel estimates."
 },
 fit:{
  text:"Guessing ahead helps when the reply is predictable and the card has spare room. The typical case is one person waiting for a long, regular answer, such as a list, some code or a plain explanation.",
  use:[
   "Long answers that are fairly predictable, such as lists or code",
   "A quiet server where one person is waiting and the card has spare capacity",
   "Measuring how often the guesses match on your own replies before you trust a speed-up"
  ],
  avoid:[
   "Expecting a speed-up on a full server, where the card is already busy",
   "Sampling with the plain accept rule shown here, since it changes the chances of the output",
   "Quoting a speed-up from agreement counts alone"
  ],
  next:[
   {title:"Serving many people at once",why:"Explains why a full server has little room left for guessing ahead."},
   {title:"Scaling to zero and back",why:"Shows how capacity follows traffic, which decides when a card is busy."}
  ]
 },
 check:[
  {q:"A pass proposes 4 guesses, and the first 2 match. The third is wrong. How many tokens does the pass add?",options:[
   {t:"2, the matching guesses only",why:"The big model also writes its own token in the same pass, in place of the wrong guess, so the pass adds one more than the matches."},
   {t:"3, the matches plus one from the big model",right:true,why:"The big model checks all four in one pass, keeps the two that match, and writes its own token at the first miss. That is three tokens for one big-model pass."},
   {t:"4, because all four guesses were checked",why:"Only the guesses before the first wrong one are kept. The guess after the miss is thrown away, so four is too many."}
  ],see:"try"},
  {q:"For the bread reply, the estimate at k = 8 and a 50% cost is 0.60. What does that mean?",options:[
   {t:"Guessing is slower than the big model alone",right:true,why:"Each pass costs one big pass plus 8 guesses at half a pass each, which is more than the passes save. Below 1 means slower than doing nothing."},
   {t:"The reply is wrong and should be rejected",why:"The estimate is about speed, not correctness. With greedy choice the text stays the same, so only the time changes."},
   {t:"The small model did not load",why:"The estimate is worked out from the counts and the cost. A failed load would not produce a number at all."}
  ],see:"try"}
 ],
 deeper:{
  paras:[
   "Each accepted guess saves one big-model pass. A pass that accepts nothing still writes one token, the big model's own, so the number of passes never exceeds the number of tokens. The real speed-up depends on how many guesses match and how cheap the small model is to run.",
   "With sampling, the model picks each token at random according to its chances. The plain accept rule used here does not keep those chances, so sampling needs a special accept rule that does. The plain rule is only safe for plain greedy choice.",
   "Other ways to guess exist, such as extra prediction heads on the big model, or copying text from the prompt. We did not test them. Our numbers measure agreement only. We did not run speculative decoding itself, so no speed-up is measured, and the estimate in the try panel is a model of the cost, not a timing."
  ],
  sources:[
   {title:"Fast inference from transformers via speculative decoding",url:"https://arxiv.org/abs/2211.17192"}
  ]
 },
 recap:"A small model guesses ahead, and the big model checks the guesses in one pass. With greedy choice the output stays the same, and the gain depends on how often the guesses match and how cheap they are."
}
