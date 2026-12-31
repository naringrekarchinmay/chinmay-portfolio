window.ROADMAP=[
 {
  "title": "How models learn",
  "build": "",
  "lessons": [
   {
    "title": "What a model is: numbers in, prediction out",
    "core": true,
    "id": "what-a-model-is"
   },
   {
    "title": "Learning from mistakes: loss and gradient descent",
    "core": true,
    "id": "learning"
   },
   {
    "title": "Neural networks, layer by layer",
    "core": true,
    "id": "networks"
   },
   {
    "title": "From raw text to assistant: pretraining and post-training",
    "core": true,
    "id": "pretraining",
    "data": [
     [
      "data/recordings.js",
      "REC"
     ]
    ]
   }
  ]
 },
 {
  "title": "How LLMs work",
  "build": "Token explorer: see any text as tokens, with cost",
  "lessons": [
   {
    "title": "Tokens",
    "core": true,
    "id": "tokens",
    "data": [
     [
      "data/tokenizer.js",
      "QTOK"
     ]
    ]
   },
   {
    "title": "Meaning as numbers",
    "core": true,
    "id": "meaning",
    "data": [
     [
      "data/words.js",
      "WORDS"
     ]
    ]
   },
   {
    "title": "Attention",
    "core": true,
    "id": "attention"
   },
   {
    "title": "Inside a transformer",
    "core": true,
    "id": "transformer"
   },
   {
    "title": "Choosing the next word",
    "core": true,
    "id": "next-word",
    "data": [
     [
      "data/predictions.js",
      "PRED"
     ]
    ]
   },
   {
    "title": "The context window",
    "core": true,
    "id": "context-window",
    "data": [
     [
      "data/recordings.js",
      "REC"
     ]
    ]
   },
   {
    "title": "Why models make things up",
    "core": true,
    "id": "hallucinations",
    "data": [
     [
      "data/predictions.js",
      "PRED"
     ],
     [
      "data/recordings.js",
      "REC"
     ]
    ]
   },
   {
    "title": "Reusing work: KV and prompt caching",
    "core": true,
    "id": "caching",
    "data": [
     [
      "data/recordings.js",
      "REC"
     ]
    ]
   },
   {
    "title": "Reasoning models",
    "core": true,
    "id": "reasoning",
    "data": [
     [
      "data/recordings.js",
      "REC"
     ]
    ]
   },
   {
    "title": "Images, audio and documents as input",
    "core": false,
    "id": "images",
    "data": [
     [
      "data/recordings.js",
      "REC"
     ]
    ]
   }
  ]
 },
 {
  "title": "Building with LLMs",
  "build": "Streaming CLI chatbot + token counter",
  "lessons": [
   {
    "title": "Your first call and the system prompt",
    "core": true,
    "data": [
     [
      "data/ch3.js",
      "CH3"
     ]
    ],
    "id": "first-call"
   },
   {
    "title": "Teaching by example",
    "core": true,
    "data": [
     [
      "data/ch3.js",
      "CH3"
     ]
    ],
    "id": "few-shot"
   },
   {
    "title": "Getting reliable JSON",
    "core": true,
    "data": [
     [
      "data/ch3.js",
      "CH3"
     ]
    ],
    "id": "json"
   },
   {
    "title": "Letting the model use tools",
    "core": true,
    "data": [
     [
      "data/ch3.js",
      "CH3"
     ]
    ],
    "id": "tools"
   },
   {
    "title": "Streaming answers",
    "core": true,
    "data": [
     [
      "data/ch3.js",
      "CH3"
     ]
    ],
    "id": "streaming"
   },
   {
    "title": "What a request costs",
    "core": true,
    "data": [
     [
      "data/ch3.js",
      "CH3"
     ]
    ],
    "id": "cost"
   },
   {
    "title": "Choosing what the model sees",
    "core": true,
    "data": [
     [
      "data/ch3.js",
      "CH3"
     ]
    ],
    "id": "context"
   }
  ]
 },
 {
  "title": "Backend for AI apps",
  "build": "URL shortener + rate limiter + job queue",
  "lessons": [
   {
    "title": "HTTP and API design",
    "core": true,
    "id": "http"
   },
   {
    "title": "Login and permission",
    "core": true,
    "id": "auth"
   },
   {
    "title": "Storing data safely",
    "core": true,
    "id": "transactions"
   },
   {
    "title": "Finding data fast",
    "core": true,
    "data": [
     [
      "data/ch4.js",
      "CH4"
     ]
    ],
    "id": "indexes"
   },
   {
    "title": "Caching with Redis",
    "core": true,
    "id": "redis"
   },
   {
    "title": "Rate limits, yours and theirs",
    "core": true,
    "id": "rate-limits"
   },
   {
    "title": "Slow work in the background",
    "core": true,
    "id": "queues"
   },
   {
    "title": "When things fail",
    "core": true,
    "id": "failures"
   },
   {
    "title": "Webhooks",
    "core": false,
    "id": "webhooks"
   },
   {
    "title": "Docker",
    "core": true,
    "id": "docker"
   },
   {
    "title": "Testing and shipping automatically",
    "core": true,
    "id": "ci-cd"
   },
   {
    "title": "Logs and metrics",
    "core": true,
    "id": "logs-metrics"
   },
   {
    "title": "Load balancing",
    "core": false,
    "id": "load-balancing"
   }
  ]
 },
 {
  "title": "RAG",
  "build": "Chat with your PDFs, with citations",
  "lessons": [
   {
    "title": "Why RAG exists: the whole pipeline",
    "core": true,
    "data": [
     [
      "data/ch5.js",
      "CH5"
     ]
    ],
    "id": "rag"
   },
   {
    "title": "Getting text out of documents",
    "core": true,
    "data": [
     [
      "data/ch5.js",
      "CH5"
     ]
    ],
    "id": "parsing"
   },
   {
    "title": "Chunking",
    "core": true,
    "data": [
     [
      "data/ch5.js",
      "CH5"
     ]
    ],
    "id": "chunking"
   },
   {
    "title": "Vector databases",
    "core": true,
    "data": [
     [
      "data/ch5.js",
      "CH5"
     ]
    ],
    "id": "vector-db"
   },
   {
    "title": "How vector search stays fast",
    "core": false,
    "id": "hnsw"
   },
   {
    "title": "Keyword plus meaning",
    "core": true,
    "data": [
     [
      "data/ch5.js",
      "CH5"
     ]
    ],
    "id": "hybrid"
   },
   {
    "title": "Reranking",
    "core": true,
    "data": [
     [
      "data/ch5.js",
      "CH5"
     ]
    ],
    "id": "reranking"
   },
   {
    "title": "Filtering by metadata",
    "core": true,
    "data": [
     [
      "data/ch5.js",
      "CH5"
     ]
    ],
    "id": "filters"
   },
   {
    "title": "Fixing bad questions",
    "core": false,
    "data": [
     [
      "data/ch5.js",
      "CH5"
     ]
    ],
    "id": "query-rewriting"
   },
   {
    "title": "Answers you can check",
    "core": true,
    "data": [
     [
      "data/ch5.js",
      "CH5"
     ]
    ],
    "id": "citations"
   },
   {
    "title": "Measuring retrieval",
    "core": true,
    "data": [
     [
      "data/ch5.js",
      "CH5"
     ]
    ],
    "id": "retrieval-metrics"
   },
   {
    "title": "Graph and agentic RAG",
    "core": false,
    "data": [
     [
      "data/ch5.js",
      "CH5"
     ]
    ],
    "id": "graph-rag"
   }
  ]
 },
 {
  "title": "Evals",
  "build": "A 50-question eval set for your RAG app",
  "lessons": [
   {
    "title": "Read your failures first",
    "core": true,
    "data": [
     [
      "data/ch6.js",
      "CH6"
     ]
    ],
    "id": "error-analysis"
   },
   {
    "title": "Using a model as the judge",
    "core": true,
    "data": [
     [
      "data/ch6.js",
      "CH6"
     ]
    ],
    "id": "llm-judge"
   },
   {
    "title": "Scoring a RAG answer",
    "core": true,
    "data": [
     [
      "data/ch6.js",
      "CH6"
     ]
    ],
    "id": "rag-scores"
   },
   {
    "title": "Tracing a request",
    "core": true,
    "data": [
     [
      "data/ch6.js",
      "CH6"
     ]
    ],
    "id": "tracing"
   },
   {
    "title": "Stopping old bugs returning",
    "core": true,
    "data": [
     [
      "data/ch6.js",
      "CH6"
     ]
    ],
    "id": "regressions"
   },
   {
    "title": "Learning from real users",
    "core": false,
    "data": [
     [
      "data/ch6.js",
      "CH6"
     ]
    ],
    "id": "online-evals"
   },
   {
    "title": "Quality against cost and speed",
    "core": true,
    "data": [
     [
      "data/ch6.js",
      "CH6"
     ]
    ],
    "id": "cost-quality"
   }
  ]
 },
 {
  "title": "Agents",
  "build": "An agent that books a meeting with a calendar tool",
  "lessons": [
   {
    "title": "The agent loop",
    "core": true,
    "data": [
     [
      "data/ch7.js",
      "CH7"
     ]
    ],
    "id": "agent-loop"
   },
   {
    "title": "Planning and self-checking",
    "core": true,
    "data": [
     [
      "data/ch7.js",
      "CH7"
     ]
    ],
    "id": "planning"
   },
   {
    "title": "Memory",
    "core": true,
    "data": [
     [
      "data/ch7.js",
      "CH7"
     ]
    ],
    "id": "memory"
   },
   {
    "title": "Long tasks in a small window",
    "core": true,
    "data": [
     [
      "data/ch7.js",
      "CH7"
     ]
    ],
    "id": "compaction"
   },
   {
    "title": "MCP",
    "core": true,
    "id": "mcp"
   },
   {
    "title": "Surviving a crash",
    "core": true,
    "data": [
     [
      "data/ch7.js",
      "CH7"
     ]
    ],
    "id": "checkpoints"
   },
   {
    "title": "Asking a human first",
    "core": true,
    "data": [
     [
      "data/ch7.js",
      "CH7"
     ]
    ],
    "id": "approval"
   },
   {
    "title": "Several agents together",
    "core": false,
    "data": [
     [
      "data/ch7.js",
      "CH7"
     ]
    ],
    "id": "multi-agent"
   },
   {
    "title": "Grading an agent",
    "core": true,
    "data": [
     [
      "data/ch7.js",
      "CH7"
     ]
    ],
    "id": "agent-evals"
   },
   {
    "title": "Choosing a framework, or none",
    "core": true,
    "id": "frameworks"
   },
   {
    "title": "Agents talking to agents",
    "core": false,
    "id": "a2a"
   },
   {
    "title": "Agents that use a screen",
    "core": false,
    "id": "computer-use"
   }
  ]
 },
 {
  "title": "Security",
  "build": "Attack your own agent, then guard it",
  "lessons": [
   {
    "title": "Prompt injection",
    "core": true,
    "data": [
     [
      "data/ch8.js",
      "CH8"
     ]
    ],
    "id": "prompt-injection"
   },
   {
    "title": "Jailbreaks and moderation",
    "core": true,
    "data": [
     [
      "data/ch8.js",
      "CH8"
     ]
    ],
    "id": "jailbreaks"
   },
   {
    "title": "Checks on the way in and out",
    "core": true,
    "id": "guardrails"
   },
   {
    "title": "Keeping private data private",
    "core": true,
    "id": "privacy"
   },
   {
    "title": "Limiting what an agent can do",
    "core": true,
    "id": "least-privilege"
   },
   {
    "title": "One customer never sees another's data",
    "core": true,
    "id": "tenants"
   },
   {
    "title": "Trusting outside data and servers",
    "core": false,
    "id": "supply-chain"
   },
   {
    "title": "Abuse and audit trails",
    "core": false,
    "id": "audit"
   },
   {
    "title": "Attacking your own system",
    "core": true,
    "data": [
     [
      "data/ch8.js",
      "CH8"
     ]
    ],
    "id": "red-team"
   }
  ]
 },
 {
  "title": "Production",
  "build": "Mini LLM gateway: router + cache + fallback",
  "lessons": [
   {
    "title": "One front door for every model",
    "core": true,
    "data": [
     [
      "data/ch9.js",
      "CH9"
     ]
    ],
    "id": "gateway"
   },
   {
    "title": "Semantic caching",
    "core": false,
    "data": [
     [
      "data/ch9.js",
      "CH9"
     ]
    ],
    "id": "semantic-cache"
   },
   {
    "title": "Fast for one, fast for many",
    "core": true,
    "data": [
     [
      "data/ch9.js",
      "CH9"
     ]
    ],
    "id": "throughput"
   },
   {
    "title": "Long-running agent jobs",
    "core": true,
    "data": [
     [
      "data/ch9.js",
      "CH9"
     ]
    ],
    "id": "agent-jobs"
   },
   {
    "title": "Batch inference",
    "core": false,
    "data": [
     [
      "data/ch9.js",
      "CH9"
     ]
    ],
    "id": "batch"
   },
   {
    "title": "Watching and cutting cost",
    "core": true,
    "data": [
     [
      "data/ch9.js",
      "CH9"
     ]
    ],
    "id": "cost-control"
   },
   {
    "title": "Releasing a change safely",
    "core": true,
    "data": [
     [
      "data/ch9.js",
      "CH9"
     ]
    ],
    "id": "releases"
   },
   {
    "title": "Noticing slow decay",
    "core": false,
    "data": [
     [
      "data/ch9.js",
      "CH9"
     ]
    ],
    "id": "drift"
   },
   {
    "title": "Running in several regions",
    "core": false,
    "data": [
     [
      "data/ch9.js",
      "CH9"
     ]
    ],
    "id": "regions"
   }
  ]
 },
 {
  "title": "Running your own models",
  "build": "Serve an open model and measure cost per 1,000 requests",
  "lessons": [
   {
    "title": "Prompt, RAG or fine-tune?",
    "core": true,
    "data": [
     [
      "data/ch10.js",
      "CH10"
     ]
    ],
    "id": "fine-tune-or-not"
   },
   {
    "title": "LoRA",
    "core": true,
    "data": [
     [
      "data/ch10.js",
      "CH10"
     ]
    ],
    "id": "lora"
   },
   {
    "title": "Distillation",
    "core": false,
    "data": [
     [
      "data/ch10.js",
      "CH10"
     ]
    ],
    "id": "distillation"
   },
   {
    "title": "Shrinking a model",
    "core": true,
    "data": [
     [
      "data/ch10.js",
      "CH10"
     ]
    ],
    "id": "quantization"
   },
   {
    "title": "Rent or run it yourself",
    "core": true,
    "data": [
     [
      "data/ch10.js",
      "CH10"
     ]
    ],
    "id": "self-hosting"
   },
   {
    "title": "Serving many people at once",
    "core": true,
    "data": [
     [
      "data/ch10.js",
      "CH10"
     ]
    ],
    "id": "serving"
   },
   {
    "title": "Speculative decoding",
    "core": false,
    "data": [
     [
      "data/ch10.js",
      "CH10"
     ]
    ],
    "id": "speculative"
   },
   {
    "title": "Scaling to zero and back",
    "core": false,
    "data": [
     [
      "data/ch10.js",
      "CH10"
     ]
    ],
    "id": "scaling"
   }
  ]
 }
]
