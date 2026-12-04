# context-monitor visual & navigation refresh — design

## Intent

`context-monitor` and `impact-monitor-2026` are sibling Observable Framework
sites built by the same team (Innosuisse). `impact-monitor-2026` is the more
recently designed of the two and has a more polished visual system: a
design-token-based color/spacing/type scale, a custom brand webfont, a
consistent header on every page, and (for its own needs) a language switcher
and localized nav that don't apply here. The request is to bring
`context-monitor`'s *chrome* — colors, fonts, CSS, menu structure — in line
with that newer project, without touching the two things that are
project-specific: the data-visualization color scales, and i18n (this site
is English-only).

This doc reflects decisions already made in conversation with the project
owner: adopt the reference project's custom font outright, adopt its
palette/token system, make the header global, and restructure the sidebar
nav using each page's `h1` as a group label and its `h2`s as the group's
sub-links.

## Goals

1. Replace the forced Roboto font (`* { font-family: "Roboto" !important }`)
   with the same embedded "Frutiger LT" webfont `impact-monitor-2026` uses.
2. Introduce the same CSS custom-property design-token system (spacing
   scale, type scale, neutral ink/paper/page/rule colors, accent/category
   palette) generated from a `palette` object, the way
   `impact-monitor-2026`'s `observablehq.config.js` + `src/colors.js` do.
3. Apply the reference project's heading/link/accent-underline treatment
   (h2 underlined in accent color, `.text-positive`/`.text-cat-*` utility
   classes, `a:hover` color, etc.) to the extent it fits content that
   already exists on this site.
4. Make the Innosuisse logo + title header appear consistently on every
   page via a global `header()` function in `observablehq.config.js`
   (today it's only wired up on `index.md`, via a per-page frontmatter
   field, and missing from every other page).
5. Restructure the sidebar nav from 5 flat top-level links into grouped
   sections: each page's `h1` becomes the group's name (and the group
   keeps linking to the page, same as today), and its `h2` sections become
   anchor sub-links beneath it.

## Non-goals

- No change to any Plot/D3 chart color scale or data-driven color choice.
  `color_scale`, `color_range`, `color_range1`, `countries`, `colorLegend`,
  `black_innosuisse`, `grey_innosuisse` in `src/components/utils/colors.js`
  are untouched and keep being used by chart components exactly as today.
- No language switcher, no localized routes/content. This site stays
  English-only; `impact-monitor-2026`'s DE/FR/EN machinery
  (`pageSlugMap`, `getLang`, `.im-lang-nav`) is not ported.
- No copy/content rewrites beyond the nav label changes implied by goal 5.
- No change to favicon or which logo SVG is used (still
  `favicon-32x32.png` / `/images/swiss-logo.svg`) — swapping brand assets
  wasn't asked for.

## Anti-goals

- Don't end up with the font/color `!important` scattered overrides this
  site has today still coexisting with the new token system — the token
  system should be the one source of truth for site chrome, the same way
  the comment in `impact-monitor-2026`'s `styles.css` insists on.
- Don't let the header duplicate across pages again (it must come from
  the config, not per-page frontmatter).

## Constraints (verified against this project's installed Framework)

- `node_modules/@observablehq/framework/dist/config.js`: a `pages` entry
  is treated as a "section" (collapsible group) whenever it has a `pages`
  key, and a section may *also* carry its own `path`, which Framework
  renders as a clickable link in the section's `<summary>`. So a group
  can be a link to its page and a container for sub-links at once — this
  is how goal 5 is implemented without giving up the existing
  one-click-to-the-page behavior.
- Anchor-only sidebar links (`path: "/a_rnd#r-and-d-expenditure"`) are
  navigable but Framework's active-state highlighting is whole-page only
  (`dist/render.js`, `dist/pager.js`): every sub-link under a page will
  show as "active" together whenever that page is open, since Framework
  strips the hash before comparing paths and has no scroll-spy. This is
  the same limitation `impact-monitor-2026` already lives with for its own
  anchor sub-items (e.g. "Innovationsscheck").
- Leaving `collapsible`/`open` unset on a section (as `impact-monitor-2026`
  does for its grouped sections) makes it permanently expanded — not an
  accordion. We do the same, so all h2 sub-links are always visible.
- `impact-monitor-2026`'s embedded "Frutiger LT" font ships weights 300,
  400 and 700 only. Both projects' CSS reference `500` (medium) somewhere
  (this site: `.observablehq-link-active`); with no 500 face embedded the
  browser will fall back to the nearest available weight (likely
  synthetic/faux bold). `impact-monitor-2026` already accepts this
  trade-off (its own tokens define `--weight-medium: 500` despite having
  no 500 face), so this isn't a new risk, just a known one.

## Decisions made

### Font

Reuse `impact-monitor-2026`'s exact `@font-face` block (3 weights: 300,
400, 700, `src: url("data:font/woff;base64,...")`) verbatim in
`src/styles.css`. `--font-sans` / `--sans-serif` tokens point to it with
`"Arial", sans-serif` fallback, matching the reference. The current
universal `* { font-family: "Roboto" !important; }` rule and the
`code, pre { font-family: "Roboto Mono" ... }` override are removed/updated
— font-family is set via tokens on `body`, `#observablehq-sidebar`,
`#observablehq-header`, etc. (no blanket `!important`), the way
`impact-monitor-2026` does it. The monospace override for `code`/`pre` is
kept (unrelated to the brand sans-serif swap) but no longer needs
`!important` once the universal `*` rule is gone.

### Colors / design tokens

Add a new `palette` export to `src/components/utils/colors.js`, copied
verbatim from `impact-monitor-2026`'s `src/colors.js`:

```js
export const palette = {
  accent: "#06F7DA",
  accentInk: "#009F8B",
  background: "#e8e8e8",
  primaryLink: "#D8232A",
  primaryHover: "#99191E",
  cat: ["#06F7DA", "#A495E8", "#E83E5A", "#FFED00", "#53565A", "#cdcdcd"],
  hue2: [...], hue3: [...], hue6: [...],
  hueN2: [...], hueN3: [...],
  div2: [...], div3: [...], div6: [...],
  divPN2: [...], divPN3: [...], divPN6: [...],
};
```

This is additive — every existing export in that file
(`color_range`, `color_range1`, `color_scale`, `color_scale1`, `countries`,
`colorLegend`, `black_innosuisse`, `grey_innosuisse`) stays exactly as it
is and keeps being consumed by chart components unchanged. (Worth noting
for context, not an action item: `palette.cat`'s first five entries are
already byte-for-byte identical to this project's own `color_range`, so
the two sites already share a brand palette — this is a systematization,
not a rebrand.)

`observablehq.config.js` imports this `palette` and generates the same
`:root{...}` CSS custom-property block `impact-monitor-2026` generates in
its `head()` (`--color-accent`, `--color-accent-ink`, `--color-primary-600`,
`--color-primary-800`, `--color-background`, `--color-positive`,
`--color-negative`, `--color-neutral-b`, `--color-cat-1..6`), injected via
this project's own `head()` function (see Header section below — both
concerns live in the same `head()`).

`src/styles.css` gets the rest of the reference's `:root` token block
verbatim (spacing scale `--space-1..16`, type scale `--text-xs..lg`,
weight tokens, and the neutral `--color-ink`/`-ink-soft`/`-ink-faint`/
`-paper`/`-page`/`-rule`/`-neutral-mid` colors — these are static, not
palette-derived, so they're copied directly into the CSS like the
reference does). The comment already in the reference ("don't redefine
palette vars here") is kept as-is to document the split.

### Heading / link / accent styling

Port the reference's treatment where it applies to content that exists on
this site:
- `h2 { text-decoration: underline; ...; text-decoration-color:
  var(--color-accent); }`
- `#observablehq-main a[href]:not(.observablehq-header-anchor) {
  text-decoration: underline; }`
- `a:hover { color: var(--color-primary-800); }`
- `.text-positive`, `.text-negative`, `.text-cat-1..6` utility classes
  (available for use in page copy, same as the reference; not required to
  be applied anywhere by this refresh since that's a content decision,
  not a chrome one)

**`h1 + h2` resolution (confirmed with the project owner):** this site has
an existing `h1 + h2` rule (today's "subtitle directly under the page
title" styling — distinct font-size/weight/margins from a normal `h2`).
The reference project has the same kind of rule, and it only overrides
color/size/weight/margins — it never sets `text-decoration` — so by
ordinary CSS cascade the general `h2` rule's accent underline still
applies to the subtitle there too. We port `h1 + h2` the same way
(re-pointed to tokens, e.g. `var(--theme-foreground)` → `var(--color-ink)`,
no `text-decoration` override), so the subtitle inherits the accent
underline from the general `h2` rule — matching the reference's actual
rendered behavior exactly. This is a visible change from today (subtitles
currently have no underline); the owner has confirmed this is wanted.

This project's existing bespoke rules with no equivalent in the
reference — `figure`/`figcaption` sizing, the `mark` highlight gradient,
the slim-select `form[class$="-inputs"]`/`select[class$="-input"]`
styling, `a.no-underline`, download-link sizing — are **kept**, just
re-pointed at the new tokens (e.g. hardcoded `#000`/`#333` →
`var(--color-ink)` where it's clearly the same shade) rather than deleted,
since none of that has an equivalent in `impact-monitor-2026` to replace
it with.

### Global header

Add a `header({path})` function to `observablehq.config.js`, structurally
matching the reference's (`.im-header` flex container: logo image, a
vertical separator `div`, and a title `span`) but with the language-switch
`<nav>` removed, and this site's existing copy:

```js
header() {
  return `<div class="im-header">
  <a href="https://www.innosuisse.admin.ch" class="logo im-header-logo" id="header-logo-container" aria-label="Open Homepage">
    <img src="/images/swiss-logo.svg" class="logo_flag" alt="Logo with Swiss flag">
    <div class="im-header-sep" role="separator" aria-hidden="true"></div>
    <span class="im-header-title">Innosuisse<br>Swiss Innovation Agency</span>
  </a>
</div>`;
}
```

The per-page `header: ...` frontmatter line in `src/index.md` is deleted
(it becomes redundant and would otherwise duplicate the logo). The
`.im-header`/`.im-header-logo`/`.im-header-sep`/`.im-header-title` CSS
rules are ported from the reference into `src/styles.css` (minus
`.im-lang-nav`, which isn't needed). `footer()` is untouched — it's
already a config-level function today, not duplicated per page, and its
author/last-changed text is specific to this project and not something
the reference's footer offers a replacement for.

### Sidebar navigation restructuring

Replace the current flat `pages` array:

```js
pages: [
  { name: "Research and Development", path: "/a_rnd" },
  { name: "Entrepreneurship and Start-ups", path: "/b_ens" },
  { name: "Innovation Activities", path: "/c_inno" },
  { name: "Knowledge and Technology Transfer", path: "/d_ktt" },
  { name: "Sustainability and High-value Exports", path: "/e_snd" },
],
```

with grouped sections, each named after its page's `h1`, each still
linking to the page itself via its own `path`, each listing its `h2`s as
anchor sub-links. The project owner edited all five pages' headings after
this doc's first draft; the structure below reflects the final heading
text and was re-verified against a fresh `npm run build` output (so these
anchor IDs are exact, not guessed):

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

`e_snd.md` was edited down to a single `h1` ("Sustainability and Exports"),
so the earlier two-groups-sharing-one-path case no longer applies — all
five pages now follow the same flat pattern (one group per page, its `h2`s
as sub-links).

**Not in scope, flagged for awareness:** the rebuild surfaced 2 pre-existing
broken links in `a_rnd.md` (its own in-page mini-TOC at lines 162-163 still
points to `#r-and-d-expenditure` / `#r-and-d-funding`, the pre-edit anchor
slugs). This is a content issue from the heading edit, unrelated to the
sidebar nav config this plan touches, and is left for the owner to fix
separately.

`index.md` and `images.md` are unlisted today (not in the `pages` array)
and stay that way — the homepage isn't part of this restructuring (goal 5
is about the 5 benchmarking pages), and `images.md` is a
screenshot-generation utility page, not public nav.

## What's left to the builder

- Exact placement/ordering of the new CSS blocks within `src/styles.css`
  relative to the existing bespoke rules (reference project's file order
  can be followed as a guide; no functional requirement either way).
- Whether to literally copy the reference's full `:root` token block or
  trim unused tokens (e.g. `--chart-column-width`, `--text-lg` if nothing
  on this site uses them yet) — copying all of it is simplest and leaves
  room for future components to use them, and costs nothing, so default
  to copying all of it unless it causes a lint/build issue.
- The anchor IDs in the nav structure above are final (confirmed against
  a fresh `npm run build` after the owner's heading edits). If any
  heading text changes again before implementation, rebuild and re-check
  with `grep -o '<h[12][^>]*id="[^"]*"' dist/<page>.html` before wiring up
  the `pages` array.
