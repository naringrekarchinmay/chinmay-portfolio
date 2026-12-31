window.LESSON={
 id:"webhooks",
 title:"Webhooks",
 minutes:7,
 lede:"A webhook lets another service tell your app when something happens, so your app does not have to keep asking.",
 problem:[
  "A customer buys 50 summary credits. The payment service takes the money a few seconds later, and your app needs to know when, so it can add the credits. One way is to ask every few seconds, “Is it paid yet?” That works, but it wastes calls, and the customer waits for the next question.",
  "A webhook turns that around. When something happens, the other service calls a URL in your app and sends the news. Your app hears soon after and does not have to ask. The catch is that anyone can call a public URL, so your app must check each request before it trusts one.",
  "This lesson covers those checks, why the same event can arrive twice, and how to keep the work safe when it does."
 ],
 watch:{
  title:"Watch a payment reach your app",
  caps:[
   "Asking “is it done?” every few seconds wastes calls, and the answer still arrives late.",
   "With a webhook, the payment service calls your URL soon after the payment clears. Your app does nothing until the news arrives.",
   "Anyone who knows the URL can send a request to it. The payment service signs each event with a secret that only it and your app know. Your app checks the signature before it believes the event.",
   "Your app puts the real work on a queue and answers 200 quickly. If the same event comes again, your app recognises the event id and skips it."
  ]
 },
 try:{
  title:"Send events to your inbox",
  intro:"The inbox starts empty. Each event is checked by the rules you turn on, and the result shows what your app did with it.",
  notice:[
   "Keep every check on and press “Send a genuine event”. The app adds 50 credits. Press “Send the same event again” and it is recognised by its id and ignored, so the credits are not added twice.",
   "Press “Send a forged event”, which has a wrong signature, and “Send an old event”, which was signed 10 minutes ago. Both are refused. Untick “Check signature” or “Check age (5 minutes)” and send them again to see what gets through.",
   "Clear the inbox and untick “Remember event ids”. Send a genuine event, then the same event again. The credits are added twice."
  ]
 },
 example:{
  title:"Check a signature, the age and repeats",
  intro:"The payment service's signature is simulated with a demo secret, so the example runs without any network.",
  rows:[
   {code:"import hashlib, hmac, json",note:"The standard library's tools for signing, comparing and reading JSON. No outside packages are needed."},
   {code:"SECRET = b'demo secret, for this example only'\nNOW = 1_700_000_000\nMAX_AGE = 300\nseen = set()",note:"A demo secret, labelled as one. A real secret is kept out of the code. NOW is a fixed time so the output does not change. Events older than MAX_AGE seconds are refused."},
   {code:"def sign(body, timestamp):\n    message = f'{timestamp}.{body}'.encode()\n    return hmac.new(SECRET, message, hashlib.sha256).hexdigest()",note:"The sender's side: a signature over the timestamp and the exact body, made with the secret."},
   {code:"def handle(body, timestamp, signature):\n    if not hmac.compare_digest(sign(body, timestamp), signature):\n        return 'bad signature'\n    if abs(NOW - timestamp) > MAX_AGE:\n        return 'too old'\n    event_id = json.loads(body)['id']\n    if event_id in seen:\n        return 'duplicate'\n    seen.add(event_id)\n    return 'accepted'",note:"Checks run in order: the signature first, then the age, then whether the id was seen. The id is read from the signed body, so nobody can swap in a new one. compare_digest takes the same time whether the signature is close or not."},
   {code:"body = '{\"id\": \"evt_1\", \"type\": \"payment.succeeded\"}'\ngood = sign(body, NOW)\nprint(handle(body, NOW, good))",note:"Prints `accepted`. The signature matches, the event is new and it is not old."},
   {code:"print(handle(body, NOW, good))",note:"Prints `duplicate`. The same event arrives again, so the app skips the work."},
   {code:"print(handle(body, NOW, 'f' * 64))",note:"Prints `bad signature`. The signature does not match, so the event is refused before the body is even parsed."}
  ],
  after:"Your real handler would store the event and answer 200. The credits would be added later, from a queue, using the stored event."
 },
 fit:{
  text:"Webhooks suit any outside service that can tell you when something finishes, such as a payment, a completed batch job or a finished upload. They replace polling in the places where the timing is unknown.",
  use:[
   "Payments and refunds that clear after the customer has left the page",
   "Services that sign their events and document how to check the signature",
   "Long jobs, where you would otherwise ask for the status again and again"
  ],
  avoid:[
   "Trusting a request just because it reached your URL",
   "Doing the slow work inside the webhook request, so the sender times out and sends it again",
   "Assuming events arrive in the order they happened"
  ],
  next:[
   {title:"Slow work in the background",why:"The real work after a webhook belongs on a queue, so the reply to the sender stays fast."},
   {title:"When things fail",why:"A sender retries events it does not get a 2xx reply for, so repeats are expected."}
  ]
 },
 check:[
  {q:"A webhook arrives with a body that looks right, but its signature does not match. What should your app do?",options:[
   {t:"Process it, because the body looks right",why:"Anyone who can reach the URL can copy or change a body. A matching signature is what shows that the sender knows the secret."},
   {t:"Answer 200 so the sender stops retrying",why:"A 200 says you accepted the event. Saying so for a request you refused would mislead the sender and hide the problem."},
   {t:"Refuse it and change nothing",right:true,why:"A wrong signature means the request did not come from a sender with the secret, or it was changed on the way. Refusing it keeps the credits safe."}
  ],see:"watch"},
  {q:"The same genuine event arrives twice because the first reply was lost. What stops the customer getting double credits?",options:[
   {t:"Nothing is needed, because senders send each event once",why:"Senders retry when they do not get a 2xx reply, so repeats are normal. Plan for them."},
   {t:"A check that the event's time is recent",why:"The age check stops old replays. A repeat sent a moment later still passes it, so something else is needed."},
   {t:"Remembering each event id and skipping one already seen",right:true,why:"Each event has an id. Storing the ids you have processed lets your app spot a repeat and skip the work, even when the event arrives again."}
  ],see:"try"}
 ],
 deeper:{
  paras:[
   "Verify the raw body before parsing it. Parsing and writing JSON again can change the bytes, and the signature covers the exact bytes the sender used. Many senders sign the timestamp together with the body, so a replayed request with an old timestamp fails the age check even when its signature is correct.",
   "The order of events is not guaranteed. A payment update can arrive before the event that created the payment. Store each event as it comes, and work out the current state of the object from what you have, rather than assuming an earlier event came first.",
   "Answer with a 2xx status as soon as the event is stored, and do the real work from a queue. A slow answer or an error makes the sender retry, so repeats are normal. Keep a slow poll as a backstop for events that never arrive, because no delivery is certain."
  ],
  sources:[
   {title:"Stripe: webhooks",url:"https://docs.stripe.com/webhooks"},
   {title:"Standard Webhooks",url:"https://www.standardwebhooks.com/"}
  ]
 },
 recap:"A webhook tells your app when something happens, so it does not have to keep asking. Check the signature and the age, remember the event ids, and expect repeats."
}
