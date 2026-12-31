window.LESSON={
 id:"guardrails",
 title:"Checks on the way in and out",
 minutes:8,
 lede:"The model is one step in a pipeline. Checks before it and after it catch what the model should not receive or send on.",
 problem:[
  "A customer sends forty pages of text into the shop's chat. Another asks the assistant about a rival shop's prices. A third types a card number into the message box. Each of these should be stopped or changed before the model answers, and the cheapest place to stop them is in code, before any model call.",
  "The reply needs checks too. If the model writes a link, some HTML or a database query, your code must not run it blindly or show it raw. Model output is not trusted just because a model wrote it.",
  "A pipeline is a row of these checks. Each one passes the text on, changes it, or stops it and triggers a plan for what happens next."
 ],
 watch:{
  title:"Watch a request pass through the checks",
  caps:[
   "A request passes checks before the model: size, language, private data and topic. Each check is a small step in code, and any one of them can stop the request.",
   "The model answers. It sees only what got through the checks, and what it produces is text, not an action.",
   "The answer passes checks before anyone sees it or any code uses it. The shape of the reply, the links and the HTML are all checked here.",
   "A failed check needs a plan: retry, send a safe reply, or hand the case to a person."
  ]
 },
 try:{
  title:"Build a pipeline and send items through",
  intro:"Six invented messages and replies go through the pipeline. Switch checks on and off, and the results change at once.",
  notice:[
   "All five checks start switched on: length limit, off-topic, private data in, JSON shape out and links only to our site. Each check reads only messages coming in or only replies going out. The panel shows where each of the six items stopped, or whether it got through.",
   "Turn one check off. Watch which item gets through that the check had stopped. That item shows what the check was for.",
   "Each check adds a made-up time to every item it reads. The panel shows the delay the pipeline adds, so you can see what a slow check costs."
  ]
 },
 example:{
  title:"Escaping and link checks on a reply",
  intro:"An output check. It escapes the HTML first, then lets through only links whose host is ours. It uses only the standard library.",
  rows:[
   {code:"import html\nimport re\nfrom urllib.parse import urlparse",note:"The standard library covers this: html for escaping, re for finding links, and urlparse for reading the host of a link."},
   {code:"ALLOWED_HOST = 'northline.example'",note:"The one host that links may point to."},
   {code:"def clean_reply(text):\n    safe = html.escape(text)\n    def check(match):\n        url = match.group(0)\n        if urlparse(url).hostname == ALLOWED_HOST:\n            return url\n        return '[link removed]'\n    return re.sub(r'https?://[^\\s()\\[\\]&\\\\]+', check, safe, flags=re.I)",note:"Escapes everything first, then keeps only links whose host matches exactly. Reading the host avoids being fooled by a name that merely contains ours. The pattern ends a link at brackets, & and backslashes, so a second link can't hide behind an allowed one, and `re.I` also catches HTTPS in capitals."},
   {code:"reply = 'Repairs are at https://northline.example/repairs. Do not visit https://northline.example.evil.test/win or https://free-bikes.example/offer now. <b>Bold</b> text.'",note:"An invented reply with an allowed link, a lookalike link, an outside link and some HTML."},
   {code:"print(clean_reply(reply))",note:"Prints `Repairs are at https://northline.example/repairs. Do not visit [link removed] or [link removed] now. &lt;b&gt;Bold&lt;/b&gt; text.` The HTML is shown as text, not as bold, and the two wrong links are gone."}
  ],
  after:"Escape first, so the text cannot turn into markup. Then check each link by its host, not by whether it contains the shop's name. The lookalike link fails because its host is a different host. This check sees only http and https links. If your page also turns a bare name such as www.free-bikes.example into a link, check those too."
 },
 fit:{
  text:"Put checks around every model call in an app. Use cheap checks first, and make the checks on risky actions the strictest.",
  use:[
   "Refusing requests that are too long or off topic before any model call",
   "Checking that a reply has the JSON shape your code expects",
   "Escaping model text before it goes into a web page"
  ],
  avoid:[
   "Running model output directly, as code or as a database query",
   "Letting a risky action through because the check is slow",
   "Checking only the end of a streamed reply and ignoring the pieces before it"
  ],
  next:[
   {title:"Getting reliable JSON",why:"The JSON shape check in this pipeline is the same idea that lesson builds."},
   {title:"Streaming answers",why:"Checks on a stream have to work on each piece as it arrives."}
  ]
 },
 check:[
  {q:"A model's reply will be shown in a web page. Which step makes it safe to show?",options:[
   {t:"Escape the text, and check each link before it renders",right:true,why:"Escaping stops the text being read as markup, and checking links keeps them to places you chose."},
   {t:"Ask the model to confirm that its reply is safe to show",why:"The model cannot vouch for its own output. Your code has to check it."},
   {t:"Show it as it is, since your own model wrote the reply",why:"Model output can carry markup or links that you did not write. Treat it like user input and check it before it is shown."}
  ],see:"example"},
  {q:"A check stops a reply that the model wrote. What should happen next?",options:[
   {t:"Show the reply anyway, since the model wrote it",why:"A failed check means the reply is not safe to use as it is. Passing it on skips the check's purpose."},
   {t:"Retry, send a safe reply, or hand the case to a person",right:true,why:"A failed check needs a plan written in advance. Each of the three is a plan, and the right one depends on the task."},
   {t:"Hide the failure, so the user never knows a check ran",why:"A hidden failure cannot be fixed or reviewed. Record it, and decide what the user sees."}
  ],see:"watch"}
 ],
 deeper:{
  paras:[
   "Treat model output like user input. The model can be steered by the text it reads, so its reply can carry whatever that text carried. Never run the output outside a sandbox, and never put it raw into HTML, SQL or a shell. Use the escaping and parameter features of the library you are using, and check values in code.",
   "Fail closed for risky actions. If a check cannot decide, a risky action should wait or be refused. For a reply that only shows text, a safe default reply may be enough. The right choice depends on what the action does.",
   "Each check adds time, so measure it. Put the slow checks where only the requests that need them reach them. A cheap check that catches most bad input is worth more than a costly one that runs on everything."
  ],
  sources:[
   {title:"OWASP LLM05:2025 improper output handling",url:"https://genai.owasp.org/llmrisk/llm052025-improper-output-handling/"}
  ]
 },
 recap:"Check what goes into the model and what comes out of it. Use cheap checks in code, treat model output as untrusted, and decide before launch what happens when a check fails."
}
