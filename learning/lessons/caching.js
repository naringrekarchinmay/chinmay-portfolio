window.LESSON = {
  id: "caching",
  title: "Reusing work: KV and prompt caching",
  minutes: 8,
  lede: "A model reads your whole prompt before it writes a reply. If the start of the prompt matches last time, much of that reading can be reused.",
  problem: [
    "Suppose your app sends the same prompt every time: instructions, a long handbook and then the question. Here the prompt is 2,837 tokens. On one laptop, with Qwen3.5 9B, reading that prompt with nothing cached took 13.5 seconds.",
    "Much of that work repeats. The handbook is the same on every request, so the model could reuse what it worked out last time. The stored work is held in a structure called the KV cache, which keeps the keys and values that attention needs for each token.",
    "Caching changes the time and cost of reading the input. It is meant to leave the answer alone. The model still writes each reply. What changes is how much of the prompt has to be read again, and that depends on where the changes sit."
  ],
  watch: {
    title: "Watch the reused work grow",
    caps: [
      "Without a cache, every new word means reprocessing the whole text from the start.",
      "The KV cache keeps each token's keys and values. Only the new token needs fresh work.",
      "Prompt caching applies the same idea between requests that start the same way. A new question at the end reuses the shared start.",
      "Change something near the start, and everything after it has to be redone."
    ]
  },
  try: {
    title: "Reorder the prompt and see what is reused",
    intro: "The prompt is made of four blocks: instructions, handbook, today's date and time, and the question. Move the blocks around, then compare two requests where the date and question change. The reused part is highlighted as you go.",
    notice: [
      "Put the date and time at the very top, then send a second request with a new question. Almost nothing can be reused, because the start no longer matches. Move the date to the bottom, and the instructions and handbook are reused again.",
      "Compare the recorded timings for a prompt of about 2,840 tokens: nothing cached took 13.5 seconds, the same start with a new question took 2.5 seconds, and an exact repeat took 0.09 seconds. Changing one line at the very top took 13.9 seconds, almost the same as no cache. These are from one model (Qwen3.5 9B) on one laptop, an Apple M4.",
      "Notice what the timings measure: how long the model took to read the prompt, before it wrote a word. Caching speeds up reading. Writing the reply takes as long as before."
    ]
  },
  example: {
    title: "How much of two prompts can be reused",
    intro: "A prompt cache can reuse only the part of the prompt that is identical from the start. The code finds that shared start. The tokens here are made up, to keep the lists short, and they are not from the model.",
    rows: [
      { code: "def reusable_prefix(old, new):\n    count = 0\n    for a, b in zip(old, new):\n        if a != b:\n            break\n        count += 1\n    return count", note: "Compares the two lists from the start, counts the tokens that match, and stops at the first difference." },
      { code: "old = ['You', ' are', ' a', ' cook', '.', ' Today', ' is', ' Monday', '.', ' Question', ':', ' rice', '?']", note: "Made-up tokens for the first request." },
      { code: "new = ['You', ' are', ' a', ' cook', '.', ' Today', ' is', ' Tuesday', '.', ' Question', ':', ' eggs', '?']", note: "The next day. The date and the question have changed." },
      { code: "print(reusable_prefix(old, new), 'of', len(new), 'tokens can be reused')", note: "Prints 7 of 13 tokens can be reused. The first difference is the day, so everything after it must be processed again." },
      { code: "moved = ['Hi'] + old[1:]", note: "A made-up edit to the very first token." },
      { code: "print(reusable_prefix(old, moved), 'of', len(moved), 'tokens can be reused')", note: "Prints 0 of 13 tokens can be reused. One change at the start leaves nothing to reuse." }
    ],
    after: "Real systems compare token IDs, not words, and each provider sets its own rules for how much is kept and for how long. The idea is the same everywhere. The reusable part is the shared start, so put stable instructions and documents first and the changing question last."
  },
  fit: {
    text: "Caching matters when the same long material goes into many requests, such as instructions, a manual, a codebase or a list of tools. How you order the prompt decides whether that work can be reused. The answer is the same either way, so the gain is mostly speed and cost.",
    use: [
      "Putting stable instructions and reference documents first, and the changing question last",
      "Keeping timestamps and per-user details out of the shared start",
      "Timing your own prompts with and without caching, rather than assuming a gain"
    ],
    avoid: [
      "Putting today's date or a random ID at the top of a prompt that could otherwise be cached",
      "Expecting caching to store and return an old reply",
      "Assuming every provider caches the same way, with the same minimum length or the same retention time"
    ],
    next: [
      { title: "Reasoning models: working before answering", why: "Reasoning models write long working before the answer, so the time spent on each request matters more." },
      { title: "Images, audio and documents as input", why: "A picture or a long document adds many tokens to a prompt, and caching can help reuse them." }
    ]
  },
  check: [
    {
      q: "Your app puts today's date at the very top of every prompt, above the instructions and the handbook. What happens to caching?",
      options: [
        { t: "Nothing changes, because the cache looks only at the question.", why: "The cache reuses an identical start. The date comes first, so it blocks the match before the question is reached." },
        { t: "The cache reuses the date and ignores the rest of the prompt.", why: "Matching starts at the first token and stops at the first difference. A date at the top means little of the rest can be reused." },
        { t: "Little of the prompt gets reused, since the match stops at the date.", right: true, why: "Yes. The shared start is cut short at the date, so the instructions and handbook are read again." }
      ],
      see: "example"
    },
    {
      q: "A friend says: “The cache stores my earlier answers, so the same question will always get the same reply.” What is the best reply?",
      options: [
        { t: "Right. Prompt caching stores replies, so repeated questions are instant.", why: "Prompt caching stores work on the input, not replies. The model still writes each reply." },
        { t: "Partly. Caching works only when the question is the first line of the prompt.", why: "Where the question sits does not turn caching into an answer store. Caching works on the start of the prompt." },
        { t: "Not quite. Caching saves prompt work, but the model still writes each reply.", right: true, why: "Yes. The recorded timings show the saving, and the answer itself is still generated." }
      ],
      see: "try"
    }
  ],
  deeper: {
    paras: [
      "In attention, each token produces a key and a value, as the attention lesson showed. In a decoder model each token looks only backwards, so the keys and values for earlier tokens do not change when new tokens arrive. The KV cache stores them. A new token then needs only its own query plus the stored pairs. Vaswani and colleagues introduced the attention mechanism this relies on.",
      "The trade-off is memory. The stored keys and values grow with every token in the prompt, so a long cache takes space. Caching saves recomputation at the cost of memory. Providers differ in how long they keep a cache and how long a prefix must be before it is reused, and these rules change, so check the current documentation rather than relying on this lesson.",
      "Caching only helps when the prefix matches exactly. A single changed token breaks the match from that point on. Build prompts from fixed blocks, ordered from the most stable to the least stable. The timings in this lesson come from one model on one laptop, so they show the pattern, not a benchmark. Measure with your own prompts."
    ],
    sources: [
      { title: "Vaswani et al. (2017): Attention Is All You Need", url: "https://arxiv.org/abs/1706.03762" }
    ]
  },
  recap: "Caching reuses work the model has already done. The KV cache stores keys and values for each token, so only new tokens need fresh work. Prompt caching does the same across requests that share a start. Put stable material first, because a change near the top makes the model read the rest again."
};
