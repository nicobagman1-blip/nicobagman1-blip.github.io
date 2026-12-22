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

Not deployed yet. Once GitHub Pages is turned on, every merge to `main` publishes `site/`.
To roll back, revert the bad merge commit on a branch, open a PR and merge it; the revert deploys
like any other change.

## License

[MIT](LICENSE)
