/**
 * Generates the share images (public/og-pt.png, public/og-en.png) in the style of the other
 * LayerX product pages (layerx.xyz/ai-gateway): dark blue gradient, faint rays, the LayerX
 * wordmark with the product name, and a two-line headline.
 *
 *   node apps/web/scripts/og-images.mjs <Inter-Regular.ttf> <Inter-Medium.ttf>
 *
 * Needs static (not variable) Inter TTFs, e.g. from Google Fonts. Re-run after changing the copy.
 */
import { readFileSync, writeFileSync } from "node:fs";
import { ImageResponse } from "next/dist/compiled/@vercel/og/index.node.js";
import { createElement as h } from "react";

const here = new URL(".", import.meta.url);
const [regularPath, mediumPath] = process.argv.slice(2);
if (!regularPath || !mediumPath)
  throw new Error("usage: og-images.mjs <Inter-Regular.ttf> <Inter-Medium.ttf>");
const regular = readFileSync(regularPath);
const medium = readFileSync(mediumPath);

const LOGO = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 84 25"><path fill="#fff" d="M0 19.232V.5h3.392v15.887h8.247v2.845H0zM17.602 19.515c-.89 0-1.692-.158-2.405-.475a3.923 3.923 0 01-1.682-1.427c-.408-.628-.613-1.403-.613-2.323 0-.793.147-1.448.44-1.967a3.396 3.396 0 011.197-1.244 6.038 6.038 0 011.71-.704c.64-.165 1.301-.284 1.984-.357.822-.085 1.49-.161 2.002-.228.512-.073.884-.183 1.115-.33.238-.152.357-.387.357-.704v-.055c0-.689-.204-1.222-.613-1.6-.408-.378-.996-.567-1.764-.567-.81 0-1.454.176-1.93.53-.469.354-.786.771-.95 1.253H13.34c.105-.835.665-2.006 1.226-2.58a5.25 5.25 0 012.056-1.298C17.434 5.146 18.33 5 19.311 5c.677 0 1.35.08 2.021.238.67.158 1.283.42 1.838.786.554.36 1 .851 1.334 1.473.342.622.512 1.4.512 2.332v9.403h-3.181v-1.93h-.11c-.201.39-.485.756-.85 1.097-.36.336-.814.607-1.362.814-.543.202-1.18.302-1.911.302zm.86-2.433c.664 0 1.24-.13 1.727-.393a2.906 2.906 0 001.125-1.061c.268-.439.402-.918.402-1.436v-1.655c-.104.085-.28.164-.53.237a7.503 7.503 0 01-.823.193c-.305.054-.607.103-.905.146l-.777.11a5.776 5.776 0 00-1.326.329c-.39.152-.698.366-.924.64-.225.268-.338.616-.338 1.043 0 .61.223 1.07.668 1.38.445.312 1.012.467 1.7.467zM29.023 24.5c-.45 0-.868-.037-1.252-.11-.378-.067-.484-.146-.71-.238l.768-2.579c.482.14.716.207 1.094.201.378-.006.71-.125.996-.356.293-.226.54-.604.74-1.134l.284-.76-5.092-14.341h3.51l3.237 10.61h.146l3.246-10.61h3.52l-5.623 15.75c-.287.775-.61 1.381-1.042 1.912a4.236 4.236 0 01-1.591 1.225c-.622.287-1.365.43-2.23.43zM46.664 19.506c-1.408 0-2.624-.293-3.648-.878a5.946 5.946 0 01-2.35-2.506c-.548-1.085-.822-2.363-.822-3.832 0-1.445.274-2.714.822-3.805.555-1.098 1.33-1.951 2.323-2.561.993-.616 2.16-.924 3.501-.924.866 0 1.682.14 2.45.42a5.538 5.538 0 012.048 1.281c.598.58 1.067 1.317 1.408 2.214.342.89.512 1.95.512 3.183v1.015h-11.51V10.88h8.338c-.006-.634-.143-1.198-.412-1.692a2.993 2.993 0 00-1.124-1.18c-.476-.286-1.03-.43-1.664-.43-.677 0-1.27.165-1.783.494-.512.323-.911.75-1.198 1.28-.28.525-.423 1.101-.43 1.73v1.947c0 .818.15 1.519.449 2.104.298.58.716 1.024 1.252 1.335.537.305 1.164.458 1.884.458.481 0 .917-.067 1.307-.201a2.9 2.9 0 001.015-.613c.286-.268.503-.6.649-.997h3.227c-.195.817-.704 1.878-1.252 2.488-.543.603-1.238 1.073-2.085 1.408-.847.33-1.816.494-2.907.494zM54.833 19.232V5.182h3.209v2.342h.146c.256-.81.695-1.436 1.317-1.875a3.622 3.622 0 012.148-.667c.183 0 .387.009.613.027.231.012.423.034.576.064V8.12a3.479 3.479 0 00-.668-.128 6.14 6.14 0 00-.868-.064c-.604 0-1.146.13-1.628.393-.475.256-.85.613-1.124 1.07-.274.458-.412.985-.412 1.583v8.259h-3.31zM65 4.242V.5h6.08v3.742h6.55V.5h6.08v3.742h-2.806v3.742h-3.275v3.742h2.807v3.742h3.274v3.742h-6.08v-3.742h-6.55v3.742H65v-3.742h3.274v-3.742h2.807V7.984h-3.275V4.242H65z"/></svg>`;
const logo = `data:image/svg+xml;base64,${Buffer.from(LOGO).toString("base64")}`;

// Faint rays from below the frame, like the AI Gateway image.
const rays = Array.from({ length: 22 }, (_, i) => {
  const x = -200 + i * 75;
  return `<line x1="600" y1="900" x2="${x}" y2="-40" stroke="#8ea2ff" stroke-opacity="${0.05 + (i % 3) * 0.03}" stroke-width="1"/>`;
}).join("");
const raysSvg = `data:image/svg+xml;base64,${Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="630">${rays}</svg>`).toString("base64")}`;

const COPY = {
  pt: ["O benchmark de IA para", "o português de Portugal."],
  en: ["The AI benchmark for", "European Portuguese."],
};

for (const [locale, lines] of Object.entries(COPY)) {
  const el = h(
    "div",
    {
      style: {
        width: 1200,
        height: 630,
        display: "flex",
        flexDirection: "column",
        justifyContent: "flex-end",
        padding: "0 86px 92px",
        backgroundImage: "linear-gradient(180deg, #0a0b10 0%, #12163a 62%, #1c2160 100%)",
        fontFamily: "Inter",
        color: "#fff",
        position: "relative",
      },
    },
    h("img", {
      src: raysSvg,
      width: 1200,
      height: 630,
      style: { position: "absolute", top: 0, left: 0 },
    }),
    h(
      "div",
      { style: { display: "flex", alignItems: "center", marginBottom: 34 } },
      h("img", { src: logo, width: 112, height: 33 }),
      h("div", {
        style: { width: 1.5, height: 34, background: "rgba(255,255,255,0.45)", margin: "0 20px" },
      }),
      h("div", { style: { fontSize: 38, fontWeight: 500, letterSpacing: -0.5 } }, "TugaBench"),
    ),
    ...lines.map((line, i) =>
      h(
        "div",
        {
          key: i,
          style: {
            fontSize: 64,
            lineHeight: 1.18,
            letterSpacing: -1.5,
            color: i === 0 ? "#ffffff" : "#d9dcff",
          },
        },
        line,
      ),
    ),
  );
  const res = new ImageResponse(el, {
    width: 1200,
    height: 630,
    fonts: [
      { name: "Inter", data: regular, weight: 400, style: "normal" },
      { name: "Inter", data: medium, weight: 500, style: "normal" },
    ],
  });
  const out = new URL(`../public/og-${locale}.png`, here);
  writeFileSync(out, Buffer.from(await res.arrayBuffer()));
  console.log("wrote", out.pathname);
}
