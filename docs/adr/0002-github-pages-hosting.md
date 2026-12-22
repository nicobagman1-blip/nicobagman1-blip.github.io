# ADR 0002: Host on GitHub Pages

Date: 2026-12-22 · Status: accepted

## Context

The site is static. Hosting should be free, use HTTPS, and live next to the code.

## Decision

GitHub Pages at `https://nicobagman1-blip.github.io`, from this repository, deployed by the GitHub
Actions workflow `.github/workflows/pages.yml`, which publishes only `site/`. A custom domain can be added later without changes
to the site.

## Consequences

- Free Pages needs a public repository. The repo stays private until the content is ready; making
  it public and turning on Pages is the owner's decision (step 3).
- Pages cannot set HTTP response headers. The Content-Security-Policy and referrer policy are set
  with `<meta>` tags instead; `frame-ancestors`/`X-Frame-Options` cannot be set that way. Accepted:
  the site has no forms or actions to clickjack. `github.io` is on the HSTS preload list.
