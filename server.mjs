import { createServer } from "node:http";
import { readFile } from "node:fs/promises";
import { extname, join, normalize } from "node:path";
import { fileURLToPath } from "node:url";
import analyzeHandler from "./api/analyze.js";

const __dirname = fileURLToPath(new URL(".", import.meta.url));
const port = process.env.PORT || 4173;

const contentTypes = {
  ".html": "text/html; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".svg": "image/svg+xml"
};

function send(res, status, body, type = "text/plain; charset=utf-8") {
  res.writeHead(status, { "Content-Type": type });
  res.end(body);
}

createServer(async (req, res) => {
  try {
    const url = new URL(req.url, `http://${req.headers.host}`);

    if (url.pathname === "/api/analyze") {
      return analyzeHandler(req, res);
    }

    const requestedPath = url.pathname === "/" ? "/index.html" : url.pathname;
    const safePath = normalize(requestedPath).replace(/^(\.\.[/\\])+/, "");
    const filePath = join(__dirname, safePath);

    if (!filePath.startsWith(__dirname)) {
      return send(res, 403, "Forbidden");
    }

    const body = await readFile(filePath);
    send(res, 200, body, contentTypes[extname(filePath)] || "application/octet-stream");
  } catch (error) {
    if (error.code === "ENOENT") {
      send(res, 404, "Not found");
    } else {
      send(res, 500, "Server error");
    }
  }
}).listen(port, "127.0.0.1", () => {
  console.log(`CPT Compass AI running at http://localhost:${port}`);
});
