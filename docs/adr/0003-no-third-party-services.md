# ADR 0003: No third-party services, cookies or JavaScript

Date: 2026-12-22 · Status: accepted

## Context

The site is about a private person in the EU. Third-party fonts, analytics, embeds and forms send
visitors' data to other companies (GDPR) and add supply-chain and injection risk (OWASP A03, A05).

## Decision

- No contact form, analytics, embeds, CDNs or web fonts: system fonts only.
- No cookies and no JavaScript, so no consent banner is needed.
- The CSP is `default-src 'none'` with only same-origin styles and images allowed.
- Tests fail if a page loads anything from another origin or contains a `<script>`.

## Consequences

- Contact goes through LinkedIn and a `mailto:` link; some spam to that address is expected.
- Visitor counts are unavailable. GoatCounter (cookieless) is the candidate if they are ever wanted;
  that needs a new ADR and a CSP change.
