window.LESSON={
 id:"http",
 title:"HTTP and API design",
 minutes:7,
 lede:"An API is the set of requests your app understands and the answers it sends back. The browser and your server need one to talk to each other.",
 problem:[
  "Someone uploads a PDF to your app and clicks “Summarise”. The browser has to ask your server to make a summary, check on it later, and delete it if the person changes their mind. Each of those is a different request, and each needs a clear answer back.",
  "HTTP is the language they use. A web page already uses it to load its images and scripts, so the browser and your server share the same rules. The skill is choosing the right request and reading the answer correctly."
 ],
 watch:{
  title:"Watch one request go round",
  caps:[
   "The browser sends a request with a method, a path, some headers and a body. Here the method is POST and the path is /summaries, which means “make a new summary”. The title travels in the body.",
   "Your server reads the request and checks it. If the title is there, it asks the database to save the summary.",
   "The response has a status code and a body. The code 201 means “created”, and the body holds the new id, so the browser knows where to find it.",
   "Later, GET /summaries/17 reads the same summary back. It changes nothing, so the browser can ask as often as it likes."
  ]
 },
 try:{
  title:"Send requests to a pretend API",
  intro:"This API runs in your browser over a pretend list of summaries. Nothing leaves the page. Choose a method, a path and, for POST, a body, then send it.",
  notice:[
   "Choose GET and /summaries, then send. You get 200 and the whole list. Choose GET and /summaries/17 for one summary. Both answers are 200 because both worked.",
   "Choose POST and /summaries with a good body. You get 201 and the new summary joins the list. Try a body with no title (422: understood but invalid) and a broken body (400: it can't be read at all).",
   "Choose DELETE and /summaries/17. You get 204, meaning it worked and there is nothing to send back, and the row leaves the list. Send the same DELETE again and you get 404. The list is the same as it was after the first delete. DELETE on /summaries alone gives 405, because that path doesn't allow it."
  ]
 },
 example:{
  title:"A tiny router in code",
  intro:"This is the core of a pretend API. It takes a method, a path and the raw body, and returns a status code and some data. It runs without a network or a database.",
  rows:[
   {code:"summaries = {17: {'id': 17, 'title': 'Q3 report'}}",note:"A pretend list of summaries kept in memory. A real app would use a database."},
   {code:"import json\n\ndef handle(method, path, raw=''):\n    parts = path.strip('/').split('/')\n    if parts == ['summaries']:\n        if method == 'GET':\n            return 200, list(summaries.values())\n        if method == 'POST':\n            try:\n                data = json.loads(raw)\n            except json.JSONDecodeError:\n                return 400, {'error': 'broken JSON'}\n            if not isinstance(data, dict) or 'title' not in data:\n                return 422, {'error': 'title is required'}\n            new_id = max(summaries, default=0) + 1\n            summaries[new_id] = {'id': new_id, 'title': data['title']}\n            return 201, summaries[new_id]\n        return 405, {'error': 'method not allowed'}\n    if len(parts) == 2 and parts[0] == 'summaries' and parts[1].isdigit():\n        item = summaries.get(int(parts[1]))\n        if item is None:\n            return 404, {'error': 'not found'}\n        if method == 'GET':\n            return 200, item\n        if method == 'DELETE':\n            del summaries[item['id']]\n            return 204, None\n        return 405, {'error': 'method not allowed'}\n    return 404, {'error': 'not found'}",note:"The router. Each path and method pair gets its own answer, and an unknown path gets 404."},
   {code:"print(handle('GET', '/summaries/17'))\nprint(handle('POST', '/summaries', json.dumps({'title': 'Board notes'})))",note:"Prints `(200, {'id': 17, 'title': 'Q3 report'})` and then `(201, {'id': 18, 'title': 'Board notes'})`. The new summary gets the next free id."},
   {code:"print(handle('POST', '/summaries', '{title'))\nprint(handle('POST', '/summaries', json.dumps({'note': 'no title'})))",note:"Prints `(400, {'error': 'broken JSON'})` and then `(422, {'error': 'title is required'})`. The first body can't be read, and the second reads fine but is missing a field."},
   {code:"print(handle('DELETE', '/summaries/99'))\nprint(handle('DELETE', '/summaries'))",note:"Prints `(404, {'error': 'not found'})` and then `(405, {'error': 'method not allowed'})`. The first path names a summary that isn't there. The second path exists, but DELETE isn't allowed on it."}
  ],
  after:"The status code answers the first question: did it work, and if not, whose fault is it? The body gives the details. Your app can read the number before it looks at anything else."
 },
 fit:{
  text:"Most web services your app offers or calls follow these rules. A model provider's API is one example: your app sends a POST with a JSON body and reads back a status code and a JSON body.",
  use:[
   "Letting a browser or phone ask your app to make, check or delete a summary",
   "Sending work to another service that expects a standard request",
   "Naming each thing once, with one path per kind of item"
  ],
  avoid:[
   "Using GET to save or delete things, which breaks the promise that GET only reads",
   "Returning 200 with an error message inside the body, because clients and monitoring tools read the status first",
   "Changing the shape of a response without a new version, because older apps will break"
  ],
  next:[
   {title:"Login and permission",why:"Once requests arrive, the server has to decide who sent them and what they may do."},
   {title:"Storing data safely",why:"A POST that saves two things at once has to save both or neither."}
  ]
 },
 check:[
  {q:"The browser sends GET /summaries/17 twice. What changes on the server?",options:[
   {t:"A new copy of the summary is stored each time",why:"A new copy would need a write, and GET is only meant to read. A POST would be the request that creates things."},
   {t:"The summary is marked as read",why:"Marking things as read is a change, so it shouldn't happen behind a GET. The rules say GET must not change anything."},
   {t:"Nothing. GET only reads, so asking twice is safe",right:true,why:"Because GET changes nothing, the browser can repeat it after a lost reply or a page reload without any side effects."}
  ],see:"watch"},
  {q:"The browser sends DELETE /summaries/99, and there is no summary 99. Which status is the best answer?",options:[
   {t:"404, because the summary isn't there",right:true,why:"404 says the path points at nothing. The request is well formed, but sending it again unchanged would get the same answer."},
   {t:"400, because the request is broken",why:"400 means the request can't be read or is malformed. This request is well formed, it just names something that isn't there."},
   {t:"405, because DELETE isn't allowed here",why:"405 means the path doesn't accept that method at all. This path does accept DELETE, so the answer is about the item, not the method."}
  ],see:"try"}
 ],
 deeper:{
  paras:[
   "The status code is the first thing to read. Its first digit gives the family. 2xx means the request worked. 4xx means the problem is on the request's side, so sending it again unchanged usually won't help. One exception is 429 (too many requests), where waiting is enough. 5xx means the server failed, which can be worth retrying. Pick the most specific code you can. 400 is for a body that can't be read at all, and 422 is for a body that reads fine but breaks a rule, such as a missing title.",
   "The method carries meaning too. GET and HEAD must not change anything on the server. PUT (replace an item) and DELETE are idempotent, which means sending them twice leaves the server in the same final state, even when the second reply says 404. That is why retrying a DELETE after a lost reply is safe. A POST that creates a summary is not idempotent by default, so a blind retry could create a second one. The rules are set out in **RFC 9110**.",
   "Three habits keep an API easy to use over time. Long lists need paging, so one request never returns a million rows. Error bodies should share one shape, so your app can handle every failure in one place. And when a change would break old clients, put it under a new version, such as /v2/summaries, and keep the old one running until the apps that use it have moved."
  ],
  sources:[
   {title:"RFC 9110: HTTP semantics",url:"https://www.rfc-editor.org/rfc/rfc9110.html"},
   {title:"HTTP response status codes",url:"https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Status"}
  ]
 },
 recap:"A request says what to do, and the status code tells you how it went before you read the body. Match the method to the action, and keep reads free of changes."
}
