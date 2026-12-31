window.LESSON = {
  id: "context-window",
  title: "The context window: what the model can see",
  minutes: 8,
  lede: "A model reads a fixed amount of text for each reply. Everything it knows about your conversation has to fit inside that amount.",
  problem: [
    "Imagine a cooking chat that runs for twenty messages. Early on you said you are allergic to peanuts. Now you ask whether a satay sauce is safe. Does the model still know about the allergy? The answer depends on the context window, which most people never see.",
    "The context window is the number of tokens the model can take in at once. The system instructions, the earlier messages, any pasted documents and the reply it is writing all share that one budget. When the total goes over the limit, something has to be left out. Windows are counted in tokens, not words, as the tokens lesson showed.",
    "The model keeps nothing between calls. Each request starts from the text the app sends. So the real question is what the app puts in the box."
  ],
  watch: {
    title: "Watch a chat fill the window",
    caps: [
      "The window is a row of fixed token slots. Instructions, history, documents and the reply must all share them.",
      "Each message takes some of the slots. The chat fills up, message by message.",
      "Over the limit, something must go. Dropping the oldest message removes the peanut allergy first.",
      "The model keeps nothing between calls. The app sends the conversation again each time, with whatever is still left."
    ]
  },
  try: {
    title: "Shrink the window and see what the model sees",
    intro: "Set the window size and pick a policy for when the chat runs over. The panel shows which messages the model would still see, and the recorded replies show what changed.",
    notice: [
      "Make the window large enough for the whole recorded chat, then ask about the satay sauce. With the allergy messages in view, the recorded reply is: “Satay sauce is generally not safe for you because it typically contains peanuts or peanut oil.” With only the question, the recorded reply says the sauce is generally safe. Both replies come from one model (Qwen3.5 9B) on one laptop.",
      "Shrink the window until the allergy messages drop out. Choose drop oldest, and the warning is gone from what the model sees. Try the other two policies and read what each one keeps.",
      "Make the window bigger and remember that more room does not mean equal attention. A warning placed early in a long chat can still be overlooked."
    ]
  },
  example: {
    title: "Trimming a chat to a token budget",
    intro: "The token counts are the ones recorded for this chat. The message texts are shortened, and the budget of 60 tokens is made up, chosen small so the trim is visible. The function keeps the system message, then keeps the newest messages that still fit.",
    rows: [
      { code: "budget = 60", note: "A made-up budget, small enough that the whole chat does not fit." },
      { code: "history = [\n    {'role': 'system', 'text': 'cooking assistant', 'tokens': 11},\n    {'role': 'user', 'text': 'allergic to peanuts', 'tokens': 12},\n    {'role': 'assistant', 'text': 'will keep the allergy in mind', 'tokens': 12},\n    {'role': 'user', 'text': 'rice, eggs and spinach', 'tokens': 11},\n    {'role': 'assistant', 'text': 'egg fried rice', 'tokens': 32},\n    {'role': 'user', 'text': 'cooked rice in the fridge', 'tokens': 10},\n    {'role': 'assistant', 'text': 'eat it within a day', 'tokens': 21},\n    {'role': 'user', 'text': 'a sauce for tomorrow', 'tokens': 10},\n    {'role': 'assistant', 'text': 'grilled chicken skewers', 'tokens': 21},\n    {'role': 'user', 'text': 'is satay sauce safe for me?', 'tokens': 9},\n]", note: "The chat, oldest message first. Each entry has a role, a shortened text and its recorded token count. The allergy is near the top." },
      { code: "def trim(messages, budget):", note: "Keeps the system message, then the newest messages that fit." },
      { code: "    system = [m for m in messages if m['role'] == 'system']\n    rest = [m for m in messages if m['role'] != 'system']\n    used = sum(m['tokens'] for m in system)", note: "Set the system message aside, because it is always kept, and start the count with it." },
      { code: "    kept = []\n    for m in reversed(rest):\n        if used + m['tokens'] > budget:\n            break\n        kept.append(m)\n        used += m['tokens']", note: "Walk back from the newest message and keep each one while it still fits. Stop at the first that does not, so no message is kept out of order." },
      { code: "    return system + list(reversed(kept)), used", note: "System message first, then the kept messages in their original order." },
      { code: "chat, used = trim(history, budget)", note: "Run the trim." },
      { code: "print([m['role'] for m in chat])", note: "Prints ['system', 'user', 'assistant', 'user']." },
      { code: "print('tokens used:', used, 'of', budget)", note: "Prints tokens used: 51 of 60." },
      { code: "print('allergy still visible:', any('peanut' in m['text'] for m in chat))", note: "Prints allergy still visible: False. The app dropped the warning, and the model never saw it." }
    ],
    after: "The app chose what to leave out, not the model. Real apps count with the model's own tokenizer and may summarise old messages instead of cutting them. Whatever the rule, check what the model will still see before you trust its answer."
  },
  fit: {
    text: "Every chat app and agent works inside a context window. Engineers decide what goes into it: instructions, history, retrieved documents and room for the reply. Knowing the budget tells you when a long conversation will start losing things.",
    use: [
      "Deciding how much chat history to send with each request",
      "Checking that a long document, the instructions and the reply all fit before you send them",
      "Keeping safety facts, such as an allergy, in a place the trimming rule will not drop"
    ],
    avoid: [
      "Assuming the model remembers earlier chats. It sees only what the app sends in this call.",
      "Treating a large window as proof that the model reads every line equally well",
      "Dropping the oldest messages without checking whether early messages hold facts you still need"
    ],
    next: [
      { title: "Why models make things up", why: "A model that cannot see a fact may still answer as if it could." },
      { title: "Reusing work: KV and prompt caching", why: "Long material sent again and again costs time, and caching is how that repeated work is reused." }
    ]
  },
  check: [
    {
      q: "After trimming, the model answers the satay question with no warning about peanuts. Why?",
      options: [
        { t: "The model forgot the allergy because of how it was trained.", why: "Training shapes what the model learned in general. This chat's allergy was a message in the window, and the trim removed that message." },
        { t: "The app dropped the oldest messages, allergy included.", right: true, why: "Yes. The model reads only what is sent, and the trimming rule chose what to leave out." },
        { t: "The model deletes facts whenever a new question arrives.", why: "Nothing is deleted from the model. The message was left out of the request, so the model never saw it." }
      ],
      see: "example"
    },
    {
      q: "A friend says: “The model remembers my chats, so I never need to send the history again.” What is the best reply?",
      options: [
        { t: "Right. Models store every chat and recall it on later calls.", why: "In this setup the model keeps nothing between calls. Each call starts from what the app sends." },
        { t: "Only if the window is large enough, because then the history gets stored.", why: "A bigger window fits more text into one call. It does not store anything between calls." },
        { t: "Not quite. The model keeps nothing between calls, so the app resends the chat.", right: true, why: "Yes. The app repeats the history in every request, and whatever does not fit is left out." }
      ],
      see: "problem"
    }
  ],
  deeper: {
    paras: [
      "The window is counted in tokens, and every token takes part in attention. Standard attention compares each token with every token before it, so the work grows with the square of the length, as the transformer lesson showed. Longer windows therefore cost more to process, and replies take longer to start. Qwen3.5 9B allows 262,144 tokens. That is a ceiling on input, not a promise that every token will be used well.",
      "Positions inside a long input are not equally useful. The Lost in the Middle paper reports that models often make better use of information near the start or end of a long context than of information in the middle. The result comes from particular models and tasks, so treat it as a warning to test, not a law.",
      "The trade-off is a design choice. A bigger window keeps more, but costs more and can dilute attention. A smaller window with a good summary or retrieval can work better. The right budget depends on the task, so measure it on your own prompts."
    ],
    sources: [
      { title: "Liu et al. (2023): Lost in the Middle: How Language Models Use Long Contexts", url: "https://arxiv.org/abs/2307.03172" }
    ]
  },
  recap: "The context window is one shared budget of tokens for instructions, history, documents and the reply. When a chat goes over the limit, the app must drop, summarise or refuse. The model keeps nothing between calls, so what the app sends is everything it knows for that reply."
};
