# nicobagman1-blip.github.io

The personal website and online CV of Nico Bågman, a Computer Science student at the University of
Eastern Finland. It exists so employers can find out who I am and how to reach me.

Plain HTML and CSS in [`site/`](site/), no JavaScript, no third-party services. Decisions are in
[`docs/adr/`](docs/adr/), risks in [`docs/threat-model.md`](docs/threat-model.md).

## Run it locally

Needs Node 24 or later (dev tools only) and Python 3 (preview server).

```powershell
npm ci
npm run serve
```

Then open <http://localhost:8000>; the CV is at <http://localhost:8000/cv/>.

## Update the CV PDF

After changing `site/cv/index.html` or the CSS, rebuild the PDF (needs Microsoft Edge, or set
`EDGE_PATH` to Edge or Chrome) and commit it; a test fails until you do:

```powershell
npm run build:pdf
```

## Test

```powershell
npm run check
```

This runs the formatter check, the HTML and CSS linters and the tests. `npm run format` fixes
formatting. CI runs the same on every pull request.

## Deploy and roll back

The site is live at <https://nicobagman1-blip.github.io>. Every merge to `main` runs
[`.github/workflows/pages.yml`](.github/workflows/pages.yml): it runs `npm run check` again, then
publishes `site/` to GitHub Pages. Nothing else is deployed. Repo settings: Pages source is
"GitHub Actions", and only `main` may deploy to the `github-pages` environment.

To redeploy without a change: Actions → "Deploy to GitHub Pages" → "Run workflow" on `main`.

To roll back:

1. Usual way: revert the bad merge commit on a branch (`git revert -m 1 <merge sha>`), open a PR
   and merge it. The revert deploys like any other change.
2. Quick way, while the revert is under review: open the last good run of "Deploy to GitHub Pages"
   in the Actions tab and choose "Re-run all jobs". It rebuilds and redeploys that commit. The next
   merge to `main` deploys `main` again, so still merge the revert.

Releases are tagged on `main` (`v1.0.0`, ...) with an entry in [CHANGELOG.md](CHANGELOG.md).
To update the CV, edit `site/cv/index.html`, run `npm run build:pdf` and commit the PDF and
`scripts/cv-pdf.sha256` with it.

## License

[MIT](LICENSE)
