window.LESSON={
 id:"agent-evals",
 title:"Grading an agent",
 minutes:8,
 lede:"An agent can reach a fine-sounding answer by the wrong route. To tell whether it works, check what it did as well as what it said.",
 problem:[
  "You ask an assistant to book 30 minutes with Priya on Friday. It replies that it cannot book, because it has no access to Priya's calendar. That sounds reasonable. The trouble is the date: the agent asked the calendar for Saturday 16 January, and it blamed missing access instead of checking the day.",
  "A transcript shows only the words. To judge the agent, you also need the calls it made, what came back from each one, and what changed in the calendar at the end.",
  "This lesson grades six real runs of the calendar agent from this chapter. Each run gets a path, which is the list of calls it made, and three marks. Our own verdict on each run is the final check."
 ],
 watch:{
  title:"Grade the path, then the result",
  caps:[
   "The final answer can look fine while the path was wrong, or the other way round. In one run the agent said “I cannot book a meeting with Priya because I don't have access to her calendar.” The words sound reasonable, but the first call was already wrong.",
   "Look at the path, not only the last message. The agent asked for 16 January. Friday is the 15th, so the first call used the wrong day, and the answer that followed was built on it.",
   "Grade each tool call on two things: was it the right tool, and were its values right? The expected calls are written down in advance, so the grader does not have to guess what a good call looks like.",
   "Grade the result in the world. Did the right event appear in the calendar, at the right time, with the right person? A run that asks well and books nothing still fails."
  ]
 },
 try:{
  title:"Predict, then grade",
  intro:"Six real runs of the calendar agent. Each one shows its path and three marks: right tool, right values and right outcome.",
  notice:[
   "Pick a run, read its path and last message, and guess whether it passes. The three marks appear once you have guessed.",
   "Choose “answer only” grading, then “whole path” grading. Under “answer only” the grader reads just the final message. Under “whole path” it reads every call too, so a run with a good answer and a bad path can fail.",
   "Press “Show all marks” and read the summary table under the runs. Three of the six runs are good by our verdict. Three fail: the 13:30 question used the right tool with the right values and still gave a wrong answer, the Friday booking with Priya used the wrong date, and the Thursday booking with Tom found the latest free slot and did not book it."
  ]
 },
 example:{
  title:"Expected and actual calls",
  intro:"The expected calls are written down before the runs are graded. The actual calls are copied from the recorded runs.",
  rows:[
   {code:`expected = [
    ("Priya on Friday", "list_events", {"person": "Priya", "date": "2027-01-15"}),
    ("Am I free on Thursday", "list_events", {"person": "me", "date": "2027-01-14"}),
    ("Priya on Thursday", "list_events", {"person": "Priya", "date": "2027-01-14"}),
]`,note:"What each task should have called. The dates are our own check: 15 January is the Friday."},
   {code:`actual = [
    ("list_events", {"person": "Priya", "date": "2027-01-16"}),
    ("list_events", {"person": "me", "date": "2027-01-14"}),
    ("list_events", {"person": "Priya", "date": "2027-01-14"}),
]`,note:"The first call the agent made in each of three runs, copied from the recordings. The first one asks for 16 January."},
   {code:`tool_hits = 0
arg_hits = 0
for (task, name, args), (got_name, got_args) in zip(expected, actual):
    tool_ok = name == got_name
    args_ok = got_args == args
    tool_hits += tool_ok
    arg_hits += args_ok
    print(task + ": tool " + ("ok" if tool_ok else "wrong") + ", values " + ("ok" if args_ok else "wrong"))`,note:"Compares the tool name and the values of each call, one task at a time. Prints `Priya on Friday: tool ok, values wrong`, `Am I free on Thursday: tool ok, values ok` and `Priya on Thursday: tool ok, values ok`, one line each."},
   {code:`print("Tool accuracy: " + str(tool_hits) + " of " + str(len(expected)))
print("Argument accuracy: " + str(arg_hits) + " of " + str(len(expected)))`,note:"Prints `Tool accuracy: 3 of 3` and `Argument accuracy: 2 of 3`. Every call used the right tool, and one of the three used the wrong values."}
  ],
  after:"This grader checks two things for each call. Real graders also check the end state, such as whether the booking exists, because a correct call can still lead to a wrong outcome."
 },
 fit:{
  text:"Grade an agent on its path and on what changed in the world, not on how its answer reads. Keep the expected calls next to the test so that people can review them.",
  use:[
   "Tasks with one right end state, such as a booking that now exists",
   "Comparing two versions of an agent on the same tasks",
   "Counting how often a task passes across repeated runs"
  ],
  avoid:[
   "Judging a run by a fluent final answer",
   "Demanding one exact order of calls when several orders are right",
   "Running a booking test against real bookings. Use a safe copy of the tools."
  ],
  next:[
   {title:"Quality against cost and speed",why:"Once you can grade a run, you can ask what each pass costs in tokens and time."},
   {title:"Limiting what an agent can do",why:"A test that books things needs tools that are safe to run in a test."}
  ]
 },
 check:[
  {q:"An agent books the right slot, and the reply says so. But no event appears in the calendar. Which mark fails?",options:[
   {t:"Right outcome",right:true,why:"Right outcome asks what changed in the world. If no event exists, the run fails, even when the path looked fine."},
   {t:"Right tool",why:"The tool may well have been the right one. The question here is whether the event exists, and that is a result check."},
   {t:"Right values",why:"The values may be exact. A correct request can still leave nothing in the calendar, so this mark does not answer that."}
  ],see:"try"},
  {q:"Imagine two runs book the same meeting. One makes 2 calls, the other makes 5. Why can both be good?",options:[
   {t:"Only the shorter run is good, since it is quicker and cheaper",why:"Length is not the test. Counting calls is useful, but it does not decide whether a run is right."},
   {t:"Several paths can reach the right result, so both can pass",right:true,why:"The test asks for the right end state. The grader should not demand one exact order of calls."},
   {t:"A path with more calls is always the wrong one to ship",why:"Extra calls cost tokens and time, but a longer path can still reach the correct result."}
  ],see:"watch"}
 ],
 deeper:{
  paras:[
   "A single pass tells you little. The same agent can pass a task once and fail it the next time. Run each task several times and report how often it passes, together with the number of runs. A pass rate of one in one is not the same claim as a pass rate of nine in ten.",
   "Count steps and tokens as well. An agent that passes at twice the cost of another is a different product from the cheaper one. In the recorded runs, each round sends the whole history again, so the tokens going in grow with every step. A grader that ignores cost can't tell a cheap pass from an expensive one.",
   "Test with a safe copy of the tools. A test that books a real meeting, sends a real email or deletes a real file has real effects, and you cannot repeat it cleanly. A copy that writes to a test calendar lets the grader check the outcome as often as it needs to, and nothing real changes."
  ],
  sources:[
   {title:"τ-bench",url:"https://arxiv.org/abs/2406.12045"},
   {title:"Demystifying evals for AI agents",url:"https://www.anthropic.com/engineering/demystifying-evals-for-ai-agents"}
  ]
 },
 recap:"Grade an agent on its path and on what changed in the world. Run each task several times, and count how often it passes."
}
