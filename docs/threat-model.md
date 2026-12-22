# Threat model

Scope: a static personal site with personal data (name, city, email, CV). No accounts, no server
code, no uploads. Reviewed 2026-12-22.

| Threat                                        | Mitigation                                                                                                                                   |
| --------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------- |
| Scrapers harvest personal data (A06)          | Only name, city, email and profile links are public. No phone, home address or birthdate; a test checks for phone numbers and birthdates.    |
| Stale or leaky CV PDF (A06)                   | The PDF is printed from the page (ADR 0004); a hash test fails if it is out of date. Its metadata holds only the title and browser version.  |
| Visitors tracked by third parties (A02, GDPR) | No third-party resources or cookies (ADR 0003), enforced by CSP and tests.                                                                   |
| Injected or tampered scripts (A03, A05, A08)  | No JavaScript; CSP `default-src 'none'`; dev tools pinned with a lockfile and never deployed; Actions pinned to SHAs.                        |
| Repo or deploy hijack (A01, A07)              | 2FA on the GitHub account; CI has `contents: read`; only the deploy job gets `pages: write`; only `main` may deploy; changes go through PRs. |
| Secrets committed (A04)                       | The site needs no secrets; staged files are checked before each commit; secret scanning and push protection on.                              |
| Clickjacking / framing                        | Not mitigable on Pages (no headers); low impact as the site has no actions (ADR 0002).                                                       |
