// See https://observablehq.com/framework/config for documentation.

import { palette } from "./src/components/utils/palette.js";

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

export default {
  // The app's title; used in the sidebar and webpage titles.
  title: "Innovation Ecosystem",

  // The pages and sections in the sidebar. If you don't specify this option,
  // all pages will be listed in alphabetical order. Listing pages explicitly
  // lets you organize them into sections and have unlisted pages.
  pages: [
    { name: "Research and Development", path: "/a_rnd" },
    { name: "Entrepreneurship and Start-ups", path: "/b_ens" },
    { name: "Innovation Activities", path: "/c_inno" },
    { name: "Knowledge and Technology Transfer", path: "/d_ktt" },
    { name: "Sustainability and High-value Exports", path: "/e_snd" },
  ],

  // Content to add to the head of the page, e.g. for a favicon:
  head() {
    return '<link rel="icon" href="favicon-32x32.png" type="image/png" sizes="32x32">'
      + `<style>${paletteVars}</style>`;
  },

  // The path to the source root.
  root: "src",

  // Base path for GitHub Pages deployment
  base: "/context-monitor",

  // Some additional configuration options and their defaults:
  theme: "light", // try "light", "dark", "slate", etc.
  header() {
    return `<div class="im-header">
  <a href="https://www.innosuisse.admin.ch" class="logo im-header-logo" id="header-logo-container" aria-label="Open Homepage">
    <img src="/images/swiss-logo.svg" class="logo_flag" alt="Logo with Swiss flag">
    <div class="im-header-sep" role="separator" aria-hidden="true"></div>
    <span class="im-header-title">Innosuisse<br>Swiss Innovation Agency</span>
  </a>
</div>`;
  },
  footer: ({ path }) =>
    `Authors: <a href="mailto:adrianriser@innosuisse.ch">Adrian Riser</a> and Adrian Berwert, Impact Analysis, Innosuisse • Last changes: 05.11.2025 • <a href="https://observablehq.com/framework/" target="_blank">Built with Observable.</a>`,

  // sidebar: true, // whether to show the sidebar
  // toc: true, // whether to show the table of contents
  // pager: true, // whether to show previous & next links in the footer
  // output: "dist", // path to the output root for build
  // search: true, // activate search
  // linkify: true, // convert URLs in Markdown to links
  // typographer: false, // smart quotes and other typographic improvements
  // cleanUrls: true, // drop .html from URLs
};
