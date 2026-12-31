window.LESSON={
 id:"releases",
 title:"Releasing a change safely",
 minutes:8,
 lede:"A model name can change under you, and a new version can fail for only some of your users. Test each release on real traffic in small steps, and keep the old version ready to go back to.",
 problem:[
  "Suppose the code asks for a model by a name that means “the latest version”. One week the provider moves that name to a newer model. The assistant's answers change, and nobody released anything, so nobody checks them. The version you tested is no longer the version that runs.",
  "A release is more than a model. It is the model, the prompt, the search index and the code, changed together. Any one of them can break the others, and a fault may only show up for some users, such as the people who write in one language.",
  "Testing on a few hand-picked examples misses that. Real traffic shows what those examples leave out, so the next version should see real requests in small steps, and be taken back at once if it fails."
 ],
 watch:{
  title:"Watch a release reach users in steps",
  caps:[
   "Pin the model version. A name that means “latest” can change under you, so the version you tested is the version that runs.",
   "Shadow: copy real requests to the new version and compare its answers with the old. Users still see only the old version, so the new one gets real traffic without affecting anyone.",
   "Canary: 5% of users get the new version. Watch errors, cost and quality, and compare them with the old version, because a fault can appear in only a small group.",
   "Widen the group step by step if the measures hold. If one looks wrong, roll back at once, since the old version is still running and going back is one switch."
  ]
 },
 try:{
  title:"Run a release desk",
  intro:"A new version is about to go live. You choose whether it has a fault, or let the desk pick one at random: slow, costly, worse answers for one language, or none. The users are made up, and the desk shows what the measures reveal.",
  notice:[
   "Choose “Slow” or “Costly”. The shadow stage shows the fault straight away, before any user has met it. Then choose “Worse answers in Spanish” and press “Run next stage” until the end. At 4 hours a stage the overall numbers never raise an alarm, and 262 users meet the fault.",
   "Switch on “Show each language separately” and run it again. The fault now shows at the 25% stage, after 62 users. Watching longer helps too: at 24 hours a stage it shows at 5%. Small groups need time to collect enough answers.",
   "Use “Roll back” at any stage. The old version is still running, so going back takes effect at once, and the count of users who met the fault stops growing."
  ]
 },
 example:{
  title:"Give each user the same version every time",
  intro:"The users below are invented. Each user gets a version from a hash of their id, so the same user always lands in the same group, with no list to store.",
  rows:[
   {code:"import hashlib\n\ndef version_for(user_id, canary_share=0.05):\n    digest = hashlib.sha256(user_id.encode()).digest()\n    bucket = digest[0] / 256\n    return 'new' if bucket < canary_share else 'old'",note:"Hashes the user id into a number from 0 up to 1. Users whose number is under the canary share get the new version."},
   {code:"users = [f'user-{i}' for i in range(10000)]\nassigned = [version_for(u) for u in users]\nshare = assigned.count('new') / len(users)\nprint(f'canary share: {share:.1%}')",note:"Assigns 10,000 invented users. Prints `canary share: 5.3%`, close to the 5 percent that was asked for. The hash splits users roughly, not exactly."},
   {code:"print('same user twice:', version_for('user-42') == version_for('user-42'))",note:"Prints `same user twice: True`. A user keeps the same version, so their experience does not flip between answers."}
  ],
  after:"Because the split comes from the hash, you can add or remove users without reshuffling anyone who is already in a group."
 },
 fit:{
  text:"Pin versions, test each release on real traffic in small steps, and keep the old version running until the new one has earned its place. Roll back as soon as a measure goes wrong.",
  use:[
   "Pinning every model version, so a provider's change cannot reach users without a release",
   "Shadowing before a canary, so the new version's answers can be compared with the old",
   "Watching errors, cost and quality for each group of users separately"
  ],
  avoid:[
   "Letting a shadow run take real actions. A shadow run must not book, send or charge twice.",
   "Judging a release by its average. A small group can hide a fault for one language or one customer.",
   "Shipping the model, prompt, index and code as separate changes without checking how they work together"
  ],
  next:[
   {title:"Learning from real users",why:"The feedback from real users is what tells you whether a canary is working."},
   {title:"Stopping old bugs returning",why:"Once a fault is found, a fixed test set keeps it from coming back in the next release."}
  ]
 },
 check:[
  {q:"Why pin the model version rather than use a name that means “latest”?",options:[
   {t:"Pinned versions are always more accurate",why:"Pinning is about knowing what runs, not about accuracy. A pinned version can still be worse than a newer one."},
   {t:"What “latest” means can change under you",right:true,why:"Pinning means the version you tested is the version users get, until you choose to move it."},
   {t:"Latest versions always cost more to call",why:"Prices can differ between versions, but the reason to pin is to know which version is running."}
  ],see:"watch"},
  {q:"A canary at 5% shows no errors, yet a fault affects one language. Why might it still be missed?",options:[
   {t:"Canaries never show errors, so the numbers cannot help",why:"Canaries do show errors. The problem is how many users reach the fault, not the tool."},
   {t:"The canary users get the old version, so the new one is never seen",why:"The canary users are the ones who get the new version. That is the point of the group."},
   {t:"Too few users in that language are in the 5 percent",right:true,why:"A small group can hide a fault that affects a small share of its users, so each group needs watching."}
  ],see:"try"}
 ],
 deeper:{
  paras:[
   "Shadowing roughly doubles the model bill while it runs, because every copied request runs twice. It must also never run a real action twice. A shadow copy that books a seat or sends an email does harm, so shadow runs should stop before any step that changes data, or use stand-ins for those steps.",
   "Small groups hide small faults. A fault that touches 1 answer in 200 may not appear in a group of 50 users. Watch each group separately, such as each language, plan or region, and compare each one with the old version. An improvement in the average can hide a loss in one group.",
   "A release is a bundle of four things: the model, the prompt, the search index and the code. Keep the old bundle running until the new one has proved itself, so a rollback brings back all four together."
  ],
  sources:[
   {title:"Canarying releases",url:"https://sre.google/workbook/canarying-releases/"}
  ]
 },
 recap:"Pin the version, shadow it on real requests, canary it on a small group, and widen only while the measures hold. Keep the old version ready so you can go back at once."
}
