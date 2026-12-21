// One Node process runs your JavaScript on one thread, so it can fill one core.
// cluster starts a copy of this same file for every core, all behind one port.
import cluster from "node:cluster";
import http from "node:http";
import { availableParallelism } from "node:os";

if (cluster.isPrimary) {
  // The primary serves nobody. It starts the workers and watches them.
  const cores = availableParallelism();
  for (let i = 0; i < cores; i++) cluster.fork();

  // A worker died: start another. The rest keep answering meanwhile.
  cluster.on("exit", (worker, code) => {
    console.log(`worker ${worker.process.pid} stopped (${code})`);
    setTimeout(() => cluster.fork(), 1000); // a pause, so a broken start cannot spin
  });
} else {
  // Every worker runs this part, in its own process with its own memory.
  http
    .createServer((req, res) => res.end(`Answered by process ${process.pid}\n`))
    .listen(3000);
}
