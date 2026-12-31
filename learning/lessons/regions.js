window.LESSON={
 id:"regions",
 title:"Running in several regions",
 minutes:7,
 lede:"Distance sets a minimum wait that no code can remove. Running in more than one region cuts that wait, but it brings copies of data, failover and rules about where data may live.",
 problem:[
  "Suppose the assistant runs only in Virginia, and users in Sydney send every request there. Each request crosses the Pacific and back before the model does any work. Faster code does not help, because the wait is set by the distance.",
  "Distance is a hard floor. Light in fibre covers about 200,000 km a second, and Sydney to Virginia is roughly 15,700 km. That is at least 157 ms there and back, on the fastest possible path. Real networks are slower than that.",
  "Copies of the system closer to users cut the wait, but they bring new problems. Data must be copied as well, and copies lag behind one another. A region can fail, and some data may not be allowed to leave its country. Running in several regions means deciding where each piece of data lives and who owns it."
 ],
 watch:{
  title:"Watch a request cross the world",
  caps:[
   "Users in Sydney wait for a round trip to Virginia on every request. The distance sets a floor on that wait, however fast the model is.",
   "Copies nearer to people cut the wait. A request is answered by the nearest region that holds what it needs.",
   "Data has to be copied too, and copies lag behind. A user may get an answer built on data that another region has not received yet.",
   "If a region fails, traffic moves to the others, but only if they have spare room. Some data may also have to stay in its country, which limits where it can be copied."
  ]
 },
 try:{
  title:"Choose the regions and break one",
  intro:"Choose the regions to run in: Virginia, Frankfurt, Singapore and Sydney. The panel works out the least possible round trip for users in five cities from their coordinates. The monthly cost of each region is made up.",
  notice:[
   "Start with Virginia alone, then add Sydney. Sydney's least round trip drops from 157 ms to almost nothing, and Tokyo gains too. The made-up monthly cost goes from $4,000 to $8,800.",
   "Turn on the rule “European users' data stays in Europe”. If Frankfurt isn't running, users in Paris are refused, because no region is allowed to serve them. Add Frankfurt and they are served again, from close by.",
   "Knock out a region. See who is affected, and whether the other regions have spare room for the traffic. For a model that takes 2 seconds to answer, a round trip of 150 ms matters less than you might think, but an agent that makes many calls, one after another, pays it every time. Move the calls slider to see it add up."
  ]
 },
 example:{
  title:"Distance and the least round trip",
  intro:"The coordinates are rounded, and the Earth is treated as a sphere, so the distance is an estimate. It is still the right floor for the wait.",
  rows:[
   {code:"import math\n\ndef km_between(a, b):\n    lat1, lon1 = map(math.radians, a)\n    lat2, lon2 = map(math.radians, b)\n    h = math.sin((lat2 - lat1) / 2) ** 2 + math.cos(lat1) * math.cos(lat2) * math.sin((lon2 - lon1) / 2) ** 2\n    return 2 * 6371 * math.asin(math.sqrt(h))",note:"The great-circle distance between two points, from latitude and longitude. The Earth's radius is taken as 6,371 km."},
   {code:"SYDNEY = (-33.87, 151.21)\nVIRGINIA = (39.04, -77.49)",note:"Rounded coordinates for the two cities."},
   {code:"km = km_between(SYDNEY, VIRGINIA)\nprint(f'{km:,.0f} km')",note:"Prints `15,674 km`."},
   {code:"FIBRE_KM_PER_S = 200_000\nround_trip_ms = 2 * km / FIBRE_KM_PER_S * 1000\nprint(f'at least {round_trip_ms:.0f} ms there and back')",note:"Light in fibre covers about 200,000 km a second, so this is the least possible round trip. Prints `at least 157 ms there and back`. Real networks take longer."}
  ],
  after:"No change to the code can go below this number. Only a copy closer to the user can."
 },
 fit:{
  text:"Run in more than one region when users are spread across the world, when an outage would cost too much, or when a rule requires it. Every extra region brings copies of data, and copies need care.",
  use:[
   "Users in several distant places, where the round trip delays the first words and every call an agent makes",
   "A second region for failover, once failover has been tested for real",
   "Data that must stay in its country, kept in a region in that country"
  ],
  avoid:[
   "Adding a region without checking where each piece of data lives and which copy owns it",
   "Assuming the other region can take all the traffic. Check its spare room first.",
   "Treating a failover you have never run as a plan"
  ],
  next:[
   {title:"When things fail",why:"Failover is one way to handle a failure, and the same thinking applies to a single region."},
   {title:"Load balancing",why:"Spreading traffic across copies is how traffic moves between regions in practice."}
  ]
 },
 check:[
  {q:"Users in Sydney cannot get below about 157 ms of waiting for a round trip to Virginia. Why can't faster code remove it?",options:[
   {t:"Faster code always removes network distance",why:"Code speed does not change how far the signal travels. The wait is set by the distance."},
   {t:"The wait comes from the distance",right:true,why:"The floor is set by physics. Moving the system closer is the only change that lowers it."},
   {t:"Distance only matters for streamed answers",why:"Distance adds to every request, streamed or not. Streaming changes when the first words appear, not the floor."}
  ],see:"watch"},
  {q:"A region fails, and the other regions have no spare room. What happens to its users?",options:[
   {t:"Their data is deleted from the other regions too",why:"A failure in one region does not delete copies held elsewhere. The risk is a lagging copy that is missing recent data."},
   {t:"Some of them are slowed or refused",right:true,why:"Failover is limited by spare capacity, which has to be planned and tested before a failure comes."},
   {t:"Nothing changes, because copies share the load automatically",why:"Load only moves to regions that have room for it. Without room, the extra traffic slows or fails the others."}
  ],see:"try"}
 ],
 deeper:{
  paras:[
   "Regions can be active-active, where each one serves users and accepts changes, or active-passive, where a standby takes over only when the main region fails. Active-active lowers the wait for more people, but data is harder to keep right, because two regions can change the same record at the same time. A common approach is to give each piece of data one owner: the region that accepts changes to it. That keeps conflicts rare.",
   "Availability differs by region. A model may be offered in one region and not another, and the same goes for graphics chips. Check both for each region before you plan around it. Rules about data, such as keeping European users' data in Europe, can narrow the choice further.",
   "Test failover for real. A plan to move traffic is only proven once traffic has moved. Take a region out of service on purpose, at a quiet time, and see what the others do. A diagram does not show whether the spare room is really there."
  ],
  sources:[
   {title:"AWS: disaster recovery options in the cloud",url:"https://docs.aws.amazon.com/whitepapers/latest/disaster-recovery-workloads-on-aws/disaster-recovery-options-in-the-cloud.html"}
  ]
 },
 recap:"Distance sets a minimum wait that code cannot remove. Nearer copies cut it, but they bring data copies, lag and failover, so test each one before you rely on it."
}
