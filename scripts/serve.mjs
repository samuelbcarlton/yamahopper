import { createServer } from "node:http";
import { readdir, readFile } from "node:fs/promises";
import { extname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { once } from "node:events";

const root = fileURLToPath(new URL("../dist/", import.meta.url));
const types = {
  ".html": "text/html; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".woff2": "font/woff2",
  ".webp": "image/webp",
  ".glb": "model/gltf-binary",
  ".txt": "text/plain; charset=utf-8",
};

export async function serve(port) {
  const files = new Map();
  for (const item of await readdir(root, { recursive: true, withFileTypes: true })) {
    if (!item.isFile()) continue;
    const path = join(item.parentPath, item.name);
    files.set("/" + path.slice(root.length).replaceAll("\\", "/"), path);
  }
  const server = createServer(async (req, res) => {
    const key = req.url.split("?")[0];
    const path = files.get(key === "/" ? "/index.html" : key);
    if (!path || !["GET", "HEAD"].includes(req.method)) return res.writeHead(404).end();
    try {
      const body = await readFile(path);
      res.writeHead(200, {
        "Content-Type": types[extname(path)] || "application/octet-stream",
        "Cache-Control": "no-store",
        "X-Content-Type-Options": "nosniff",
      });
      res.end(body);
    } catch {
      res.writeHead(404).end();
    }
  });
  server.listen(port, "127.0.0.1");
  await once(server, "listening");
  return server;
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const server = await serve(Number(process.env.PORT ?? 4173));
  console.log("Yamahopper at http://127.0.0.1:" + server.address().port + "/");
}
