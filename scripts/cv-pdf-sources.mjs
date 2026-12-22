// The files the CV PDF is printed from, and a hash of them. The build script stores the hash next
// to the PDF; a test recomputes it, so a CV change without a new PDF fails the build.
import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";

export const SITE = fileURLToPath(new URL("../site/", import.meta.url));
export const PDF_PATH = fileURLToPath(
  new URL("../site/cv/nico-bagman-cv.pdf", import.meta.url),
);
export const HASH_PATH = fileURLToPath(
  new URL("./cv-pdf.sha256", import.meta.url),
);
export const SOURCES = ["cv/index.html", "css/style.css", "css/print.css"];

export function sourcesHash() {
  const hash = createHash("sha256");
  for (const source of SOURCES) {
    // Line endings are normalised so a Windows checkout and CI agree.
    const text = readFileSync(SITE + source, "utf8").replace(/\r\n/g, "\n");
    hash.update(`${source}\n${text}\n`);
  }
  return hash.digest("hex");
}
