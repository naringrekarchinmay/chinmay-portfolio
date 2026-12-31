window.LESSON={
 id:"auth",
 title:"Login and permission",
 minutes:8,
 lede:"Logging in tells your app who someone is. Permission decides what they may do. An AI app needs both, on every request.",
 problem:[
  "Your PDF app keeps each person's summaries apart. A request arrives asking for summary 42. Before the server does anything, it has to answer two questions: who is asking, and are they allowed to see summary 42?",
  "The two questions are easy to mix up. Logging in proves who someone is. It doesn't decide what they can open. A user who is signed in as Ana can still be refused Ben's document, and the server has to check that every time."
 ],
 watch:{
  title:"Watch a login and a request",
  caps:[
   "Authentication asks who you are. The app sends the person to a login service, which checks their password. OAuth is the usual standard for this exchange, with a layer called OpenID Connect for logging in.",
   "The login service returns a one-time code, and the app swaps it for a token. The app never sees the password.",
   "The token travels with each request. The API checks its signature and its expiry before it trusts anything written in it.",
   "Authorisation asks what you may do. A valid token for Ana still can't open Ben's document, so the server checks permission on every request."
  ]
 },
 try:{
  title:"Edit a token and send it",
  intro:"A token has three parts: a header, a payload with the user, role and expiry time (exp), and a signature. Real systems sign tokens with HMAC (a hash mixed with a secret) or with a public and private key pair. This page uses a small toy signature so it runs in any browser. It is not secure, and it is here only to show the checks.",
  notice:[
   "Keep the token as it is and press “Read Ana’s file”. You get 200. Press “Read Ben’s file” with the same token and you get 403. The token is valid, but the file belongs to someone else.",
   "Change the role in the token from reader to admin, then press “Delete a user”. The signature no longer matches, so you get 401. Press “Sign again with the server’s secret” and the edited token is accepted, which shows why the secret must never leave the server.",
   "Move the clock past the token's exp time and send any request. You get 401, because the token has expired. Move the clock back and the same token works again."
  ]
 },
 example:{
  title:"Make and check a signed token",
  intro:"This makes a token with real HMAC-SHA256 from the standard library, then checks it. The secret below is a demo value, labelled as such. Real apps keep the secret out of the code. The time is fixed so the output never changes.",
  rows:[
   {code:"import base64, hashlib, hmac, json\n\nSECRET = b'demo-secret-not-for-real-use'  # demo only\nNOW = 1_800_000_000",note:"The demo secret, and a fixed time in seconds so the output always matches the notes."},
   {code:"def b64(data):\n    return base64.urlsafe_b64encode(data).rstrip(b'=').decode()\n\ndef make_token(payload):\n    header = b64(json.dumps({'alg': 'HS256', 'typ': 'JWT'}, sort_keys=True).encode())\n    body = b64(json.dumps(payload, sort_keys=True).encode())\n    sig = hmac.new(SECRET, f'{header}.{body}'.encode(), hashlib.sha256).digest()\n    return f'{header}.{body}.{b64(sig)}'",note:"Writes header, payload and signature, joined by dots. The payload is only encoded, so anyone can read it. The signature is what stops changes."},
   {code:"def check_token(token, now=NOW):\n    header, body, sig = token.split('.')\n    expected = b64(hmac.new(SECRET, f'{header}.{body}'.encode(), hashlib.sha256).digest())\n    if not hmac.compare_digest(sig, expected):\n        return 'bad signature'\n    payload = json.loads(base64.urlsafe_b64decode(body + '=' * (-len(body) % 4)))\n    if payload['exp'] <= now:\n        return 'expired'\n    return 'ok'",note:"Recomputes the signature and compares it in constant time, so timing doesn't leak how close a guess was. Then it checks the expiry."},
   {code:"good = make_token({'user': 'ana', 'role': 'reader', 'exp': NOW + 900})\nprint(check_token(good))",note:"Prints `ok` for a fresh token that nobody has changed."},
   {code:"header, _, signature = good.split('.')\nforged = b64(json.dumps({'user': 'ana', 'role': 'admin', 'exp': NOW + 900}, sort_keys=True).encode())\nprint(check_token(f'{header}.{forged}.{signature}'))",note:"Prints `bad signature` for the same token with the role changed to admin, because the signature covers the payload."},
   {code:"old = make_token({'user': 'ana', 'role': 'reader', 'exp': NOW - 1})\nprint(check_token(old))",note:"Prints `expired` for a token whose exp time is already in the past."}
  ],
  after:"The signature check comes before the expiry check, and neither says anything about permission. Permission is a separate check that your code makes after the token has passed both."
 },
 fit:{
  text:"Most AI apps have more than one user, and some users must not see each other's documents or spend each other's credits. Login and permission decide who can ask for what.",
  use:[
   "Per-user summaries, usage limits and team workspaces",
   "Admin tools that change other people's data",
   "Keeping keys for model providers on the server, not in the browser"
  ],
  avoid:[
   "Putting a password or a secret into a token, because anyone can read the payload",
   "Checking permission only in the browser, which the person controls",
   "Writing your own signing code for real use when a tested library exists"
  ],
  next:[
   {title:"Storing data safely",why:"Permission rules are only as good as the data behind them, and a half-finished write can leave them out of step."},
   {title:"Rate limits, yours and theirs",why:"Once you know who is asking, you can limit how much each person can use."}
  ]
 },
 check:[
  {q:"Ana's token is valid and she asks to read Ben's document. What should the server answer, and why?",options:[
   {t:"401, because she has no valid login and must sign in first",why:"401 is for a token that is missing, changed or expired. Ana's token passes those checks, so the server knows who she is."},
   {t:"403, because the token is valid but she may not read this",right:true,why:"The token proves who Ana is. The server then checks her permissions and refuses, which is what 403 means."},
   {t:"200, because the token is valid and the request is allowed",why:"A valid token shows who is asking, not what they may open. Permission is a separate check on every request."}
  ],see:"try"},
  {q:"Someone edits the role in a token and sends it without a new signature. What should the server do?",options:[
   {t:"Accept the new role, because the token is still readable",why:"Readable does not mean trustworthy. Anyone can read a token, so the signature is what stops edits."},
   {t:"Reject it with 403, because the signature is fine",why:"The signature isn't fine, since the payload changed. 403 is for a token that passes its checks but lacks permission."},
   {t:"Reject it with 401, because the signature no longer matches",right:true,why:"A changed payload fails the signature check. The token can't be trusted, so the server treats it as not logged in."}
  ],see:"watch"}
 ],
 deeper:{
  paras:[
   "A JSON Web Token (JWT) is three parts joined by dots: a header, a payload and a signature. The header and payload are encoded, not hidden, so anyone holding the token can read them. The signature only proves that the login service made the token and that nobody changed it. Never put a secret in the payload. Keep lifetimes short, and use a longer-lived refresh token to get a new short-lived one when it expires.",
   "HMAC uses one shared secret, so every service that checks tokens can also make them. Public-key signing avoids sharing that secret: the login service signs with a private key, and other services check with the public key. Either way, the server should accept only the algorithm it expects. Accepting whatever algorithm a token names is a known trap, so set the allowed algorithm yourself in the library.",
   "Tested libraries handle the details above, so use one in real work instead of writing your own. This lesson writes the code by hand only so you can see the steps. Check permission on every request on the server, never only in the browser, because the browser is under the person's control."
  ],
  sources:[
   {title:"RFC 7519: JSON Web Token",url:"https://www.rfc-editor.org/rfc/rfc7519.html"},
   {title:"RFC 9700: best current practice for OAuth 2.0 security",url:"https://www.rfc-editor.org/rfc/rfc9700.html"}
  ]
 },
 recap:"The token proves who is asking, and the server still decides what they may do. Check the signature and the expiry, then check permission, on every request."
}
