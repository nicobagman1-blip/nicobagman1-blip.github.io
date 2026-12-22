# Changelog

All notable changes are listed here. Versions follow [Semantic Versioning](https://semver.org/).

## [Unreleased]

## [1.0.1] - 2026-12-22

### Added

- CV: the small-business website, an in-progress client project, as in the master CV. PDF rebuilt.

## [1.0.0] - 2026-12-22

### Added

- The real CV on `/cv/`: profile, education, projects, work experience, positions of trust,
  skills, languages, courses and certificates, hobbies. Its PDF fits on two A4 pages.
- Deploy workflow: every merge to `main` publishes `site/` to GitHub Pages.
- A test fails if placeholder or unfinished text (`[Add: ...]`, `[tailor: ...]`) is on the CV.

### Changed

- The home page's "About me" mentions web apps in Java and Spring Boot as well as desktop apps.

## [0.1.0] - 2026-12-22

### Added

- CV page at `/cv/` with placeholder sections, linked from the home page as "View my CV".
- A4 print stylesheet and a "Download PDF" link to a PDF printed from the CV page
  (`npm run build:pdf`, ADR 0004); a test fails if the PDF is out of date.
- Home page with name, headline, location, about text and links to LinkedIn, GitHub and email.
- 404 page, favicon, light and dark colour schemes.
- Checks: Prettier, html-validate, Stylelint and `node:test` tests, run in CI on every PR.
- ADRs 0001–0003 and a threat model.
