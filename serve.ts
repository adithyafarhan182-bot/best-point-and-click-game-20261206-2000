// serve.ts — a tiny static server for playing the game locally.
// `node serve.ts` then open http://localhost:8080 (PORT overrides).
// It serves only files under game/, refuses to climb out of it, and
// answers 404 for anything else. Standard library only.

import { createServer } from "node:http";
import { readFile } from "node:fs/promises";
import { extname, join, normalize } from "node:path";
import { dirname } from "node:path";
import { fileURLToPath } from "node:url";

const gameDir = join(dirname(fileURLToPath(import.meta.url)), "game");
const port = Number(process.env.PORT ?? 8080);

const MIME: Record<string, string> = {
  ".html": "text/html; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".mjs": "text/javascript; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".svg": "image/svg+xml",
};

const server = createServer(async (request, response) => {
  try {
    const url = new URL(request.url ?? "/", "http://localhost");
    const wanted = url.pathname === "/" ? "/index.html" : decodeURIComponent(url.pathname);
    const safePath = normalize(wanted).replace(/^(\.\.[/\\])+/, "");
    const filePath = join(gameDir, safePath);
    if (!filePath.startsWith(gameDir)) throw new Error("outside game/");
    const body = await readFile(filePath);
    response.writeHead(200, {
      "content-type": MIME[extname(filePath)] ?? "application/octet-stream",
      "cache-control": "no-store",
    });
    response.end(body);
  } catch {
    response.writeHead(404, { "content-type": "text/plain; charset=utf-8" });
    response.end("Not in Lantern Cove. Try / for the game.\n");
  }
});

server.listen(port, "127.0.0.1", () => {
  console.log(`The Keeper's Last Light is lit at http://localhost:${port}/`);
  console.log("Staged story moments for screenshots: /?shot=1 .. /?shot=4");
});
