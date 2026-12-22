# Changelog

All notable changes are listed here. Versions follow [Semantic Versioning](https://semver.org/).

## [Unreleased]

### Added

- CV page at `/cv/` with placeholder sections, linked from the home page as "View my CV".
- A4 print stylesheet and a "Download PDF" link to a PDF printed from the CV page
  (`npm run build:pdf`, ADR 0004); a test fails if the PDF is out of date.
- Home page with name, headline, location, about text and links to LinkedIn, GitHub and email.
- 404 page, favicon, light and dark colour schemes.
- Checks: Prettier, html-validate, Stylelint and `node:test` tests, run in CI on every PR.
- ADRs 0001–0003 and a threat model.
