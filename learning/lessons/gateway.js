window.LESSON={
 id:"gateway",
 title:"One front door for every model",
 minutes:8,
 lede:"Your apps should not each know how to reach every model. A gateway gives them one address to call and does the routing, fallbacks and logging in one place.",
 problem:[
  "Suppose a team runs three apps: a support chat, an internal search tool and a report writer. Each one calls the model directly, with its own API key, its own retry code and its own log file. Changing a key means changing three places, and nobody can say what the three apps cost together.",
  "Then the main provider has an outage. The chat keeps retrying and customers see errors. The search tool has no fallback at all. Nothing in the system decides what should happen, because each app decides for itself.",
  "A **gateway** is the fix. It is one service that every app calls instead of the model. It holds the keys, picks a model for each request, tries another provider when one fails, and writes one log for everything."
 ],
 watch:{
  title:"Watch three apps share one front door",
  caps:[
   "Three apps each call a model directly. Each one holds its own keys, retries failed calls its own way and writes its own logs, so every change has to be made three times.",
   "A gateway is one service that all three apps call instead. It holds the keys and writes every request to one log in one format, so the apps can stay simple.",
   "The gateway routes each request. Easy ones go to a small model and hard ones go to a large model, so the expensive model only does the work that needs it.",
   "Provider A fails, so the gateway tries provider B. The app gets an answer instead of an error. B may answer differently, so it has to pass the same evals as A before it takes over."
  ]
 },
 try:{
  title:"Operate the gateway",
  intro:"Set the rules, then send 12 invented requests. Every number here is made up. The panel shows where each request goes, not what the models say.",
  notice:[
   "The rules are “route by length”, “route by task type” and “always the big model”. Change them, then send the 12 requests again. Each one lands on a model, and the panel shows its cost, its wait and whether it failed.",
   "Switch on “provider A is down” and send the requests again. The ones that would have gone to A now go to B, using the fallback order. With the opening rule and a 6 second limit, 2 of the 12 still fail, because B needs longer than that for the longest ones. Raise the time limit to 10 seconds and none fail, but the average wait grows, since every request waits for A to time out first. Put B first and that wait goes away.",
   "Provider B may answer differently from A. Before it takes over real traffic, it has to pass the same evals as the main model. The panel shows routing and failures only, not the quality of the answers."
  ]
 },
 example:{
  title:"A gateway in 30 lines",
  intro:"The two providers below are invented, and neither calls a real service. The point is the order of the steps: route, try each provider, fall back when one fails.",
  rows:[
   {code:"def fake_provider(name, down):\n    def call(tier, prompt):\n        if down:\n            raise TimeoutError(name + ' timed out')\n        return f'{name} answered from {tier} model'\n    return call",note:"Makes an invented provider. When it is switched off, it raises a timeout error."},
   {code:"provider_a = fake_provider('A', down=True)\nprovider_b = fake_provider('B', down=False)\nFALLBACK_ORDER = [provider_a, provider_b]",note:"Provider A is switched off, as in the “provider A is down” switch. B is the fallback."},
   {code:"def route(prompt):\n    return 'small' if len(prompt) < 40 else 'big'",note:"A routing rule: short prompts go to the small model, longer ones to the big one."},
   {code:"def gateway(prompt):\n    tier = route(prompt)\n    for provider in FALLBACK_ORDER:\n        try:\n            return provider(tier, prompt)\n        except TimeoutError:\n            continue\n    return 'all providers failed'",note:"The one front door. It routes the request, then tries each provider in order until one answers."},
   {code:"for prompt in ['Reset my password?', 'Summarise this contract and list every risk before I sign it, please.']:\n    print(gateway(prompt))",note:"Prints `B answered from small model` for the short question and `B answered from big model` for the long one. A is down, so B answers both."},
   {code:"FALLBACK_ORDER = [provider_a]\nprint(gateway('Reset my password?'))",note:"Prints `all providers failed` when every provider in the list is down."}
  ],
  after:"Nothing in the apps changed. Only the list of providers and the routing rule did, and both live in the gateway."
 },
 fit:{
  text:"Use one gateway when several apps call models and you want one place for keys, limits, logs and fallbacks. A single small app that calls one model can do without it.",
  use:[
   "Limits and budgets per team, enforced in one place",
   "One log format for every request, so costs and failures can be compared",
   "Fallbacks and time limits, so one slow provider cannot hold up every app"
  ],
  avoid:[
   "Sending every request to the largest model. Routing lets easy work use a cheaper one.",
   "Treating the gateway as free. It is one more service, and it can fail too, so run more than one copy.",
   "Switching to a fallback model without running the same evals on it first"
  ],
  next:[
   {title:"Rate limits, yours and theirs",why:"The gateway is where your limits on each team and the provider's limits on you meet."},
   {title:"Load balancing",why:"Spreading requests across copies of the gateway is the same idea one level down."}
  ]
 },
 check:[
  {q:"A gateway sends short questions to a small model and long ones to a large model. What is the main reason?",options:[
   {t:"Short questions always get more accurate answers from a small model",why:"Short does not mean accurate. A small model can be worse, which is why each routing rule needs evals."},
   {t:"Easy work can go to a cheaper model",right:true,why:"Routing sends the large model only the work that a small model is unlikely to handle well."},
   {t:"The apps no longer need any API keys",why:"The keys stay in the gateway, but routing is about cost and fit, not keys."}
  ],see:"watch"},
  {q:"Provider A goes down and the gateway sends the request to provider B. What should you check before B stays in use?",options:[
   {t:"Only its speed, since a fast fallback is enough",why:"Speed matters, but a fast fallback that gives worse answers still fails the customer."},
   {t:"Nothing, because a working provider gives the same answer",why:"Providers can answer differently, even for the same question. Assume nothing about B until it has been tested."},
   {t:"That it passes the same evals as A",right:true,why:"A fallback is only safe if its answers meet the same standard as the provider it replaces."}
  ],see:"try"}
 ],
 deeper:{
  paras:[
   "A router can be a fixed rule, such as prompt length or task type, or a learned model that guesses how hard a request is. The RouteLLM paper studies learned routers. Either way, the router has to be measured against answer quality, because a cheap answer that is wrong can cost more than it saves.",
   "Gateways also handle the failures of providers. A **circuit breaker** stops sending requests to a provider that keeps failing, for a set period, so that every request does not wait for a timeout first. After the pause it tries the provider again. Providers also differ in details such as how they handle tool calls and JSON output. Keep those differences inside the gateway, so each app sees one format.",
   "The gateway is also the natural place for limits per team, budgets and one log format for every request. The cost is that it is one more service. If it fails, every app behind it fails too, so run more than one copy."
  ],
  sources:[
   {title:"LiteLLM documentation",url:"https://docs.litellm.ai/docs/"},
   {title:"RouteLLM",url:"https://arxiv.org/abs/2406.18665"}
  ]
 },
 recap:"Put one gateway between your apps and the models. It routes, falls back and logs in one place, so the apps stay simple, and it needs its own care because it can fail too."
}
