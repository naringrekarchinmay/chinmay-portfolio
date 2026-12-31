window.LESSON={
 id:"mcp",
 title:"MCP",
 minutes:8,
 lede:"Model Context Protocol, or MCP, is a shared format for asking a server what tools it offers and calling them. It saves each app from writing its own link to each system.",
 problem:[
  "Suppose three apps need to reach four systems: a calendar, a shop database, a file store and a booking service. Without a shared format, each app needs its own code for each system. That is 12 links to write, test and keep working as the systems change.",
  "The same problem comes back for every team that builds an agent. Each team may end up writing the same calendar code again.",
  "MCP changes the shape of the work. Each system gets one server that describes what it can do. Each app adds MCP client code once, and that code talks to any of those servers in the same way. The rest of this lesson shows the messages that pass between them."
 ],
 watch:{
  title:"Watch a tool call travel through MCP",
  caps:[
   "Without a standard, every app needs its own connection to every system. With 3 apps and 4 systems, that is 12 connections to build and keep working.",
   "With MCP, each app adds client code once and each system gets one server. The same 3 apps and 4 systems now need 7 pieces.",
   "The client asks the server for its tool list, using the request `tools/list`, and gives the descriptions to the model. The model can now see what it is allowed to ask for.",
   "The model picks one tool. The client sends `tools/call`, the server runs it against the real system, and the result comes back to the model."
  ]
 },
 try:{
  title:"Read the messages in a calendar server",
  intro:"The calendar server is invented. The requests and replies follow the shape of the 2026-07-28 version of the specification, with some required fields left out, such as how long a tool list may be cached.",
  notice:[
   "The message inspector shows each request and reply as JSON, side by side. Use the buttons called List tools, Call a tool, Call with a missing argument, Ask for an unknown tool and Discover, one at a time. In each request, the `_meta` part is shortened on the screen.",
   "A result has `resultType` set to `complete`. A tool in the list has a name, a description and an `inputSchema`. A call result holds `content` and `isError`. Compare these fields with the request that produced them.",
   "The two sliders are for apps and systems. The first row shows how many connections you need without MCP, which is apps times systems. The second row shows the count with MCP, which is apps plus systems."
  ]
 },
 example:{
  title:"A toy MCP server",
  intro:"This is a simplified server, to show the shape of the messages. It leaves out required fields such as `_meta`. Real projects use an official SDK, which handles the protocol details for you.",
  rows:[
   {code:"import json\n\nTOOLS = [{'name': 'list_events',\n          'description': \"List one person's events on a date.\",\n          'inputSchema': {'type': 'object',\n                          'properties': {'person': {'type': 'string'}, 'date': {'type': 'string'}},\n                          'required': ['person', 'date']}}]\nEVENTS = {('Priya', '2027-01-14'): [['09:30', '11:00', 'Design'], ['14:00', '15:00', 'Client call']]}",note:"A made-up calendar server, with one tool and one day of events. The tool's description and input schema are what the model would see."},
   {code:"def handle(request):\n    if request['method'] == 'tools/list':\n        result = {'resultType': 'complete', 'tools': TOOLS}\n    elif request['method'] == 'tools/call':\n        args = request['params']['arguments']\n        if 'date' not in args:\n            result = {'resultType': 'complete', 'content': [{'type': 'text', 'text': 'missing argument: date'}], 'isError': True}\n        else:\n            events = EVENTS.get((args['person'], args['date']), [])\n            result = {'resultType': 'complete', 'content': [{'type': 'text', 'text': json.dumps(events)}], 'isError': False}\n    else:\n        return {'jsonrpc': '2.0', 'id': request['id'], 'error': {'code': -32601, 'message': 'Method not found'}}\n    return {'jsonrpc': '2.0', 'id': request['id'], 'result': result}",note:"Takes one JSON-RPC request as a dictionary and returns the reply. It handles tools/list and tools/call, and returns an error for any other method."},
   {code:"listing = handle({'jsonrpc': '2.0', 'id': 1, 'method': 'tools/list', 'params': {}})\nprint('tools/list ->', [t['name'] for t in listing['result']['tools']])",note:"Asks for the tool list and prints the names. Prints `tools/list -> ['list_events']`."},
   {code:"call = handle({'jsonrpc': '2.0', 'id': 2, 'method': 'tools/call',\n               'params': {'name': 'list_events', 'arguments': {'person': 'Priya', 'date': '2027-01-14'}}})\nprint('tools/call ->', call['result']['content'][0]['text'])",note:"Calls the tool for Priya's day and prints the text of the reply. Prints `tools/call -> [[\"09:30\", \"11:00\", \"Design\"], [\"14:00\", \"15:00\", \"Client call\"]]`."},
   {code:"bad = handle({'jsonrpc': '2.0', 'id': 3, 'method': 'tools/call',\n              'params': {'name': 'list_events', 'arguments': {'person': 'Priya'}}})\nprint('missing date ->', bad['result']['isError'])",note:"Leaves out the date, so the server returns an error result instead of events. Prints `missing date -> True`."}
  ],
  after:"A real server also has to handle transports, sign-in and many more methods. The point here is the shape: a request with a method and parameters, and a reply with a result or an error."
 },
 fit:{
  text:"MCP is a shared format for asking a server what it offers and for calling it. Use it when several apps need the same systems, or when a tool should work with clients you don't control. It connects the pieces. It doesn't decide what each tool is allowed to do.",
  use:[
   "Several apps that need the same systems, so each system is wrapped once",
   "Tools and resources that other clients can use, through the same format",
   "Local systems over stdio, and remote systems over Streamable HTTP with OAuth-based sign-in"
  ],
  avoid:[
   "Trusting a server because it speaks MCP. The protocol connects; it doesn't vet what a server does",
   "Connecting many servers without thought. Every tool description takes room in the model's window",
   "Following older tutorials on the start-up handshake and sessions. The 2026-07-28 version removed both"
  ],
  next:[
   {title:"Asking a human first",why:"A tool that changes something should wait for a person's yes, whichever protocol brought it in."},
   {title:"Limiting what an agent can do",why:"Each server you connect gives the agent new permissions, so connect only what a task needs."}
  ]
 },
 check:[
  {q:"An agent has tools from three MCP servers. Which step lets the model choose among them?",options:[
   {t:"The client sends tools/call with the name of a tool",why:"tools/call runs a tool that the model has already chosen. The model can only choose from what it has been shown."},
   {t:"The server tells the model its tools when the agent starts up",why:"The server never talks to the model directly. The client asks for the list with tools/list and passes it on. The current version has no start-up handshake either."},
   {t:"The client calls tools/list and passes the descriptions on",right:true,why:"The descriptions say what each tool does and what it needs. Without them, the model has nothing to choose from."}
  ],see:"watch"},
  {q:"A tool changes data on a remote system. Why isn't it safe just because it arrived through MCP?",options:[
   {t:"MCP does not make a server trustworthy, so tools need checks",right:true,why:"The protocol only sets how requests and replies travel. A server can offer a harmful tool, so your code has to check what each call does before it runs."},
   {t:"Standard protocols are always checked, so the tool is safe to run",why:"Nothing in the protocol says a tool is safe. The protocol defines how messages travel, not what a tool does."},
   {t:"Tools with a resource label are read-only and can't change data",why:"Resources and tools are different kinds of thing, but the label doesn't say what a tool does. Only the tool's own behaviour does."}
  ],see:"try"}
 ],
 deeper:{
  paras:[
   "A server can offer three kinds of thing. Tools are actions the model can ask for, and each one has a name, a description and an input schema. Resources are things to read, such as a file or a record. Prompts are ready-made templates that a user can pick. A client can use any of these, and a server can offer all three.",
   "There are two ways for messages to travel. Stdio runs a program on the same computer and talks to it through its input and output. Streamable HTTP is for remote servers, and it can use OAuth-based authorisation to check who is calling. Older tutorials describe a start-up handshake and sessions. The 2026-07-28 version removed both. Each request now stands alone and carries the protocol version and the client's abilities in `_meta`, and `server/discover` lets a client ask what a server supports.",
   "Many servers mean many tool descriptions. Each description takes tokens on every call, so a long list can crowd out the conversation. Connect the servers a task needs, and leave out the rest."
  ],
  sources:[
   {title:"Model Context Protocol specification, 2026-07-28",url:"https://modelcontextprotocol.io/specification/2026-07-28"},
   {title:"Key changes in 2026-07-28",url:"https://modelcontextprotocol.io/specification/2026-07-28/changelog"}
  ]
 },
 recap:"MCP is a shared format for asking a server what it offers and calling it. It connects the pieces, and you still decide what each tool is allowed to do."
}
