import * as Plot from "npm:@observablehq/plot";
import { iso3_country } from "./countries.js";
import { html } from "npm:htl";

// const df_rank = await FileAttachment("../../data/df_rank.csv").csv({ typed: true });

// const countries_list = new Map(
//   df_rank
//     .filter((d) => d.index === "GII" && d.year === 2024)
//     .sort((a, b) => a.rank - b.rank)
//     .map((d) => [d.country, d.iso3])
// );

export const countries = [
  "CHE",
  "SWE",
  "USA",
  "KOR",
  "SGP",
  "GBR",
  "NLD",
  "FIN",
  "DNK",
  "CHN",
  "ISR",
];

export const color_range1 = [
  "#0571b0",
  "#06F7DA",
  "#A2AFE9",
  "#FCE300",
  "#FF8774",
  "#77C0FD",
  "#A4FD77",
  "#53565A",
  "#9AFCF0",
  "#D9DEF6",
  "#FFCEC7",
];

export const color_range = [
  "#06F7DA",
  "#A495E8",
  "#E83E5A",
  "#FFED00",
  "#53565A",
  "rgb(117, 119, 121)",
  "rgb(150, 152, 152)",
  "rgb(184, 184, 183)",
  "rgb(217, 217, 214)",
  "rgb(235, 235,235)",
  "rgb(235, 235,235)",
];

export const color_scale1 = Plot.scale({
  color: {
    type: "ordinal",
    domain: countries,
    range: color_range,
  },
});

export const color_scale = Plot.scale({
  color: {
    type: "ordinal",
    domain: countries,
    range: color_range,
  },
});

export const black_innosuisse = "#53565A";
export const grey_innosuisse = "#D9D9D6";
//export const colorRange = d3.quantize(d3.interpolate(black_innosuisse, grey_innosuisse), 5);

export function colorLegend(y) {
  return html`<span
    style="border-bottom: solid 2px ${color_scale.apply(`${y}`)};"
    >${iso3_country.get(y)}</span
  >`;
}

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
