# ADR 0001: Plain HTML and CSS, no framework

Date: 2026-12-22 · Status: accepted

## Context

The site has two or three pages (home, CV, 404) that change a few times a year. It must be fast,
accessible and easy to keep secure (OWASP A03 supply chain). SWEBOK KA 4 asks for low complexity
and few dependencies.

## Decision

Hand-written HTML and CSS in `site/`, no JavaScript and no static site generator. Node is used only
for dev tools (Prettier, html-validate, Stylelint) and the `node:test` checks, pinned in
`package-lock.json` and never shipped.

## Consequences

- No runtime dependencies and nothing to build: `site/` is what gets served.
- The page header is repeated per page; acceptable at this size. Revisit (Eleventy or similar) if the
  site grows past a handful of pages or the CV needs to be generated from data.
- Prettier owns formatting, so html-validate's `doctype-style` and `void-style` rules are off.
