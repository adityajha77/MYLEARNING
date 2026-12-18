// Renders the forest still to public/canopy.webp. Run: node tools/render/server.mjs,
// open http://localhost:3222 and wait for "saved".
import { createServer } from "node:http";
import { readFile, writeFile } from "node:fs/promises";
import path from "node:path";

const root = path.resolve(import.meta.dirname, "../..");
const OUT = new Set(["canopy.webp"]);
const files = {
  "/": ["tools/render/index.html", "text/html"],
  "/forest.js": ["tools/render/forest.js", "text/javascript"],
  "/three.module.js": ["node_modules/three/build/three.module.js", "text/javascript"],
  "/three.core.js": ["node_modules/three/build/three.core.js", "text/javascript"],
};
createServer(async (req, res) => {
  if (req.method === "POST") {
    const name = req.url.slice(1);
    if (!OUT.has(name)) return res.writeHead(404).end();
    const chunks = [];
    for await (const c of req) chunks.push(c);
    await writeFile(path.join(root, "public", name), Buffer.concat(chunks));
    return res.end("saved");
  }
  const f = files[req.url.split("?")[0]];
  if (!f) return res.writeHead(404).end();
  res.writeHead(200, { "content-type": f[1], "cache-control": "no-store" });
  res.end(await readFile(path.join(root, f[0])));
}).listen(3222, "127.0.0.1");
