# ADR 0004: CV PDF printed from the page and committed

Date: 2026-12-22 · Status: accepted

## Context

Employers want a PDF CV. The site runs no JavaScript (ADR 0003), so a `window.print()` button is
out, and a separate PDF source would drift from the HTML CV.

## Decision

- `site/cv/index.html` is the single source; `site/css/print.css` lays it out for A4.
- `npm run build:pdf` serves `site/` on a throwaway loopback server and prints `/cv/` with headless
  Edge to `site/cv/nico-bagman-cv.pdf`, which is committed and linked as "Download PDF".
- The script also writes `scripts/cv-pdf.sha256`, a hash of the CV page and both stylesheets
  (line endings normalised). A test fails when that hash no longer matches, so the PDF can't go
  stale. A hash is used instead of file dates because git checkouts don't keep dates.

## Consequences

- CI needs no browser; only the author's machine does (Edge on Windows, or `EDGE_PATH`).
- Any change to the CV or the styles needs `npm run build:pdf` and a commit of the new PDF.
- The PDF's metadata holds the page title and the browser's user-agent string; nothing private.
