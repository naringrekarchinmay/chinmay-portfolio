window.LESSON={
 id:"lora",
 title:"LoRA",
 minutes:8,
 lede:"LoRA trains a small pair of grids beside a frozen model, so each new task costs a small file instead of a full copy of the model.",
 problem:[
  "Say a team wants a model to write in its house style. Full fine-tuning changes every number in the model. A model with billions of numbers means a lot to train and store, and each new style would need its own full copy.",
  "LoRA (low-rank adaptation) freezes the model and learns a small change beside it. The base model is shared, and each task gets an adapter, which is a small file. The idea is that a useful change to a big grid can often be approximated well by the product of two thin grids.",
  "This lesson shows why that works with counts first, then with a toy you can train on this page."
 ],
 watch:{
  title:"Watch a big grid get a small change",
  caps:[
   "Full fine-tuning changes every number in a big grid of weights. For a large model that means a lot of numbers to train and store.",
   "LoRA freezes the big grid, so none of its numbers change.",
   "It learns two thin grids, B and A, whose narrow side is called the rank. Their product B × A is the change added on top of the frozen grid: W + B × A.",
   "The count drops sharply. A 4,096 by 4,096 grid has 16,777,216 numbers. With rank 8, the two thin grids have 65,536, about 0.39% of the original."
  ]
 },
 try:{
  title:"Count it, then train a toy",
  intro:"Part A counts the numbers for a layer. Part B is a toy: a made-up 12 by 12 target change, not a real model. Rank sets how many directions the change can use.",
  notice:[
   "Part A: set Width to 4096 and Rank to 8. The panel shows 16,777,216 numbers for the full grid and 65,536 for LoRA, which is 0.39%. Then raise Rank and watch the share grow.",
   "Part B: keep Rank at 1 and press Train. The target has rank 3, so one direction cannot reach it, and the error stays high. Then choose rank 3 and press Train again. The learned change nearly matches the target.",
   "Part B: try rank 2 and rank 6 as well. Rank 1 still misses about 65% of the target, rank 2 about 39%, and rank 3 about 4%. Rank 6 gets to about 3%, and most of that last gain is copied noise."
  ]
 },
 example:{
  title:"Count it and apply it in Python",
  intro:"Small matrices written as plain Python lists, so you can see each step. The grids here are rank 1, which keeps them tiny.",
  rows:[
   {code:"def matmul(B, A):\n    return [[sum(B[i][k] * A[k][j] for k in range(len(A))) for j in range(len(A[0]))] for i in range(len(B))]",note:"Multiplies two small grids, row by column."},
   {code:"def add(W, D):\n    return [[W[i][j] + D[i][j] for j in range(len(W[0]))] for i in range(len(W))]",note:"Adds the change to the frozen grid, one number at a time."},
   {code:"W = [[1, 0], [0, 1]]\nB = [[1], [2]]\nA = [[0.5, 0.5]]",note:"A frozen 2 by 2 grid, and a rank 1 pair: B is a column and A is a row."},
   {code:"W_new = add(W, matmul(B, A))\nprint(W_new)",note:"Prints `[[1.5, 0.5], [1.0, 2.0]]`: the frozen grid with the small change added."},
   {code:"width, rank = 4096, 8\nprint(width * width, 2 * width * rank)",note:"Prints `16777216 65536`: the numbers in the full grid, then in the LoRA pair."}
  ],
  after:"The frozen grid never changed. Only B and A were stored and trained, and the sum is what the layer uses."
 },
 fit:{
  text:"Use LoRA when one base model has to serve several tasks, each with a change in style or skill, and each change can be checked with an eval.",
  use:[
   "Several tasks on one base model, each with its own small adapter",
   "A style or skill the base model almost has",
   "Tight memory, using QLoRA to train on a 4-bit base model"
  ],
  avoid:[
   "Using an adapter to store facts that change every week, where RAG fits better",
   "Training on poor data and hoping the rank setting will fix it",
   "Choosing the rank by hunch instead of by an eval"
  ],
  next:[
   {title:"Distillation",why:"Another way to make a smaller model fit one job."},
   {title:"Shrinking a model",why:"How weights are stored in fewer bits, which is what QLoRA does to the frozen base."}
  ]
 },
 check:[
  {q:"A LoRA adapter with rank 8 sits on a 4,096 by 4,096 layer. What is trained?",options:[
   {t:"All 16,777,216 numbers of the layer",why:"That is full fine-tuning. LoRA freezes the layer and trains only the two thin grids."},
   {t:"Two thin grids beside the frozen layer",right:true,why:"Those grids hold 65,536 numbers here. Their product is the change added to the frozen weights."},
   {t:"A full copy of the whole model with new numbers",why:"That would be a full copy. LoRA keeps the frozen model and stores a small adapter beside it."}
  ],see:"watch"},
  {q:"A rank 1 adapter misses the toy target, but rank 3 nearly matches it. What explains this?",options:[
   {t:"Rank sets how many directions the change can use",right:true,why:"The target needs three directions. One direction can only build part of it, however long you train."},
   {t:"Rank has no effect on what the adapter can learn",why:"Rank sets how many directions the change may use. A lower rank can express a smaller set of changes."},
   {t:"Rank 1 learns the same thing as rank 3, just more slowly",why:"Rank 1 can only build one direction. It cannot match a target that needs three, however long it trains."}
  ],see:"try"}
 ],
 deeper:{
  paras:[
   "In LoRA the frozen weight W is left alone, and the change is written as B × A, where B has as many rows as W and A has as many columns. The product is scaled by alpha divided by the rank. Dividing by the rank means you have less to retune, such as the learning rate, when you try a different rank. B starts at zero, so before training the change is zero and the model behaves exactly like the frozen one.",
   "Choose the rank by an eval, not by habit. A low rank is smaller and quicker to train. A high rank can express more change, and it also has more room to learn noise in a small dataset. After training, B × A can be merged into W, so the served model has no extra cost at answer time. You can also keep the adapter separate and swap it per task.",
   "QLoRA trains LoRA adapters on a base model stored in 4 bits, so the frozen part takes far less memory during training. The paper reports tuning a 65 billion parameter model on a single 48 GB card. The data matters more than the settings. A clean, representative set of examples usually does more for the result than changing the rank, the alpha or the learning rate."
  ],
  sources:[
   {title:"LoRA",url:"https://arxiv.org/abs/2106.09685"},
   {title:"QLoRA",url:"https://arxiv.org/abs/2305.14314"}
  ]
 },
 recap:"LoRA trains a small pair of grids beside a frozen model. The pair is cheap to train and store, and the rank decides how much change it can express."
}
