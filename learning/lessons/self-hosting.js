window.LESSON={
 id:"self-hosting",
 title:"Rent or run it yourself",
 minutes:8,
 lede:"An API and a rented card each make sense at a different volume, and memory decides which models fit on a card.",
 problem:[
  "An invented example: a clinic wants an assistant that drafts patient notes. An API is easy to start with, but every note is sent to another company's servers, and the clinic has to think about whether that is acceptable.",
  "Running the model yourself means renting a graphics card by the hour, or buying one, and serving an open model on it. The question is whether the money, the privacy and the control are worth the work that comes with it.",
  "Two prices decide most of the answer: what an API charges per token, and what a card charges per hour. How many tokens you really push through the card decides which of the two is cheaper."
 ],
 watch:{
  title:"Watch two cost lines cross",
  caps:[
   "An API charges for each token you use. If nobody sends a request, you pay nothing.",
   "A rented graphics card charges by the hour, whether it is busy or idle.",
   "The two lines cross at some volume, and only if the card is kept busy. Below that volume the API is cheaper.",
   "Memory decides what fits on the card: the weights, the KV cache (the stored attention state for each token so far), and working space. If they don't fit, you need a bigger card, more cards or a smaller model."
  ]
 },
 try:{
  title:"Price a card, then check memory",
  intro:"Every price here is made up, and every number can be changed. The first part compares costs. The second checks which cards have enough memory for a model.",
  notice:[
   "Keep the made-up prices and set use to 100%. Note the cost per million tokens. Then drop use to 5%. The card still bills by the hour, so each token costs about 20 times as much.",
   "Find the crossing point, the volume where the card and the API cost the same. Raise people-hours a month, which adds to the fixed bill, and the point moves up. At 30 hours the panel warns that one card is no longer fast enough to break even.",
   "In the memory planner, keep the parameters and bits, then raise users at once and context length. The panel shows which of 16, 24, 48, 80 and 141 GB still fit. The weights stay the same size; the KV cache grows with users and tokens."
  ]
 },
 example:{
  title:"Cost per million tokens in Python",
  intro:"The card price and the speed are invented. The function divides the hourly price by the tokens the card really makes in an hour.",
  rows:[
   {code:"def cost_per_million(hourly, tokens_per_second, use):\n    tokens_per_hour = tokens_per_second * 3600 * use\n    return round(hourly / tokens_per_hour * 1_000_000, 2)",note:"The hourly price spread over the tokens the card really makes at this share of use."},
   {code:"card_per_hour = 1.20\ntokens_per_second = 40",note:"Invented numbers: a card at $1.20 an hour that makes 40 tokens a second for this model."},
   {code:"levels = [1.0, 0.2, 0.05]",note:"The three shares of use to compare."},
   {code:"for use in levels:\n    print(f'{use:.0%} use: {cost_per_million(card_per_hour, tokens_per_second, use)}')",note:"Prints `100% use: 8.33`, then `20% use: 41.67`, then `5% use: 166.67`. Less use means a higher cost per token."}
  ],
  after:"The same card costs 20 times as much per token at 5% use as at 100%. That is why idle hours matter more than the hourly price."
 },
 fit:{
  text:"Think about renting or running a model yourself when the volume is steady, the data has to stay on your own machines, or you need a model an API does not offer. The price per hour rarely decides it alone.",
  use:[
   "Steady, heavy use, such as a service that is busy day and night",
   "Data that must stay on your own machines",
   "A tuned model you need to keep and control"
  ],
  avoid:[
   "Comparing an API price per token with a card price per hour, without converting one to the other",
   "Leaving on-call time, upgrades and evals out of the total",
   "Buying hardware for a peak that comes once a month"
  ],
  next:[
   {title:"Serving many people at once",why:"How one card serves many requests without sitting idle."},
   {title:"Shrinking a model",why:"Fewer bits per number, so the model needs less memory."}
  ]
 },
 check:[
  {q:"At 5% use, why does a rented card cost more per million tokens than at 100% use?",options:[
   {t:"An idle card runs slower, so each token takes longer",why:"An idle card is not slower. It is simply not making tokens for the hour you are paying for."},
   {t:"The API price goes up at low volume",why:"An API charges per token, so its price per token does not depend on how many you send."},
   {t:"It bills by the hour, so the same money buys fewer tokens",right:true,why:"The card costs the same whether it is busy or idle. Less use means fewer tokens behind each hour's price."}
  ],see:"watch"},
  {q:"A model needs 80 GB for its weights and cache, and the card has 24 GB. What happens?",options:[
   {t:"It does not fit, so you need a bigger card or a smaller model",right:true,why:"The weights and the cache need room before speed matters. More cards, or fewer bits per number, can also close the gap."},
   {t:"It fits, because only the weights count",why:"The KV cache and working space also need memory. Counting only the weights leaves out part of what has to fit."},
   {t:"It runs at full speed, because a fast card makes up for the gap",why:"Speed doesn't add memory. Some programs can keep the overflow in the computer's ordinary memory, but that is much slower, so full speed is out of reach."}
  ],see:"try"}
 ],
 deeper:{
  paras:[
   "The cost per token is the hourly price divided by the tokens the card really makes in that hour: tokens per second, times 3,600, times the share of time it is busy. A card that is 5% busy costs 20 times as much per token as one that is always busy, because the hourly bill is the same. The lines cross where the card's cost per token equals the API price, and that point moves with the people-hours you need to run the system.",
   "Memory is the first filter. The KV cache grows as 2 × layers × KV values per layer × tokens × bytes per value, where the KV values per layer are the KV heads times the head size. For an invented model with 32 layers, 8 KV heads of size 128, and 2 bytes per value, one user at 8,192 tokens needs 1 GiB for the cache alone. Cards differ: an NVIDIA L4 has 24 GB, an A100 comes with 40 or 80 GB, an H100 with 80 GB (94 GB in the NVL version) and an H200 with 141 GB. Memory size decides what fits, and memory speed decides how fast the card writes tokens.",
   "People choose to run their own models for reasons beyond price: privacy, work without a connection, a tuned model they must keep, and steady speed that they control. The costs people forget are on-call time, upgrades, spare capacity for peaks, and the evals that show a new version is still good. A card rented at 5% use still needs someone who knows how to keep it running."
  ],
  sources:[
   {title:"NVIDIA H100",url:"https://www.nvidia.com/en-us/data-center/h100/"},
   {title:"NVIDIA H200",url:"https://www.nvidia.com/en-us/data-center/h200/"},
   {title:"NVIDIA L4",url:"https://www.nvidia.com/en-us/data-center/l4/"},
   {title:"NVIDIA A100",url:"https://www.nvidia.com/en-us/data-center/a100/"}
  ]
 },
 recap:"Renting pays off only when a card stays busy, and memory decides what fits. Count the people-hours and the on-call time before you decide."
}
