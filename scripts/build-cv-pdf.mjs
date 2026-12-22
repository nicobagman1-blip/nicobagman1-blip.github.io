// Prints site/cv/ to site/cv/nico-bagman-cv.pdf with headless Edge (or Chrome via EDGE_PATH),
// served from a throwaway local server, then records the hash of the sources it was made from.
import { execFile } from "node:child_process";
import {
  existsSync,
  mkdtempSync,
  readFileSync,
  statSync,
  rmSync,
  writeFileSync,
} from "node:fs";
import { createServer } from "node:http";
import { tmpdir } from "node:os";
import { extname, join, normalize } from "node:path";
import { promisify } from "node:util";
import { HASH_PATH, PDF_PATH, SITE, sourcesHash } from "./cv-pdf-sources.mjs";

const TYPES = {
  ".html": "text/html; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".svg": "image/svg+xml",
};

function findBrowser() {
  const candidates = [
    process.env.EDGE_PATH,
    "C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe",
    "C:/Program Files/Microsoft/Edge/Application/msedge.exe",
  ].filter(Boolean);
  const found = candidates.find((path) => existsSync(path));
  if (!found) {
    throw new Error("Edge not found; set EDGE_PATH to Edge or Chrome.");
  }
  return found;
}

// Serves only files inside site/, read-only, on the loopback interface.
function serveSite() {
  const server = createServer((req, res) => {
    // Any bad request (malformed URL, directory, outside site/) gets a 404, never a crash.
    try {
      let path = decodeURIComponent(new URL(req.url, "http://x").pathname);
      if (path.endsWith("/")) path += "index.html";
      const file = normalize(join(SITE, path));
      // SITE ends with a separator, so this also rejects siblings like site-old/.
      if (!file.startsWith(normalize(SITE)) || !statSync(file).isFile()) {
        throw new Error("not servable");
      }
      const body = readFileSync(file);
      res.writeHead(200, {
        "Content-Type": TYPES[extname(file)] ?? "application/octet-stream",
      });
      res.end(body);
    } catch {
      res.writeHead(404).end();
    }
  });
  return new Promise((resolve) =>
    server.listen(0, "127.0.0.1", () => resolve(server)),
  );
}

const browser = findBrowser();
const server = await serveSite();
const profile = mkdtempSync(join(tmpdir(), "cv-pdf-"));
try {
  const url = `http://127.0.0.1:${server.address().port}/cv/`;
  await promisify(execFile)(browser, [
    "--headless",
    "--disable-gpu",
    "--no-first-run",
    "--no-pdf-header-footer",
    `--user-data-dir=${profile}`,
    `--print-to-pdf=${PDF_PATH}`,
    url,
  ]);
  writeFileSync(HASH_PATH, `${sourcesHash()}\n`);
  console.log(`Wrote ${PDF_PATH}`);
} finally {
  server.close();
  rmSync(profile, { recursive: true, force: true });
}
