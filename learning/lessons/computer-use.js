window.LESSON={
 id:"computer-use",
 title:"Agents that use a screen",
 minutes:7,
 lede:"Some software has no API and no file to read, only a window with buttons. An agent can still work with it by looking at the screen and clicking.",
 problem:[
  "(Invented example.) A clinic's booking system is an old desktop program. It has no API, and the only way in is its window. An agent that could only call functions would be stuck at the login screen.",
  "A screen agent works in the same loop as the others. It looks, decides, acts and looks again. The difference is in its tools: a screenshot, a click and typing. The world it sees is pixels.",
  "This is slower and less reliable than a proper API. Use an API when there is one, and treat the screen as the fallback."
 ],
 watch:{
  title:"Click a button you can only see",
  caps:[
   "Some software offers no interface for programs, only the screen. The agent has to read the screen the way a person would.",
   "The loop is the same as before: take a screenshot, decide what to do, click or type, then take another screenshot.",
   "The model answers with coordinates, such as “click at x, y”. Your code moves the mouse there, scaling the coordinates from the size of the picture to the size of the real screen.",
   "Look again after every action. A pop-up may have appeared, and a click aimed at the form would land on the pop-up instead."
  ]
 },
 try:{
  title:"Step through the clicks",
  intro:"A simulation: a drawn booking form, not a real program. A scripted agent makes the clicks, and you step through them.",
  notice:[
   "Step through the agent's clicks one at a time. Each click shows where it landed, on the form or outside it, and what happened next.",
   "Turn on “a pop-up appears”, then compare the runs with “look after every action” on and off. With it off, the agent can click where the pop-up is, instead of the form.",
   "Turn on “picture is scaled down and we forget to scale back” and read where the click lands. The fix is to multiply each coordinate by the real screen width and divide by the picture width. The height works the same way."
  ]
 },
 example:{
  title:"Scaling the click",
  intro:"The model sees a picture that was scaled down. Your code has to scale its coordinates back before it clicks. This example checks whether a click lands on a button.",
  rows:[
   {code:`PICTURE = (1024, 640)            # size of the screenshot the model sees
SCREEN = (2048, 1280)            # size of the real screen
BUTTON = (1300, 700, 1500, 760)  # x0, y0, x1, y1 of the button on screen`,note:"The size of the picture, the size of the real screen, and one button on the real screen as its left, top, right and bottom edges."},
   {code:`def inside(x, y, box):
    return box[0] <= x <= box[2] and box[1] <= y <= box[3]`,note:"True when the point lies inside the box, edges included."},
   {code:`def to_screen(x, y):
    return x * SCREEN[0] / PICTURE[0], y * SCREEN[1] / PICTURE[1]`,note:"Scales a point from the picture to the screen: x times the screen width, divided by the picture width. The height works the same way."},
   {code:`click = (650, 350)  # the model says: click at 650, 350 in the picture
print("Scaled click:", "hit" if inside(*to_screen(*click), BUTTON) else "miss")
print("Unscaled click:", "hit" if inside(*click, BUTTON) else "miss")`,note:"Prints `Scaled click: hit` and `Unscaled click: miss`. The scaled point lands on the button, and the unscaled one lands somewhere else on the screen."}
  ],
  after:"The same arithmetic applies to every click, so one wrong factor sends every click to the wrong place. Test the scaling on a button you know before you trust it."
 },
 fit:{
  text:"Use screen control only when the software has no API and no file you can read. Expect it to be slower, and to fail in ways an API would not.",
  use:[
   "Old desktop software with no interface for programs",
   "Testing an app through its screen, the way a user would meet it",
   "Routine steps that you watch while they run"
  ],
  avoid:[
   "Running it on your own machine with your saved logins. Use a separate machine or a container.",
   "Letting it buy, send or delete things without asking first",
   "Working from pixels when the software's structure can be read instead"
  ],
  next:[
   {title:"Prompt injection",why:"Text on a screen can try to give the agent orders. That risk grows once an agent can also click."},
   {title:"Limiting what an agent can do",why:"A screen agent can do whatever the signed-in account can do, so the permissions matter."}
  ]
 },
 check:[
  {q:"The model reads a screenshot at half the real screen size and says to click at (650, 350). Where does the click need to go on the real screen?",options:[
   {t:"At (1300, 700), double the point",right:true,why:"The picture is half the screen size, so each coordinate doubles. Clicking at the picture's point misses the button."},
   {t:"At (650, 350), exactly as the model said",why:"The model's point is in the picture's frame, not the screen's. Sent unchanged, the click misses."},
   {t:"At (325, 175), half the point",why:"Halving goes the wrong way. The picture is smaller than the screen, so the point has to grow to match it."}
  ],see:"example"},
  {q:"Why turn on “look after every action” when a pop-up can appear?",options:[
   {t:"It makes the screenshots sharper",why:"Sharpness is not the issue. The point is whether the agent knows what is on screen before its next click."},
   {t:"It lets the agent skip the screenshot after each click",why:"That is the opposite of the point. The agent needs a fresh look after each action."},
   {t:"The agent sees a pop-up before its next click",right:true,why:"Each click can change the screen. Looking again lets the agent see a pop-up before it aims at the form."}
  ],see:"watch"}
 ],
 deeper:{
  paras:[
   "Screen agents are slow, because each step needs a fresh picture and a model call. They are also less reliable: a change in layout, a font or a pop-up can send a click astray. Use an API whenever one exists, and treat the screen as the last option.",
   "Run the agent on a separate machine, or in a container with no saved logins. A signed-in session gives the agent everything that account can do, so keep its permissions small. Ask before it buys, sends or deletes anything.",
   "Text on a screen is data, not instructions. A web page can contain words that try to order the agent to do something else. Where the software exposes its structure, reading that structure is often a better source than pixels. The prompt injection lesson covers this risk in more depth."
  ],
  sources:[
   {title:"Claude API: computer use tool",url:"https://platform.claude.com/docs/en/agents-and-tools/tool-use/computer-use-tool"},
   {title:"OSWorld",url:"https://arxiv.org/abs/2404.07972"}
  ]
 },
 recap:"A screen agent works like the others, but its eyes and hands are a picture and a mouse. Scale every click, look again after each action, and keep its access small."
}
