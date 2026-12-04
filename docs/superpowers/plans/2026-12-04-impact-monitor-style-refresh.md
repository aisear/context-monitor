# context-monitor Visual & Navigation Refresh Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Bring `context-monitor`'s site chrome (font, colors, CSS tokens, header, sidebar nav) in line with the newer sibling project `impact-monitor-2026`, without touching chart colors or adding i18n.

**Architecture:** Port the reference project's design-token CSS system, embedded webfont, global header function, and grouped sidebar nav into this project's existing `observablehq.config.js` / `src/styles.css` / `src/components/utils/colors.js`, additively where chart-color code is concerned and by direct replacement where site chrome (fonts, generic CSS, nav config) is concerned.

**Tech Stack:** Observable Framework (static site generator), plain CSS custom properties, no test runner in this repo (verification is via `npm run build` output and `grep` assertions against rendered HTML/CSS, not a unit-test framework).

**Spec:** `docs/superpowers/specs/2026-12-04-impact-monitor-style-refresh-design.md`

## Global Constraints

- Never modify `color_scale`, `color_range`, `color_range1`, `color_scale1`, `countries`, `colorLegend`, `black_innosuisse`, `grey_innosuisse` in `src/components/utils/colors.js` — chart colors are out of scope.
- No language switcher, no localized routes — this site stays English-only.
- `styles.css` must never redefine the palette-derived CSS custom properties (`--color-accent`, `--color-accent-ink`, `--color-primary-600`, `--color-primary-800`, `--color-background`, `--color-positive`, `--color-negative`, `--color-neutral-b`, `--color-cat-1..6`) — those come only from `observablehq.config.js`'s `head()`.
- Sidebar sections get no `collapsible`/`open` property — they must render permanently expanded, not as an accordion.
- The embedded "Frutiger LT" font ships only weights 300/400/700; any `500` weight reference in the CSS is an accepted fallback, not a bug to fix.
- Favicon and logo asset paths (`favicon-32x32.png`, `/images/swiss-logo.svg`) are unchanged — do not swap brand assets.
- Sidebar anchor sub-links show "active" styling at the whole-page level only (no scroll-spy) — this is expected Framework behavior, not a defect.

## Review Focus

- Pages that are not in the `pages` nav array (`index.md`, `images.md`, `src/data/DATA_SOURCES.md`) must still receive the global header, the embedded font, and the design tokens — `header()`/`head()` apply to every built page regardless of nav listing, and Task 5/7 must confirm this on at least one such page, not just the five nav pages.
- `npm run build`'s "Warning: N broken links" count must not increase beyond the 2 pre-existing broken links in `a_rnd.md` (its own in-page TOC pointing at stale anchors) — Task 6's and Task 7's verification must diff against that known baseline, not just check the new nav links individually.
- Removing the per-page `header:` frontmatter from `index.md` must leave exactly one `.im-header` block on that page (not zero, not a leftover duplicate) — Task 5 must check `index.md`'s rendered output specifically, since it's the one page that had the old per-page header.
- The `h1 + h2` subtitle rule only visually fires where an `h2` is literally the next sibling of `h1` in the rendered DOM. After the owner's heading edits, that's true for `b_ens.md`, `d_ktt.md`, and `e_snd.md`, but **not** `a_rnd.md` (whose `h1` is followed by an `h3`) or `c_inno.md` (whose `h1` is followed by a plain paragraph). Task 4's verification must check actual rendered output on all 5 pages, not assume uniform behavior.
- The nested sidebar `pages` array (Task 6) must render correctly for `e_snd.md`, which was edited down from two `h1`s to one — confirm the sidebar shows exactly one "Sustainability and Exports" group with its two `h2` sub-links, not a leftover two-group structure from the original design draft.

---

### Task 1: Shared color palette export

**Files:**
- Modify: `src/components/utils/colors.js`

**Interfaces:**
- Produces: a new named export `palette` — `{ accent, accentInk, background, primaryLink, primaryHover, cat: string[6], hue2, hue3, hue6, hueN2, hueN3, div2, div3, div6, divPN2, divPN3, divPN6 }` (all values are hex color strings or arrays of them), copied verbatim from `impact-monitor-2026`'s `src/colors.js`. Every existing export in this file is untouched.

- [ ] **Step 1: Write the verification command**

```bash
node -e "import('./src/components/utils/colors.js').then(m => { console.assert(m.palette.accent === '#06F7DA', 'accent mismatch'); console.assert(m.palette.cat.length === 6, 'cat length'); console.assert(typeof m.color_range !== 'undefined', 'existing export lost'); console.log('OK'); })"
```

- [ ] **Step 2: Run it to confirm it currently fails**

Run the command above. Expected: throws (`palette` is undefined) because the export doesn't exist yet.

- [ ] **Step 3: Add the `palette` export to `src/components/utils/colors.js`**

Append the export at the end of the file, after the existing `colorLegend` function. Copy the object literal exactly from `impact-monitor-2026`'s `src/colors.js`:

```js
export const palette = {
  accent: "#06F7DA",
  accentInk: "#009F8B",
  background: "#e8e8e8",
  primaryLink: "#D8232A",
  primaryHover: "#99191E",
  cat: ["#06F7DA", "#A495E8", "#E83E5A", "#FFED00", "#53565A", "#cdcdcd"],
  hue2: ["#06F7DA", "#009F8B"],
  hue3: ["#9DFAF2", "#06F7DA", "#009F8B"],
  hue6: ["#CDFEF8", "#9DFAF2", "#6CF6EB", "#3CF3E3", "#06F7DA", "#009F8B"],
  hueN2: ["#A495E8", "#6758A6"],
  hueN3: ["#E1D2FF", "#A495E8", "#6758A6"],
  div2: ["#06F7DA", "#A495E8"],
  div3: ["#06F7DA", "#e8e8e8", "#A495E8"],
  div6: ["#009F8B", "#06F7DA", "#7CF9EE", "#E1D2FF", "#A495E8", "#6758A6"],
  divPN2: ["#65CDDF", "#FEB040"],
  divPN3: ["#65CDDF", "#e8e8e8", "#FEB040"],
  divPN6: ["#65CDDF", "#A2E1EC", "#D0F0F5", "#FFE7C5", "#FECF8C", "#FEB040"],
};
```

Do not touch any existing line in the file above this addition.

- [ ] **Step 4: Run the verification command to confirm it passes**

Run the Step 1 command again. Expected: prints `OK` with no assertion errors.

- [ ] **Step 5: Commit**

```bash
git add src/components/utils/colors.js
git commit -m "Add shared design-token palette export to colors.js"
```

---

### Task 2: Embed Frutiger LT font and static design tokens

**Files:**
- Modify: `src/styles.css:1-11` (imports + universal Roboto rule), `:13-18` (`body`), `:27-30` (`#observablehq-sidebar`), `:45-50` (`#observablehq-header`), `:256-260` (`code, pre`)

**Interfaces:**
- Consumes: nothing from Task 1.
- Produces: CSS custom properties available to all later styles.css edits: `--font-sans`, `--sans-serif`, `--color-text`, `--color-muted`, `--color-bg-button`, `--color-border`, `--color-ink`, `--color-ink-soft`, `--color-ink-faint`, `--color-paper`, `--color-page`, `--color-rule`, `--color-neutral-mid`, `--space-1` through `--space-16`, `--text-xs`, `--text-sm`, `--text-nav`, `--text-base`, `--text-md`, `--text-lg`, `--chart-column-width`, `--weight-regular`, `--weight-medium`, `--weight-semibold`. Also produces the `"Frutiger LT"` `@font-face` (300/400/700).

- [ ] **Step 1: Write the verification command**

```bash
grep -c 'font-family: "Frutiger LT"' src/styles.css; grep -c '"Roboto", sans-serif !important' src/styles.css
```

- [ ] **Step 2: Run it to confirm the current (pre-change) state**

Expected: first count is `0` (font not embedded yet), second count is `1` (the universal Roboto override still present).

- [ ] **Step 3: Remove the universal Roboto override**

Delete the `/* Universal Roboto font declaration */ * { font-family: "Roboto", sans-serif !important; }` block (`src/styles.css:8-11`).

- [ ] **Step 4: Add the `@font-face` declarations and the static `:root` token block**

Insert right after the two `@import url(...)` lines at the top of the file (before the commented-out `#observablehq-toc` block). The reference project is checked out locally at
`/Users/antigone/Documents/Observable/wirkungsmonitoring/impact-monitor-2026` — copy the three `@font-face` rules verbatim from lines 4-21 of its `src/styles.css` (weights 300, 400, 700, `font-family: "Frutiger LT"`, each with its own base64 `data:font/woff;...` `src`). Copy the bytes directly from that file (e.g. with a script or editor copy, not by retyping) — do not re-encode or transcribe the base64 payloads by hand. Follow them with this `:root` block (static tokens only — palette-derived vars are **not** here, see Task 3):

```css
:root {
  --font-sans: "Frutiger LT", "Arial", sans-serif;
  --sans-serif: "Frutiger LT", "Arial", sans-serif;
  --color-text: #000000;
  --theme-foreground-focus: var(--color-primary-600);
  --color-muted: #828282;
  --color-bg-button: #f2f2f2;
  --color-border: #e5e5e5;
  --color-ink: #1a1a1a;
  --color-ink-soft: #4a4a4a;
  --color-ink-faint: #8a8a8a;
  --color-paper: #ffffff;
  --color-page: #f5f5f3;
  --color-rule: #e3e3e3;
  --color-neutral-mid: #d6d6d6;
  --space-1: 4px;
  --space-2: 8px;
  --space-3: 12px;
  --space-4: 16px;
  --space-5: 20px;
  --space-6: 24px;
  --space-7: 28px;
  --space-8: 32px;
  --space-9: 36px;
  --space-11: 44px;
  --space-12: 48px;
  --space-14: 56px;
  --space-16: 64px;
  --text-xs: 0.625rem;
  --text-sm: 0.6875rem;
  --text-nav: 0.8em;
  --text-base: 1rem;
  --text-md: 1.0625rem;
  --text-lg: 1.75rem;
  --chart-column-width: 160px;
  --weight-regular: 400;
  --weight-medium: 500;
  --weight-semibold: 600;
}
```

Add this comment directly above the block: `/* Palette-derived variables (--color-accent, --color-accent-ink, --color-background, --color-positive, --color-negative, --color-neutral-b, --color-cat-1…6) are generated from src/components/utils/colors.js in observablehq.config.js head() — define them there. */`

- [ ] **Step 5: Add `font-family: var(--font-sans);` to `body`, `#observablehq-sidebar`, and `#observablehq-header`**

- `body` (currently `font-weight: 300; font-style: normal; margin-top: 3rem; line-height: 1.6;`): add `font-family: var(--font-sans); color: var(--color-text);`. Keep the existing four declarations unchanged.
- `#observablehq-sidebar` (currently `font-weight: 700; font-style: normal;`): add `font-family: var(--font-sans);`.
- `#observablehq-header` (currently `margin-left: -48px; font-weight: 300; font-style: normal; border-bottom: none;`): add `font-family: var(--font-sans);`.

- [ ] **Step 6: Drop `!important` from the monospace override**

Change `code, pre { font-family: "Roboto Mono", "Menlo", "Consolas", monospace !important; font-weight: 400; }` to the same rule without `!important` on the `font-family` declaration (it's no longer needed once the universal `*` override is gone). Keep `"Roboto Mono"` as the monospace font — that choice is unrelated to the sans-serif brand swap.

- [ ] **Step 7: Run the verification command to confirm it passes**

Run the Step 1 command again. Expected: first count is `3` (one per weight), second count is `0`.

- [ ] **Step 8: Build and confirm no new errors**

Run: `npm run build`
Expected: build succeeds; broken-link warning count is unchanged from the pre-existing baseline (see Review Focus — confirm via `npm run build 2>&1 | grep "broken link"`, expect the same 2 links in `a_rnd.md` as before this task, no new ones).

- [ ] **Step 9: Commit**

```bash
git add src/styles.css
git commit -m "Embed Frutiger LT font and add static design-token CSS variables"
```

---

### Task 3: Generate palette-derived CSS variables from config

**Files:**
- Modify: `observablehq.config.js:1-2` (top-of-file import), `:17-18` (the `head` key)

**Interfaces:**
- Consumes: `palette` export from Task 1 (`src/components/utils/colors.js`).
- Produces: a module-level `paletteVars` template string in `observablehq.config.js`, and a `head()` function (replacing the current plain string `head` key) that emits the favicon `<link>` plus a `<style>` tag containing `--color-accent`, `--color-accent-ink`, `--color-primary-600`, `--color-primary-800`, `--color-background`, `--color-positive`, `--color-negative`, `--color-neutral-b`, `--color-cat-1` through `--color-cat-6`. These are consumed by Task 4's CSS rules and by Task 5's header styling.

- [ ] **Step 1: Write the verification command**

```bash
npm run build && grep -o -- '--color-accent: [^;]*' dist/a_rnd.html
```

- [ ] **Step 2: Run it to confirm it currently fails**

Expected: no match (the `head` config key is currently a plain favicon-only string, no `<style>` block, no `--color-accent`).

- [ ] **Step 3: Add the `palette` import and `paletteVars` constant**

At the top of `observablehq.config.js`, after the existing `// See https://observablehq.com/framework/config...` comment, add:

```js
import { palette } from "./src/components/utils/colors.js";

// CSS custom properties generated from the shared palette (single source of
// truth in src/components/utils/colors.js). styles.css must not redefine these.
const paletteVars = `:root{
  --color-accent: ${palette.accent};
  --color-accent-ink: ${palette.accentInk};
  --color-primary-600: ${palette.primaryLink};
  --color-primary-800: ${palette.primaryHover};
  --color-background: ${palette.background};
  --color-positive: ${palette.accent};
  --color-negative: ${palette.hueN2[1]};
  --color-neutral-b: ${palette.div2[1]};
${palette.cat.map((c, i) => `  --color-cat-${i + 1}: ${c};`).join("\n")}
}`;
```

- [ ] **Step 4: Replace the `head` string with a `head()` function**

Replace the current `head: '<link rel="icon" href="favicon-32x32.png" type="image/png" sizes="32x32">',` line with:

```js
head() {
  return '<link rel="icon" href="favicon-32x32.png" type="image/png" sizes="32x32">'
    + `<style>${paletteVars}</style>`;
},
```

- [ ] **Step 5: Run the verification command to confirm it passes**

Run the Step 1 command again. Expected: prints `--color-accent: #06F7DA`.

- [ ] **Step 6: Commit**

```bash
git add observablehq.config.js
git commit -m "Generate palette-derived CSS custom properties from config head()"
```

---

### Task 4: Heading, link, and accent-underline styling

**Files:**
- Modify: `src/styles.css` — the `h1, h2, h3, h4, h5, h6` group rule, the `h2` rule, the `h1 + h2` rule, the `a.no-underline` rule, the `figcaption` rule, the `figcaption a[href]` rule (and its `:hover`), the `header a[href]` rule (and its `:hover`), the `button` rule
- Modify: `src/styles.css` — add new rules (in-text link underline, `a:hover`, `.text-positive`/`.text-negative`/`.text-cat-1..6`)

**Interfaces:**
- Consumes: `--color-accent`, `--color-primary-800`, `--color-positive`, `--color-negative`, `--color-cat-1..6` from Task 3; `--color-text`, `--color-border`, `--color-bg-button`, `--color-ink` from Task 2.
- Produces: `.text-positive`, `.text-negative`, `.text-cat-1` through `.text-cat-6` utility classes, available for use in page markdown content (not applied anywhere by this task — that's a content decision, out of scope).

- [ ] **Step 1: Write the verification command**

`styles.css` is compiled to a hashed file, not inlined into each page's HTML (confirm the current hash with `ls dist/_import/styles.*.css`, it changes whenever the file's content changes):

```bash
npm run build && grep -o 'text-decoration-color: var(--color-accent)' dist/_import/styles.*.css | head -1
```

- [ ] **Step 2: Run it to confirm it currently fails**

Expected: no match.

- [ ] **Step 3: Add the accent underline to the `h2` rule**

To the existing `h2 { margin-top: 3rem; margin-bottom: 1rem; }` rule (already has `font-weight: 700; font-style: normal;` from the shared `h1..h6` group rule), add: `color: var(--color-text); text-decoration: underline; text-decoration-thickness: 2px; text-underline-offset: 2px; text-decoration-color: var(--color-accent);`

- [ ] **Step 4: Add `color: var(--color-text);` to the shared heading rule and `h1`**

Add `color: var(--color-text);` to `h1, h2, h3, h4, h5, h6 { font-weight: 700; font-style: normal; }` and to the `h1 { margin-top: 4rem; margin-bottom: 1.5rem; }` rule.

- [ ] **Step 5: Re-point `h1 + h2` to the ink token, keep it free of `text-decoration`**

Change `h1 + h2 { color: var(--theme-foreground); ... }` to `color: var(--color-ink);`, leaving every other declaration (`font-size: 24px; font-weight: 700; font-style: normal; margin-top: 0.5rem; margin-bottom: 2rem;`) unchanged. Do **not** add a `text-decoration` declaration here — per the design doc, the subtitle inherits the underline from the general `h2` rule added in Step 3 wherever `h1 + h2` actually matches (see this task's own verification in Step 9 for which pages that is).

- [ ] **Step 6: Add the in-text link underline and `a:hover` rules**

Add two new rules anywhere in the link-related section of the file:

```css
#observablehq-main a[href]:not(.observablehq-header-anchor) {
  text-decoration: underline;
}

a:hover {
  color: var(--color-primary-800);
}
```

- [ ] **Step 7: Add the `.text-*` utility classes**

```css
.text-positive  { text-decoration: underline; text-decoration-thickness: 2px; text-underline-offset: 2px; text-decoration-color: var(--color-positive); }
.text-negative  { text-decoration: underline; text-decoration-thickness: 2px; text-underline-offset: 2px; text-decoration-color: var(--color-negative); }
.text-cat-1 { text-decoration: underline; text-decoration-thickness: 2px; text-underline-offset: 2px; text-decoration-color: var(--color-cat-1); }
.text-cat-2 { text-decoration: underline; text-decoration-thickness: 2px; text-underline-offset: 2px; text-decoration-color: var(--color-cat-2); }
.text-cat-3 { text-decoration: underline; text-decoration-thickness: 2px; text-underline-offset: 2px; text-decoration-color: var(--color-cat-3); }
.text-cat-4 { text-decoration: underline; text-decoration-thickness: 2px; text-underline-offset: 2px; text-decoration-color: var(--color-cat-4); }
.text-cat-5 { text-decoration: underline; text-decoration-thickness: 2px; text-underline-offset: 2px; text-decoration-color: var(--color-cat-5); }
.text-cat-6 { text-decoration: underline; text-decoration-thickness: 2px; text-underline-offset: 2px; text-decoration-color: var(--color-cat-6); }
```

- [ ] **Step 8: Re-point exact-match hardcoded colors to tokens**

Replace, keeping any existing `!important` as-is:
- `a.no-underline { color: #000; ... border-left: 1px solid #e5e5e5; ... }` → `color: var(--color-text); ... border-left: 1px solid var(--color-border); ...`
- `figcaption { ... color:#000; ... }` → `color: var(--color-text);`
- `figcaption a[href] { color: #000 !important; }` and its `:hover` → `color: var(--color-text) !important;`
- `header a[href] { color: #000 !important; }` and its `:hover` → `color: var(--color-text) !important;`
- `button { ... background-color: #f2f2f2; ... }` → `background-color: var(--color-bg-button);`

Leave `form[class$="-inputs"] { color: #333; }` and `button { color: #7c848e; }` unchanged — neither has an exact-match token.

- [ ] **Step 9: Run the verification command, then check per-page rendering**

Run the Step 1 command again. Expected: prints `text-decoration-color: var(--color-accent)` from the rebuilt `dist/_import/styles.*.css`.

Then, per the Review Focus item on `h1 + h2`: confirm (by reading each built page's HTML structure, e.g. `grep -A2 '<h1' dist/a_rnd.html`) that `b_ens.html`, `d_ktt.html`, and `e_snd.html` each have an `<h2>` immediately after their `<h1>` (so the subtitle styling + inherited underline applies there), and that `a_rnd.html` / `c_inno.html` have an `<h3>` / `<p>` immediately after their `<h1>` respectively (so `h1 + h2` does not match there) — this is expected, not a bug.

- [ ] **Step 10: Commit**

```bash
git add src/styles.css
git commit -m "Apply accent-underline heading/link treatment and color-token utility classes"
```

---

### Task 5: Global header

**Files:**
- Modify: `observablehq.config.js` (add `header()`, remove the commented `// header: "",` placeholder line)
- Modify: `src/styles.css` (add `.im-header`/`.im-header-logo`/`.im-header-sep`/`.im-header-title` rules)
- Modify: `src/index.md` (remove the `header: ...` frontmatter line)

**Interfaces:**
- Consumes: `--color-text` from Task 2.
- Produces: a `header()` config function rendering the same markup on every page; no other task depends on this one.

- [ ] **Step 1: Write the verification command**

```bash
npm run build && grep -c 'class="im-header"' dist/a_rnd.html dist/index.html dist/images.html dist/data/DATA_SOURCES.html
```

- [ ] **Step 2: Run it to confirm it currently fails**

Expected: `0` for `a_rnd.html`/`images.html`/`DATA_SOURCES.html` (no header there today), and `1` for `index.html` is also not yet true — today `index.html` has the *old* per-page header markup (`class="logo"`, not `class="im-header"`), so expect `0` across all four files.

- [ ] **Step 3: Add the `header()` function to `observablehq.config.js`**

Remove the commented-out `// header: "", // what to show in the header (HTML)` line, and add in its place:

```js
header() {
  return `<div class="im-header">
  <a href="https://www.innosuisse.admin.ch" class="logo im-header-logo" id="header-logo-container" aria-label="Open Homepage">
    <img src="/images/swiss-logo.svg" class="logo_flag" alt="Logo with Swiss flag">
    <div class="im-header-sep" role="separator" aria-hidden="true"></div>
    <span class="im-header-title">Innosuisse<br>Swiss Innovation Agency</span>
  </a>
</div>`;
},
```

- [ ] **Step 4: Remove the per-page header from `src/index.md`**

Delete the `header: <a href="https://www.innosuisse.admin.ch/en" class="logo" ...>...</a>` line from `index.md`'s frontmatter block entirely (keep `title:` and `style:`).

- [ ] **Step 5: Add the header CSS classes to `src/styles.css`**

Port from `impact-monitor-2026`'s `src/styles.css`, omitting `.im-lang-nav` (no i18n here) and using `var(--color-text)` instead of the reference's literal `#000000` for the title color:

```css
.im-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  flex-wrap: wrap;
  padding: 0 1rem;
  height: 100%;
  gap: 1rem;
  width: 100%;
}
.im-header-logo {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  text-decoration: none;
  color: inherit;
  flex-shrink: 0;
}
.im-header .logo_flag {
  height: 32px;
}
.im-header-sep {
  overflow: visible;
  background-color: rgb(209 213 219);
  margin-left: 0.5rem;
  margin-right: 0.5rem;
  width: 1px;
  height: 2.5rem;
}
.im-header-title {
  font-size: 14px;
  line-height: 1.25;
  color: var(--color-text);
}
```

- [ ] **Step 6: Run the verification command to confirm it passes**

Run the Step 1 command again. Expected: `1` for every one of the four files.

- [ ] **Step 7: Confirm `index.html` has exactly one header block (Review Focus)**

Run: `grep -c 'class="im-header"' dist/index.html` and separately `grep -c 'id="header-logo-container"' dist/index.html`. Expected: both exactly `1` (not 0, not 2) — proves the old per-page header was fully removed and not duplicated with the new global one.

- [ ] **Step 8: Commit**

```bash
git add observablehq.config.js src/styles.css src/index.md
git commit -m "Make the Innosuisse logo header render globally via config header()"
```

---

### Task 6: Sidebar navigation restructuring

**Files:**
- Modify: `observablehq.config.js:9-15` (the `pages` array)

**Interfaces:**
- Consumes: nothing from earlier tasks.
- Produces: the final nested `pages` config; nothing later depends on it.

- [ ] **Step 1: Write the verification command**

```bash
npm run build 2>&1 | grep "broken link"
grep -o 'href="/a_rnd#[^"]*"' dist/a_rnd.html
```

- [ ] **Step 2: Run it to confirm the current (baseline) state**

Expected: the broken-link line reads exactly `Warning: 2 broken links (11 validated)` (the pre-existing `a_rnd.md` TOC links — record this exact count as the baseline for Step 5). The `href="/a_rnd#..."` grep currently returns nothing from the sidebar (only, if anything, from the page's own in-page TOC links, not from nav).

- [ ] **Step 3: Replace the flat `pages` array**

Replace:

```js
pages: [
  { name: "Research and Development", path: "/a_rnd" },
  { name: "Entrepreneurship and Start-ups", path: "/b_ens" },
  { name: "Innovation Activities", path: "/c_inno" },
  { name: "Knowledge and Technology Transfer", path: "/d_ktt" },
  { name: "Sustainability and High-value Exports", path: "/e_snd" },
],
```

with:

```js
pages: [
  {
    name: "Research & Development (R&D)",
    path: "/a_rnd",
    pages: [
      { name: "R&D Expenditure: Switzerland ranks in the middle with a focus on basic and applied research", path: "/a_rnd#r-and-d-expenditure-switzerland-ranks-in-the-middle-with-a-focus-on-basic-and-applied-research" },
      { name: "R&D Funding: The Swiss government invest a great deal in R&D, but not directly through companies", path: "/a_rnd#r-and-d-funding-the-swiss-government-invest-a-great-deal-in-r-and-d-but-not-directly-through-companies" },
      { name: "R&D Personnel: Switzerland has high and rising share", path: "/a_rnd#r-and-d-personnel-switzerland-has-high-and-rising-share" },
    ],
  },
  {
    name: "Entrepreneurship and Start-ups",
    path: "/b_ens",
    pages: [
      { name: "Venture capital: Top in Europe, but not beyond", path: "/b_ens#venture-capital-top-in-europe-but-not-beyond" },
      { name: "Entrepreneurs: Top in terms of founders", path: "/b_ens#entrepreneurs-top-in-terms-of-founders" },
      { name: "Unicorns and Exits: The ecosystem turns start-ups into successful outcomes", path: "/b_ens#unicorns-and-exits-the-ecosystem-turns-start-ups-into-successful-outcomes" },
    ],
  },
  {
    name: "Innovation Activities",
    path: "/c_inno",
    pages: [
      { name: "The Swiss innovation landscape: Robust, but facing challenges", path: "/c_inno#the-swiss-innovation-landscape-robust-but-facing-challenges" },
      { name: "The international innovation landscape: Divergence in R&D, convergence in product innovations", path: "/c_inno#the-international-innovation-landscape-divergence-in-r-and-d-convergence-in-product-innovations" },
    ],
  },
  {
    name: "Patents and Knowledge Transfer",
    path: "/d_ktt",
    pages: [
      { name: "Patent output: High, but declining share", path: "/d_ktt#patent-output-high-but-declining-share" },
      { name: "Knowledge and Technology Transfer: One of Switzerland's key strengths", path: "/d_ktt#knowledge-and-technology-transfer-one-of-switzerlands-key-strengths" },
    ],
  },
  {
    name: "Sustainability and Exports",
    path: "/e_snd",
    pages: [
      { name: "Sustainability: Switzerland turns resources efficiently into value", path: "/e_snd#sustainability-switzerland-turns-resources-efficiently-into-value" },
      { name: "Exports: Switzerland specialises in high-tech", path: "/e_snd#exports-switzerland-specialises-in-high-tech" },
    ],
  },
],
```

If any heading text has changed since this plan was written, rebuild first and re-check anchor IDs with `grep -o '<h[12][^>]*id="[^"]*"' dist/<page>.html` before pasting in the `path` values.

- [ ] **Step 4: Run the verification command to confirm it passes**

Run the Step 1 commands again. Expected: the `href="/a_rnd#..."` grep now returns the 3 sidebar sub-link paths for `a_rnd`, present in the rendered sidebar markup of `dist/a_rnd.html`.

- [ ] **Step 5: Confirm the broken-link count did not grow, and `e_snd` has exactly one group (Review Focus)**

Run: `npm run build 2>&1 | grep "broken link"`. Expected: still exactly the Step 2 baseline count (2 broken links, same `a_rnd.md` TOC ones) — the new nav links must not add any new broken links.
Run: `grep -c 'Sustainability and Exports' dist/e_snd.html`. Expected: exactly `1` sidebar entry (not two separate "Sustainability" / "High-value Exports" groups from the original two-`h1` draft).

- [ ] **Step 6: Commit**

```bash
git add observablehq.config.js
git commit -m "Restructure sidebar nav into h1-grouped sections with h2 anchor sub-links"
```

---

### Task 7: Full-site verification

**Files:** none (verification only)

**Interfaces:**
- Consumes: the completed output of Tasks 1-6.
- Produces: nothing further depends on this task.

- [ ] **Step 1: Clean build**

Run: `npm run clean && npm run build`
Expected: build succeeds, 8 pages rendered, broken-link count matches the Task 6 Step 2 baseline (2, unchanged).

- [ ] **Step 2: Confirm every built page has exactly one header and the embedded font**

```bash
for f in dist/a_rnd.html dist/b_ens.html dist/c_inno.html dist/d_ktt.html dist/e_snd.html dist/index.html dist/images.html dist/data/DATA_SOURCES.html; do
  echo "$f: $(grep -c 'class="im-header"' "$f") header(s)"
done
grep -c 'Frutiger LT' dist/_import/styles.*.css
```

Expected: every page reports exactly `1` header; the font-face grep (against the compiled stylesheet, which every page links to) returns `3` (one per embedded weight).

- [ ] **Step 3: Start the dev server and visually review in a browser**

Run: `npm run dev`, then open `http://localhost:3000` and check, across the homepage and all 5 benchmarking pages:
- The Frutiger LT font renders (not a fallback sans-serif) in body text, headings, and the sidebar.
- The header logo + "Innosuisse / Swiss Innovation Agency" title appears identically on every page, including the homepage (no duplicate, no missing header).
- The sidebar shows 5 grouped sections (titled after each page's `h1`), each permanently expanded with its `h2` sub-links, and clicking a sub-link scrolls to the right section.
- `h2` section headings show the accent-colored underline; on `b_ens`, `d_ktt`, and `e_snd` the subtitle directly under the page title also shows it (per Task 4's Review Focus note), while `a_rnd` and `c_inno` do not show a subtitle at all (expected, since their `h1` isn't immediately followed by an `h2`).
- Check at a narrow (mobile-width) browser window that the header doesn't visually clip or overlap given the existing `#observablehq-header { margin-left: -48px; }` rule.
- Stop the dev server when done.

- [ ] **Step 4: Final commit (if Step 3 required any fixes)**

If Step 3 surfaced any visual issue, fix it in the relevant file from Tasks 1-6, re-run that task's verification command, then:

```bash
git add -A
git commit -m "Fix visual issues found in full-site review"
```

If no fixes were needed, skip this step — there is nothing to commit.
