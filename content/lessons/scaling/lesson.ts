import type { Lesson } from "../types";

export const lesson: Lesson = {
  slug: "scaling",
  tag: "Threads and scaling",
  title: "Why a bigger server doesn’t speed up Node",
  summary: "You pay for 8 cores and Node uses one. What vertical scaling is, how Go and Rust run on every core, and how a Node cluster catches up.",
  side: "DevOps",
  shelf: "scaling",
  date: "2026-12-22",
  bloom: "scribble",
  file: "cluster.mjs",
  source: {
    before: "The full list of cluster events and options is in",
    label: "the Node.js cluster docs",
    href: "https://nodejs.org/api/cluster.html",
    after: ".",
  },
  theory: [
    {
      title: "Two ways to grow",
      text: [
        "Your app is slow because too many people are using it. Vertical scaling means moving it to a bigger machine: more CPU cores, more memory. Horizontal scaling means adding more machines and sharing the visitors between them.",
        "Vertical is the simpler one. There is still one server, one address and nothing to coordinate. But there is a largest machine you can buy, and if it goes down, everything goes down. It also hides a trap: a bigger machine only helps if your program can use what you bought.",
        "Buying more does not mean running better. Say you move a Node app from 4 cores and 4 GB of RAM to 32 cores and 64 GB. The bill grows a lot, but your JavaScript still runs on one thread. It keeps about one core busy while most of the other 31 sit idle, so a heavy request takes about as long as before. The extra RAM only helps if you were running out of it.",
      ],
    },
    {
      title: "Cores, processes and threads",
      text: [
        "A core is the part of the CPU that does the work, one thing at a time. Eight cores can do eight things at the same moment.",
        "A process is a running program with its own private memory. A thread is a line of work inside a process. Every process has at least one, and threads in the same process share its memory. The operating system decides which thread runs on which core.",
        "So one busy thread can fill one core and no more. To use eight cores, you need at least eight threads with work to do.",
      ],
    },
    {
      title: "Taking turns is not running in parallel",
      text: [
        "Think of a kitchen. One cook who starts the rice, chops while it boils, then checks the oven is handling many dishes at once. That is concurrency. Two cooks chopping at the same moment is parallelism.",
        "Node is the one very organised cook. Go and Rust can put a cook at every counter.",
      ],
    },
    {
      title: "What Node does with one thread",
      text: [
        "Node runs your JavaScript on a single thread, driven by the event loop. When a request needs the database, Node sends the query and moves on to the next request. It comes back when the answer arrives. Most web servers spend their time waiting, so one thread can look after thousands of open connections.",
        "The trouble starts with work that needs the CPU: resizing an image, hashing in a loop, parsing a huge file. Nothing else runs until it finishes, so one heavy request makes everybody wait.",
        "Node does keep a few helper threads, four by default, for file access, some crypto and compression. They do not run your JavaScript. On an 8-core server, a plain Node app still leaves most of the CPU idle.",
      ],
    },
    {
      title: "How Go and Rust use every core",
      text: [
        "In Go you write go before a function call and it runs as a goroutine, a very light thread that starts with about 2 KB of memory. Go’s own scheduler spreads thousands of them over a few real threads, enough to keep every core busy.",
        "In Rust you can start real operating system threads, or use a runtime such as Tokio, which spreads many small tasks over one thread per core by default. Shared memory is where threads usually go wrong, when two of them change the same value at once. Safe Rust refuses to compile that kind of mistake.",
        "In both, one process uses the whole machine. Buy more cores and the same program can use them.",
      ],
      table: {
        caption: "How each one runs your code",
        head: ["Language", "Your code runs on", "To use every core", "Memory"],
        rows: [
          ["Node.js", "One thread per process", "Start more processes with cluster", "Separate in each process"],
          ["Go", "Goroutines over many threads", "Nothing to add, it is the default", "Shared, guarded by channels or locks"],
          ["Rust", "Threads, or tasks on a runtime", "Start threads or use Tokio", "Shared, checked by the compiler"],
        ],
      },
    },
    {
      title: "How a Node cluster works",
      text: [
        "If one process fills one core, run one process per core. Node has this built in, and it is called cluster.",
        "The first process is the primary. It does not answer visitors. It forks, which means it starts copies of your app called workers, usually one for each core. All the workers listen on the same port. On Linux and macOS the primary accepts each connection and hands them out in turn. If a worker crashes, the primary can fork a new one while the others keep going.",
        "With pm2 you get the same thing without writing any of it: pm2 start server.js -i max starts one worker per core.",
      ],
    },
    {
      title: "What a cluster does not fix",
      text: [
        "One request does not get faster. A job that takes two seconds still takes two seconds. You can only run more of them at once. To move one heavy job off the main thread, use worker threads.",
        "Workers share nothing. If a visitor logs in through worker 1 and the session is in its memory, worker 2 has never heard of them. Keep sessions, caches and counters in Redis or a database. Each worker also needs its own memory, so eight workers need roughly eight times as much.",
        "When the biggest sensible machine is full, or you cannot afford for one machine to fail, go horizontal: several servers behind a load balancer. An app that already runs well as a cluster is most of the way there, because its workers never relied on shared memory.",
      ],
    },
    {
      title: "If JavaScript has one thread, how does it do async work?",
      text: [
        "It runs one thing at a time, but it does not do the waiting itself. Sync code runs straight away on the call stack, and everything else waits for it. Async work, such as a timer or a network request, is handed to the browser or to Node. They wait in the background while your one thread carries on.",
        "When the wait is over, your callback joins a queue. The event loop has one job: when the call stack is empty, take the next callback and run it. Promise callbacks have a queue of their own, which is always emptied first.",
        "So async does not make your code run in parallel. It stops your code from standing still.",
      ],
      show: "event-loop",
    },
  ],
  steps: [
    {
      title: "Ask which process this is",
      text: "The same file runs in every process. isPrimary is true only in the first one, the one you started yourself.",
      from: "if (cluster.isPrimary) {",
      to: "// The primary serves nobody.",
      key: "if (cluster.isPrimary) {",
    },
    {
      title: "Fork one worker per core",
      text: "availableParallelism says how many threads this machine can really run at once. Each fork starts a complete new Node process.",
      from: "const cores = availableParallelism();",
      to: "cluster.fork();",
      key: "cluster.fork();",
    },
    {
      title: "Replace a worker that dies",
      text: "The primary hears about every exit and forks again. The other workers never stop answering.",
      from: "// A worker died",
      to: "setTimeout(() => cluster.fork(), 1000);",
      key: "setTimeout(() => cluster.fork(), 1000);",
    },
    {
      title: "Let every worker share the port",
      text: "Two programs normally cannot listen on port 3000 together. Workers can, because the primary owns the port. Open the page from a few tabs and the process number can change.",
      from: "// Every worker runs this part",
      to: ".listen(3000);",
      key: ".listen(3000);",
    },
  ],
  takeaways: [
    { title: "Cores only help if you use them", text: "Before paying for a bigger server, check how many cores your app keeps busy. One plain Node process fills about one." },
    { title: "Waiting is cheap, computing is not", text: "Node handles thousands of waiting requests well. CPU-heavy work is what needs a cluster, worker threads, or a language like Go or Rust." },
    { title: "Keep nothing in one worker", text: "Put sessions and caches in Redis or a database. Then adding workers, or whole servers, changes nothing in your code." },
  ],
};
