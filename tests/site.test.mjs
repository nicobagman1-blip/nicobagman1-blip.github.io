// Checks the built site against the acceptance criteria. No dependencies: node:test and regexes
// are enough for a few hand-written static pages.
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync, readdirSync, existsSync, statSync } from "node:fs";
import { join, relative, sep } from "node:path";
import { fileURLToPath } from "node:url";
import {
  HASH_PATH,
  PDF_PATH,
  sourcesHash,
} from "../scripts/cv-pdf-sources.mjs";

const SITE = fileURLToPath(new URL("../site/", import.meta.url));

function listFiles(dir) {
  return readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
    const full = join(dir, entry.name);
    return entry.isDirectory() ? listFiles(full) : [full];
  });
}

const files = listFiles(SITE);
const htmlFiles = files.filter((f) => f.endsWith(".html"));
const cssFiles = files.filter((f) => f.endsWith(".css"));
const textFiles = files.filter((f) => /\.(html|css|svg|txt)$/.test(f));
const read = (f) => readFileSync(f, "utf8");
const name = (f) => relative(SITE, f).split(sep).join("/");
const home = read(join(SITE, "index.html"));
const cv = read(join(SITE, "cv", "index.html"));

function attrValues(html, attr) {
  return [...html.matchAll(new RegExp(`\\s${attr}="([^"]*)"`, "g"))].map(
    (m) => m[1],
  );
}

const isExternal = (url) => /^(https?:)?\/\//i.test(url);

test("site has a home page, a CV page and a 404 page", () => {
  assert.ok(existsSync(join(SITE, "index.html")));
  assert.ok(existsSync(join(SITE, "cv", "index.html")));
  assert.ok(existsSync(join(SITE, "404.html")));
});

for (const file of htmlFiles) {
  const html = read(file);

  test(`${name(file)}: has language, title, viewport and security meta tags`, () => {
    assert.match(html, /<html lang="en">/);
    assert.match(html, /<title>[^<]+<\/title>/);
    assert.match(html, /<meta name="viewport"/);
    assert.match(
      html,
      /http-equiv="Content-Security-Policy"\s+content="default-src 'none';/,
    );
    assert.match(html, /<meta name="referrer"/);
  });

  test(`${name(file)}: runs no JavaScript`, () => {
    assert.doesNotMatch(html, /<script/i);
    assert.doesNotMatch(html, /\son[a-z]+=/i, "no inline event handlers");
    assert.doesNotMatch(html, /javascript:/i);
  });

  test(`${name(file)}: loads nothing from other sites`, () => {
    const loaded = [
      ...attrValues(html, "src"),
      ...[...html.matchAll(/<link[^>]*\shref="([^"]*)"/g)].map((m) => m[1]),
    ];
    assert.deepEqual(loaded.filter(isExternal), []);
  });

  test(`${name(file)}: every internal link and resource exists`, () => {
    const internal = [...attrValues(html, "href"), ...attrValues(html, "src")]
      .filter((url) => url.startsWith("/"))
      .map((url) => url.split(/[?#]/)[0]);
    for (const url of internal) {
      const target = join(SITE, url.endsWith("/") ? `${url}index.html` : url);
      assert.ok(
        existsSync(target) && statSync(target).isFile(),
        `${url} has no file`,
      );
    }
  });

  test(`${name(file)}: external links use HTTPS`, () => {
    const insecure = attrValues(html, "href").filter((u) => /^http:/i.test(u));
    assert.deepEqual(insecure, []);
  });
}

for (const file of cssFiles) {
  test(`${name(file)}: loads nothing from other sites`, () => {
    const css = read(file);
    assert.doesNotMatch(css, /@import/);
    const urls = [...css.matchAll(/url\(\s*["']?([^"')]+)/g)].map((m) => m[1]);
    assert.deepEqual(urls.filter(isExternal), []);
  });
}

test("home page shows name, headline and location", () => {
  assert.match(home, /<h1>Nico Bågman<\/h1>/);
  assert.match(home, /University of Eastern Finland/);
  assert.match(home, /Kuopio, Finland/);
});

test("home page links to LinkedIn, GitHub and email", () => {
  const hrefs = attrValues(home, "href");
  assert.ok(
    hrefs.includes("https://www.linkedin.com/in/nico-b%C3%A5gman-2733a0396/"),
  );
  assert.ok(hrefs.includes("https://github.com/nicobagman1-blip"));
  assert.ok(hrefs.includes("mailto:nicobo.dev@gmail.com"));
});

const phone =
  /(\+\d{1,3}[\s-]?\d{2,3}[\s-]?\d{3,})|(\b0\d{1,2}[\s-]\d{3}[\s-]?\d{3,4}\b)/;
const birth = /\b(born|syntynyt|date of birth|birthday)\b/i;

test("personal-data patterns catch what they should", () => {
  for (const sample of ["+358 40 123 4567", "+358401234567", "040 123 4567"]) {
    assert.match(sample, phone, sample);
  }
  assert.match("Born 1 May 2004", birth);
  assert.doesNotMatch("© 2026 Nico Bågman", phone);
});

test("no phone numbers or birthdates on public pages", () => {
  for (const file of textFiles) {
    const text = read(file);
    assert.doesNotMatch(text, phone, `${name(file)} contains a phone number`);
    assert.doesNotMatch(text, birth, `${name(file)} mentions a birthdate`);
  }
});

// WCAG 2.x relative luminance and contrast ratio.
function luminance(hex) {
  const [r, g, b] = [1, 3, 5].map((i) => {
    const c = parseInt(hex.slice(i, i + 2), 16) / 255;
    return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

function contrast(a, b) {
  const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return (hi + 0.05) / (lo + 0.05);
}

function colourTokens(block) {
  return Object.fromEntries(
    [...block.matchAll(/--([a-z-]+):\s*(#[0-9a-f]{6});/gi)].map((m) => [
      m[1],
      m[2],
    ]),
  );
}

test("text and link colours meet WCAG AA contrast in light and dark mode", () => {
  const css = read(join(SITE, "css", "style.css"));
  const light = colourTokens(
    css.split("@media (prefers-color-scheme: dark)")[0],
  );
  const dark = colourTokens(
    css.match(/@media \(prefers-color-scheme: dark\)\s*{([\s\S]*?)\n}/)[1],
  );
  for (const [mode, tokens] of [
    ["light", light],
    ["dark", dark],
  ]) {
    for (const fg of ["text", "text-muted", "accent", "accent-hover"]) {
      assert.ok(tokens[fg] && tokens.bg, `${mode}: --${fg} or --bg missing`);
      const ratio = contrast(tokens[fg], tokens.bg);
      assert.ok(
        ratio >= 4.5,
        `${mode}: --${fg} on --bg is ${ratio.toFixed(2)}:1`,
      );
    }
  }
});

// Returns each link's href and text. Prettier may break the closing tag as "</a\n>".
function linkTexts(html) {
  return [
    ...html.matchAll(/<a\s[^>]*href="([^"]*)"[^>]*>([\s\S]*?)<\/a\s*>/g),
  ].map((m) => ({ href: m[1], text: m[2].replace(/\s+/g, " ").trim() }));
}

test('home page has a "View my CV" link to /cv/, and the CV links home', () => {
  assert.ok(
    linkTexts(home).some((l) => l.href === "/cv/" && l.text === "View my CV"),
  );
  assert.ok(linkTexts(cv).some((l) => l.href === "/"));
});

const CV_SECTIONS = [
  "Profile",
  "Education",
  "Projects",
  "Work experience",
  "Positions of trust",
  "Skills",
  "Languages",
  "Courses and certificates",
  "Hobbies and interests",
];

const cvSections = [...cv.matchAll(/<section[^>]*>([\s\S]*?)<\/section>/g)].map(
  (m) => m[1],
);

test("CV has every section, in order, each with content", () => {
  const headings = cvSections.map(
    (s) => s.match(/<h2[^>]*>([^<]+)<\/h2>/)?.[1],
  );
  assert.deepEqual(headings, CV_SECTIONS);
  for (const [i, section] of cvSections.entries()) {
    assert.match(section, /<(p|li)[\s>]/, `${headings[i]}: empty`);
  }
});

test("Projects lists the small-business website as an in-progress client project", () => {
  const projects = cvSections[CV_SECTIONS.indexOf("Projects")];
  assert.match(projects, /<h3>Website for a small business<\/h3>/);
  assert.match(projects, /Client project · December 2026 – in progress/);
});

// Notes from the master CV ("[Add: ...]", "[tailor: ...]") or the old placeholders must not ship.
const unfinished =
  /placeholder|\[(add|tailor|optional|master)\b|lorem ipsum|\bTODO\b/i;

test("unfinished-text pattern catches what it should", () => {
  for (const sample of [
    "Placeholder: job title",
    'class="placeholder"',
    "[Add: other courses]",
    "[tailor: company]",
    "[Optional: subjects]",
    "[Add when finished: what the site does]",
  ]) {
    assert.match(sample, unfinished, sample);
  }
  assert.doesNotMatch("Programming 1 and Programming 2", unfinished);
});

test("CV holds no placeholder or unfinished text", () => {
  assert.doesNotMatch(cv, unfinished);
  assert.doesNotMatch(read(join(SITE, "css", "style.css")), /\.placeholder/);
});

test("CV shows every external link's address as its text, so it stays readable on paper", () => {
  const external = linkTexts(cv).filter((l) =>
    /^(https:|mailto:)/.test(l.href),
  );
  assert.ok(external.length >= 3);
  for (const { href, text } of external) {
    const address = decodeURIComponent(href)
      .replace(/^(https:\/\/(www\.)?|mailto:)/, "")
      .replace(/\/$/, "");
    assert.equal(text, address);
  }
});

test("CV header lists exactly the public contact details: email, LinkedIn, GitHub", () => {
  const header = cv.match(/<header class="intro">([\s\S]*?)<\/header>/)[1];
  assert.deepEqual(
    linkTexts(header).map((l) => l.href),
    [
      "mailto:nicobo.dev@gmail.com",
      "https://www.linkedin.com/in/nico-b%C3%A5gman-2733a0396/",
      "https://github.com/nicobagman1-blip",
    ],
  );
});

test("print stylesheet hides navigation and footer and prints black on white", () => {
  const print = read(join(SITE, "css", "print.css"));
  assert.match(print, /size:\s*a4/i);
  assert.match(print, /\.cv-nav,\s*\.footer[^{]*{\s*display:\s*none/);
  assert.match(print, /--bg:\s*#fff;/);
  assert.match(print, /--text:\s*#000;/);
  for (const page of [home, cv]) {
    assert.match(page, /href="\/css\/print\.css" media="print"/);
  }
});

test("CV links to a downloadable PDF", () => {
  assert.ok(
    linkTexts(cv).some(
      (l) => l.href === "/cv/nico-bagman-cv.pdf" && l.text === "Download PDF",
    ),
  );
});

test("CV PDF is an A4 PDF", () => {
  const pdf = readFileSync(PDF_PATH, "latin1");
  assert.ok(pdf.startsWith("%PDF-"));
  const boxes = [...pdf.matchAll(/MediaBox \[0 0 ([\d.]+) ([\d.]+)\]/g)];
  assert.ok(boxes.length > 0, "no pages");
  for (const [, w, h] of boxes) {
    // A4 is 595 x 842 points; Chromium rounds down slightly.
    assert.ok(Math.abs(w - 595) < 2 && Math.abs(h - 842) < 2, `${w} x ${h}`);
  }
});

test("CV PDF was rebuilt after the last change to the CV page or styles", () => {
  assert.equal(
    readFileSync(HASH_PATH, "utf8").trim(),
    sourcesHash(),
    "run `npm run build:pdf` and commit the new PDF",
  );
});
