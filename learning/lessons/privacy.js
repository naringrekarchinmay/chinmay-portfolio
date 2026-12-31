window.LESSON={
 id:"privacy",
 title:"Keeping private data private",
 minutes:8,
 lede:"Private details can leak through a prompt, a log, a cache or a shared search index. Remove them before the model sees them, and keep keys out of prompts and code.",
 problem:[
  "A customer writes to a bike shop: “Ana on Mill Lane asked me to email sam.reader@example.com and call 555-010-0142.” The shop wants the model to draft a reply. The model needs neither the email address nor the phone number to write it, but the full message goes out with both in it, and it may be kept in a log.",
  "Private data can leak in several places: the prompt, the logs, a cache, and an index that many people search. Checking only the prompt is not enough.",
  "One way to lower the risk is to swap the details for tokens before the call, such as [EMAIL_1], and put the real values back into the reply afterwards. The model works on the tokens. Your code keeps the details."
 ],
 watch:{
  title:"Watch private details stay behind",
  caps:[
   "Private data can leak through prompts, logs, caches and shared indexes. Check each of them, not only the prompt.",
   "Redact: patterns swap each email address and phone number for a token before the call, such as [EMAIL_1].",
   "The model works on the tokens. It never sees the real email address, and your code puts the details back into the reply.",
   "Keys belong in a secrets store and should be swapped regularly, never kept in a prompt, in code or in a log. If one leaks, replace it, since deleting the copy does not undo the exposure."
  ]
 },
 try:{
  title:"Redact a message and restore the reply",
  intro:"A live redactor. Type or edit an invented message, and see what the model would receive and what comes back to the customer.",
  notice:[
   "Type or edit the message. The patterns find email addresses, phone numbers, card-like numbers (checked with the Luhn check, a sum that real card numbers pass) and codes, and each one becomes a token. The panel shows what the model would see, and a reply with the real values put back. The model's reply is simulated, and you can edit it.",
   "Find “my neighbour Ana on Mill Lane” in the starting message. The name and the street are not caught, because the patterns look only for emails, phone numbers, cards and codes. Names need a detector trained to find them, and even a detector misses some."
  ]
 },
 example:{
  title:"Redact and restore with two patterns",
  intro:"The example redacts email addresses and phone numbers, then restores them in a reply. It uses only the standard library.",
  rows:[
   {code:"import re",note:"The only library needed. Two patterns follow, one for email addresses and one for phone-like numbers."},
   {code:"EMAIL = re.compile(r'[\\w.+-]+@[\\w-]+\\.[\\w.]+')\nPHONE = re.compile(r'\\+?\\d[\\d -]{7,}\\d')",note:"Two patterns. They are simple on purpose. They miss some forms of these details, and the phone pattern also catches other long numbers, such as dates."},
   {code:"def redact(text):\n    found = {}\n    def swap(kind):\n        def repl(match):\n            token = f'[{kind}_{len(found) + 1}]'\n            found[token] = match.group(0)\n            return token\n        return repl\n    text = EMAIL.sub(swap('EMAIL'), text)\n    text = PHONE.sub(swap('PHONE'), text)\n    return text, found",note:"Swaps each match for a numbered token and keeps the real value in a dictionary. Your code keeps that dictionary, not the model."},
   {code:"def restore(text, found):\n    for token, value in found.items():\n        text = text.replace(token, value)\n    return text",note:"Puts the real values back into the model's reply. The model never needed them."},
   {code:"message = 'Ana on Mill Lane asked me to email sam.reader@example.com and call 555-010-0142.'\nsafe, found = redact(message)\nprint(safe)",note:"Prints `Ana on Mill Lane asked me to email [EMAIL_1] and call [PHONE_2].` The phone is number 2 because one count covers both kinds. The name and the street stay, because these patterns do not look for them."},
   {code:"model_reply = 'Sure. I will email [EMAIL_1] and call [PHONE_2] tomorrow.'\nprint(restore(model_reply, found))",note:"Prints `Sure. I will email sam.reader@example.com and call 555-010-0142 tomorrow.` The reply reaches the customer with the real values, and the model saw only tokens in their place."}
  ],
  after:"The model saw [EMAIL_1] and [PHONE_2] and never the real values. The name Ana and the street still went through, which is the gap this example is meant to show. These patterns cover email addresses and phone numbers, and nothing else."
 },
 fit:{
  text:"Any app that sends user text to a model, stores prompts, or builds a search index over customer records needs a plan for private data.",
  use:[
   "Removing email addresses, phone numbers and card numbers before a model call",
   "Keeping only the fields the task needs",
   "Restoring the real values in code after the model replies"
  ],
  avoid:[
   "Putting real API keys into a prompt or a log",
   "Treating redaction as anonymity, when the details that remain can still identify someone",
   "Deleting a leaked key from the log and calling it fixed"
  ],
  next:[
   {title:"Login and permission",why:"Who may see a record is the next question after what a model may see."},
   {title:"Logs and metrics",why:"Logs often hold the very details you were removing from prompts."}
  ]
 },
 check:[
  {q:"Your redactor swaps an email address for [EMAIL_1], and the model's reply contains [EMAIL_1]. What should your code do next?",options:[
   {t:"Put the real address back in place of the token, in code",right:true,why:"The token is a placeholder your code made. Restoring it in code keeps the real value out of the model's view."},
   {t:"Send the token to the customer as it is, since it is safe",why:"The customer would see a placeholder with no meaning, and the reply would be wrong. Restore the value first."},
   {t:"Ask the model to guess the address from the context",why:"The model never saw the real address, so any guess would be made up. The token already points to the stored value."}
  ],see:"example"},
  {q:"A key was pasted into a log last week. Which fix is right?",options:[
   {t:"Delete the line from the log and carry on as normal",why:"The key was exposed while it sat in the log, so deleting the line does not undo that. A leaked key has to be replaced."},
   {t:"Replace the key, then remove the copies from the log",right:true,why:"A new key makes the leaked copy useless. Removing the old copies is the clean-up step, and it comes after the key has changed."},
   {t:"Ask the model whether the leaked key is still safe to use",why:"The model cannot check your keys. Only the owner of the key can replace it."}
  ],see:"watch"}
 ],
 deeper:{
  paras:[
   "Redaction is not anonymity. A postcode, a job title and a date can each be harmless alone and identify someone together. Pattern redaction removes the obvious identifiers and leaves the combination. Ask what a reader could work out from the text you send.",
   "Names need a detector trained to find them. Tools such as Microsoft Presidio, linked below, are one place to start. A detector still misses some names, so test it on your own messages before you rely on it.",
   "Collect less. The private data that is easiest to protect is the data you never stored. Know where text goes, which vendors see it, and how long each store keeps it. If you cannot answer those questions, the data has probably spread further than it should."
  ],
  sources:[
   {title:"OWASP LLM02:2025 sensitive information disclosure",url:"https://genai.owasp.org/llmrisk/llm022025-sensitive-information-disclosure/"},
   {title:"Microsoft Presidio",url:"https://microsoft.github.io/presidio/"}
  ]
 },
 recap:"Remove private details before the model sees them, put them back in code, and keep keys in a secrets store. Redaction lowers the risk, but it does not make the data anonymous."
}
