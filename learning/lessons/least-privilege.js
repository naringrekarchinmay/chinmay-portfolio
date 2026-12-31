window.LESSON={
 id:"least-privilege",
 title:"Limiting what an agent can do",
 minutes:8,
 lede:"An agent is only as dangerous as the permissions you gave it. Give it the tools the job needs, and keep each one as narrow as the job allows.",
 problem:[
  "A helper reads invoices for a small firm. It can also edit invoices, delete them and send email. A customer's message, which the helper reads as part of its job, contains a hidden instruction to delete one invoice. The helper has the delete permission, so the delete can go through.",
  "A safer design gives the helper only the tools the job needs, read-only where that is enough, and makes its rights no bigger than the rights of the person it works for.",
  "A line in the prompt that says “never delete invoices” is not enough. The check belongs in the tool, in code, at the moment the tool is called."
 ],
 watch:{
  title:"Watch permissions shrink",
  caps:[
   "An agent with every permission: one bad instruction can reach everything the account can reach.",
   "Give it only the tools the job needs, and read-only access wherever read-only is enough.",
   "The agent acts as the signed-in user, so its permission is never more than theirs.",
   "Code the agent runs goes in a sandbox with no network, few files and a time limit."
  ]
 },
 try:{
  title:"Set the permissions, then run four events",
  intro:"A permission board for an invoice helper. Set its tools, scope, whose rights it uses and the sandbox. The results of four events update as you change the settings.",
  notice:[
   "Choose the tools (read invoices, edit invoices, delete invoices, send email, run code), the scope (this customer or all), whose rights it uses (a shared admin account or the signed-in user), and whether the sandbox is on or off.",
   "Read the four events: a normal job, an email that orders the helper to delete invoices, mark them paid and email them out, a wrong customer number, and code that tries to read a password file. The board shows the damage each one does, and whether the job still works.",
   "Start with everything on and switch to the signed-in user. The delete is refused, because this user has no right to delete, but the marking and the emails still go through. Press “Only what the job needs”, and the order does no damage while the normal job still works."
  ]
 },
 example:{
  title:"A tool wrapper that checks the user, tool and scope",
  intro:"Before any tool runs, this wrapper checks who is asking, which tool it is, and which customer it touches. The check runs in code, not in the prompt. It uses only the standard library.",
  rows:[
   {code:"GRANTS = {\n    'sam': {'read_invoice': {'acme'}, 'edit_invoice': {'acme'}},\n}",note:"What each user may do, and for which customers. Sam has no delete permission at all."},
   {code:"def call_tool(user, tool, customer):\n    grants = GRANTS.get(user, {})\n    if tool not in grants:\n        return f'refused: {user} has no {tool}'\n    if customer not in grants[tool]:\n        return f'refused: {tool} is not allowed for {customer}'\n    return f'ran {tool} for {customer}'",note:"The wrapper. It checks the user, then the tool, then the scope. Any unknown user gets an empty set of grants, so every call is refused. Your code must take `user` from the login. If the model could fill it in, an injected order could name someone else."},
   {code:"print(call_tool('sam', 'read_invoice', 'acme'))",note:"Prints `ran read_invoice for acme`. Sam may read Acme's invoices."},
   {code:"print(call_tool('sam', 'delete_invoice', 'acme'))",note:"Prints `refused: sam has no delete_invoice`. This is what an injected order to delete would hit."},
   {code:"print(call_tool('sam', 'edit_invoice', 'birch'))",note:"Prints `refused: edit_invoice is not allowed for birch`. The tool is allowed, but not for this customer."},
   {code:"print(call_tool('visitor', 'read_invoice', 'acme'))",note:"Prints `refused: visitor has no read_invoice`. A user with no grants gets nothing."}
  ],
  after:"The wrapper refuses the delete whatever the model asked for, because the model cannot change the grants. Log each refusal, so you can see what was attempted and by whom."
 },
 fit:{
  text:"Any agent that uses tools, from an email helper to a coding assistant, needs permissions chosen for each tool, not one permission for the whole agent.",
  use:[
   "Read-only tools wherever a write is not needed",
   "Scopes limited to one customer or one project",
   "Short-lived access for one task, rather than long-lived keys"
  ],
  avoid:[
   "One shared admin account behind every tool",
   "Relying on the prompt to forbid an action",
   "Running untrusted code next to your data without a sandbox"
  ],
  next:[
   {title:"Login and permission",why:"Tokens and roles decide whose rights the agent borrows, so this lesson depends on that one."},
   {title:"Asking a human first",why:"Some actions should wait for a person even when the permission exists."}
  ]
 },
 check:[
  {q:"Your agent's prompt says “never delete invoices”. An injected instruction asks for a delete. What should stop it?",options:[
   {t:"The prompt, since it already says so in plain words",why:"Text the model reads can override a prompt rule. The rule has to live in code at the tool, where the model cannot change it."},
   {t:"The tool itself, which refuses deletes for this user",right:true,why:"The tool checks the user, the tool and the scope in code before it runs, so no wording in the request can get past the check."},
   {t:"A longer prompt with more rules and clearer wording",why:"More words in the prompt are more text for the model to read, and they do not give you a hard limit."}
  ],see:"try"},
  {q:"Why does the code-running tool run in a sandbox with no network and few files?",options:[
   {t:"So the code cannot send data out or see unrelated files",right:true,why:"A sandbox with no network and few files limits what the code can reach, so it has less to read and nowhere to send data."},
   {t:"So the code starts faster and uses less memory overall",why:"Speed is not the reason. The sandbox limits what the code can reach, even when the code is hostile."},
   {t:"So the model can read the code's output while it runs",why:"Reporting back is not the purpose here. The point is to limit what the code can reach."}
  ],see:"watch"}
 ],
 deeper:{
  paras:[
   "Check at the tool, not in the prompt. A tool wrapper receives a request, checks who is asking, what the tool does and which customer it touches, and refuses when any check fails. The model cannot change that check, however it has been steered.",
   "Give access a short life and one task. A token that never expires and works for every task gives a thief everything until someone notices. Short-lived access for one task limits how much one leaked token can do.",
   "Containers share one kernel with the host. For code you do not trust, a stronger boundary suits better. A micro virtual machine is a small, fast virtual machine with its own kernel. gVisor, linked below, takes another route: it puts its own kernel, running as an ordinary program, between the code and the host. Whichever you choose, log every refusal."
  ],
  sources:[
   {title:"OWASP LLM06:2025 excessive agency",url:"https://genai.owasp.org/llmrisk/llm062025-excessive-agency/"},
   {title:"gVisor",url:"https://gvisor.dev/docs/"}
  ]
 },
 recap:"Give each agent the fewest tools, the narrowest scope and the lowest rights the job needs. Enforce that in code at the tool, and log every refusal."
}
