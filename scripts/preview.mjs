import { createReadStream, existsSync, statSync } from "node:fs";
import { createServer } from "node:http";
import { extname, join, resolve, sep } from "node:path";

const OUT_DIR = resolve(process.cwd(), "out");
const portArg = process.argv.indexOf("--port");
const PORT = Number(portArg !== -1 ? process.argv[portArg + 1] : process.env.PORT || 3000);
const HOST = "127.0.0.1";

const MIME = {
  ".html": "text/html; charset=utf-8",
  ".js": "application/javascript; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".webmanifest": "application/manifest+json; charset=utf-8",
  ".svg": "image/svg+xml",
  ".webp": "image/webp",
  ".png": "image/png",
  ".woff2": "font/woff2",
  ".woff": "font/woff",
  ".txt": "text/plain; charset=utf-8",
  ".ico": "image/x-icon",
};

const server = createServer((req, res) => {
  const url = new URL(req.url || "/", `http://${HOST}:${PORT}`);
  const decoded = decodeURIComponent(url.pathname);
  const rel = decoded.replace(/^\/+/, "");
  const candidate = resolve(OUT_DIR, rel);

  if (candidate !== OUT_DIR && !candidate.startsWith(OUT_DIR + sep)) {
    res.writeHead(403).end("Forbidden");
    return;
  }

  let target = candidate;
  if (existsSync(target) && statSync(target).isDirectory()) {
    if (!decoded.endsWith("/")) {
      res.writeHead(301, { Location: `${decoded}/${url.search}` }).end();
      return;
    }
    target = join(target, "index.html");
  }

  if (!existsSync(target) || !statSync(target).isFile()) {
    res.writeHead(404, { "Content-Type": "text/plain; charset=utf-8" }).end("Not Found");
    return;
  }

  res.writeHead(200, { "Content-Type": MIME[extname(target)] || "application/octet-stream" });
  createReadStream(target).pipe(res);
});

server.listen(PORT, HOST, () => {
  console.log(`Serving out/ at http://${HOST}:${PORT}/`);
});
