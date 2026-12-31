window.LESSON={
 id:"approval",
 title:"Asking a human first",
 minutes:7,
 lede:"Some actions can be taken back with one click. Others can't. Your code decides which kind an action is, and a person gets a say before the second kind runs.",
 problem:[
  "(Invented example.) An assistant for a small shop can send email, pay suppliers and change the price list. One afternoon it drafts a reply to a customer and then sends it. The reply is fine. The next one promises a refund the shop never agreed to, and once that email has gone, nobody can take it back.",
  "The model is not the safety check. It can explain why it wants to act, sound sure, and still be wrong about the amount or the person. So the decision to stop and ask lives in your code, as a rule that runs before every action.",
  "Some actions should wait for a yes. Others can run on their own and be watched. The rest of this lesson is about telling them apart."
 ],
 watch:{
  title:"Watch an action wait for a yes",
  caps:[
   "Some actions are easy to undo, such as reading a calendar. Others are hard or impossible to undo, such as sending an email or paying. The agent has both kinds on its list of tools.",
   "The agent proposes an action. Before it runs, a rule in your code looks at the action and decides whether a person must see it first.",
   "The person sees exactly what will happen: who gets paid, how much, what the email says. They can approve, change it, or refuse. The screen shows the real values, not the model's summary of them.",
   "The answer goes back to the agent. If the person approved, the agent carries on. If they refused, the agent is told and can look for another way, or stop."
  ]
 },
 try:{
  title:"Set the rules and count the questions",
  intro:"Each action below is shown as runs, asks or blocked. The counts per day are made up and stay fixed. The rules decide which of them a person is asked about.",
  notice:[
   "Move “ask above an amount”, then tick or untick “ask for anything sent outside”, “ask for deletions” and “never allow passwords”. Each action changes between runs, asks and blocked as the rules change.",
   "Read the count of questions a person would get in a day. It adds up each time a rule asks more often, so a stricter setting means more questions.",
   "Set the rules very strict, then very loose. Too many questions, and people start clicking yes without reading. Too few, and something serious slips through. The warning appears at both ends. Then play the person below: approve, change or refuse, and read what goes back to the agent."
  ]
 },
 example:{
  title:"A policy in code",
  intro:"The rules are ordinary code. They run the same way every time, and the model can't argue with them.",
  rows:[
   {code:`LIMIT = 100  # ask a person before paying more than this`,note:"A made-up limit. Your own limit goes here."},
   {code:`def decide(action):
    if action["kind"] == "password":
        return "blocked"
    if action["kind"] == "delete":
        return "asks"
    if action["kind"] == "pay" and action["amount"] > LIMIT:
        return "asks"
    if action["kind"] == "send" and action["outside"]:
        return "asks"
    return "runs"`,note:"The rules run in order, and the first one that fits decides. Nothing here reads what the model wrote about the action."},
   {code:`actions = [
    {"name": "read calendar", "kind": "read"},
    {"name": "send email to a customer", "kind": "send", "outside": True},
    {"name": "pay 2000", "kind": "pay", "amount": 2000},
    {"name": "change a password", "kind": "password"},
]`,note:"Four actions that between them get all three answers."},
   {code:`for action in actions:
    print(action["name"], "->", decide(action))`,note:"Prints `read calendar -> runs`, `send email to a customer -> asks`, `pay 2000 -> asks` and `change a password -> blocked`, one per line."}
  ],
  after:"The model can ask for any action it likes. The rules decide what happens, and they are short enough for a person to read in full. One thing to change in real use: here, a kind of action the rules don't mention simply runs. A safer rule asks about anything it doesn't recognise."
 },
 fit:{
  text:"Put a person in the loop for actions that spend money, go outside the company, delete things or change who can get in. Write the rule in code, next to the tool it guards.",
  use:[
   "Spending money above a limit you choose",
   "Messages that leave the company",
   "Deleting files, or changing who can sign in"
  ],
  avoid:[
   "Asking about everything. People then click yes without reading.",
   "Relying on the prompt to make the agent ask. The model can skip a line in its prompt.",
   "Showing the person the model's summary of an action, instead of the real values."
  ],
  next:[
   {title:"Limiting what an agent can do",why:"A rule that asks a person is one limit. Permissions on each tool are the other."},
   {title:"Surviving a crash",why:"A person may take hours to answer, so the agent has to save its state while it waits."}
  ]
 },
 check:[
  {q:"The agent has a rule that asks a person before any payment over 100. Where should that rule live?",options:[
   {t:"In your code, before the payment runs",right:true,why:"The model can forget or skip a line in its prompt. Code runs the same way every time, before the money moves."},
   {t:"In the prompt, as a polite request",why:"A request in the prompt can be ignored, so the rule would only be a hope."},
   {t:"In the reply the model writes after paying",why:"By then the money has moved, so a check written there comes too late to stop anything."}
  ],see:"watch"},
  {q:"A person refuses a refund the agent proposed. What should the agent get back?",options:[
   {t:"Nothing, so it can propose the refund again later",why:"An agent that never hears the no may keep proposing the same payment."},
   {t:"A copy of its original request",why:"Repeating the request gives the agent nothing new to act on."},
   {t:"The refusal, so it can stop or look for another way",right:true,why:"A refusal is information. The agent should act on it, and the next step it takes should change because of it."}
  ],see:"try"}
 ],
 deeper:{
  paras:[
   "Two patterns are worth knowing. In the loop means nothing happens until a person says yes. On the loop means the agent acts while a person watches and can stop it. The first suits payments and messages to customers, where a mistake is costly. The second suits work that is cheap to undo but needs watching.",
   "Save the state while you wait. A person may answer an hour later, or the next morning, and the agent should not keep the whole process open for that long. Store the proposed action, who has to answer, and what the agent was doing, then carry on when the answer arrives. Treat no answer before a deadline as a no. Show the person the real values, because the model's summary can leave out the detail that matters.",
   "Keep the check out of the model. A prompt says what the model should do. Code decides what is allowed to happen. Text that the agent reads from outside can try to persuade it to act, and a rule in code does not change because of that text. The prompt injection lesson covers this in more detail."
  ],
  sources:[
   {title:"OWASP LLM06:2025 excessive agency",url:"https://genai.owasp.org/llmrisk/llm062025-excessive-agency/"}
  ]
 },
 recap:"A person should approve actions that can't be undone, and the rule that asks must live in code. Show the real values, and make sure a refusal reaches the agent."
}
