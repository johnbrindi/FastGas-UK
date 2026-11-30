// Generates original placeholder product/category illustrations as SVG.
import { writeFileSync, mkdirSync } from "node:fs";

const out = (p, svg) => { mkdirSync(p.split("/").slice(0, -1).join("/"), { recursive: true }); writeFileSync(p, svg.trim() + "\n"); };
const frame = (body, { bg = "#f4f5f9", accent = "#6b5ad4" } = {}) => `
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 800" width="800" height="800">
  <defs>
    <linearGradient id="metal" x1="0" x2="1"><stop offset="0" stop-color="#9aa0aa"/><stop offset=".35" stop-color="#f1f2f5"/><stop offset=".6" stop-color="#c9ccd3"/><stop offset="1" stop-color="#7d838d"/></linearGradient>
    <linearGradient id="dark" x1="0" x2="1"><stop offset="0" stop-color="#111"/><stop offset=".4" stop-color="#3a3a3f"/><stop offset="1" stop-color="#0b0b0b"/></linearGradient>
    <linearGradient id="acc" x1="0" x2="1"><stop offset="0" stop-color="${accent}"/><stop offset=".45" stop-color="#a89cf5"/><stop offset="1" stop-color="${accent}"/></linearGradient>
    <radialGradient id="glow" cx=".5" cy=".45" r=".6"><stop offset="0" stop-color="#ffffff"/><stop offset="1" stop-color="${bg}"/></radialGradient>
  </defs>
  <rect width="800" height="800" fill="url(#glow)"/>
  <ellipse cx="400" cy="690" rx="250" ry="26" fill="#000" opacity=".08"/>
  ${body}
</svg>`;

const label = (x, y, w, text, sub, color = "#fff") => `
  <text x="${x + w / 2}" y="${y}" text-anchor="middle" font-family="Georgia, serif" font-size="34" font-weight="700" fill="${color}">${text}</text>
  ${sub ? `<text x="${x + w / 2}" y="${y + 34}" text-anchor="middle" font-family="Arial, sans-serif" font-size="18" letter-spacing="3" fill="${color}" opacity=".8">${sub}</text>` : ""}`;

const chargerBox = (count, accent, title) => frame(`
  <g transform="translate(170 190)">
    <polygon points="0,60 380,60 460,0 80,0" fill="#e8e6f7"/>
    <polygon points="380,60 460,0 460,420 380,480" fill="${accent}" opacity=".75"/>
    <rect x="0" y="60" width="380" height="420" fill="url(#acc)"/>
    <rect x="28" y="96" width="324" height="4" fill="#fff" opacity=".5"/>
    ${label(0, 210, 380, title, "CULINARY GRADE E942")}
    <text x="190" y="330" text-anchor="middle" font-family="Arial, sans-serif" font-size="96" font-weight="800" fill="#fff">${count}</text>
    <text x="190" y="372" text-anchor="middle" font-family="Arial, sans-serif" font-size="20" letter-spacing="4" fill="#fff" opacity=".85">× 8G CHARGERS</text>
    <text x="190" y="450" text-anchor="middle" font-family="Arial, sans-serif" font-size="14" letter-spacing="2" fill="#fff" opacity=".7">18+ · FOR CULINARY USE ONLY</text>
  </g>
`, { accent });

const cylinder = (grams, body = "url(#metal)", title = "sellingGas", withReg = false) => frame(`
  <g transform="translate(290 120)">
    <rect x="70" y="0" width="80" height="40" rx="8" fill="url(#dark)"/>
    <rect x="85" y="34" width="50" height="40" fill="url(#metal)"/>
    ${withReg ? `<g transform="translate(150 10)"><circle cx="60" cy="30" r="44" fill="url(#metal)" stroke="#555" stroke-width="4"/><circle cx="60" cy="30" r="30" fill="#fff"/><line x1="60" y1="30" x2="78" y2="14" stroke="#cc272e" stroke-width="4"/><rect x="-10" y="22" width="30" height="16" fill="url(#metal)"/></g>` : ""}
    <path d="M30 120 Q30 70 110 70 Q190 70 190 120 L190 540 Q190 570 160 570 L60 570 Q30 570 30 540 Z" fill="${body}"/>
    <rect x="30" y="230" width="160" height="200" fill="#0b0b0b" opacity=".85"/>
    ${label(30, 300, 160, title, "", "#fff")}
    <text x="110" y="370" text-anchor="middle" font-family="Arial, sans-serif" font-size="44" font-weight="800" fill="#a89cf5">${grams}</text>
    <text x="110" y="405" text-anchor="middle" font-family="Arial, sans-serif" font-size="13" letter-spacing="2" fill="#fff" opacity=".75">CULINARY N2O</text>
  </g>`);

const whipper = (size, color = "url(#metal)") => frame(`
  <g transform="translate(300 110)">
    <rect x="60" y="0" width="80" height="18" rx="6" fill="url(#dark)"/>
    <path d="M80 18 L120 18 L118 70 L82 70 Z" fill="url(#metal)"/>
    <path d="M140 40 Q220 40 230 120 L215 125 Q205 70 140 70 Z" fill="url(#dark)"/>
    <rect x="20" y="70" width="160" height="70" rx="14" fill="url(#dark)"/>
    <rect x="30" y="140" width="140" height="420" rx="24" fill="${color}"/>
    <rect x="30" y="300" width="140" height="70" fill="#0b0b0b" opacity=".8"/>
    <text x="100" y="345" text-anchor="middle" font-family="Georgia, serif" font-size="30" font-weight="700" fill="#fff">${size}</text>
    <rect x="30" y="540" width="140" height="24" rx="10" fill="#000" opacity=".2"/>
  </g>`);

const regulator = () => frame(`
  <g transform="translate(160 220)">
    <circle cx="200" cy="140" r="120" fill="url(#metal)" stroke="#444" stroke-width="8"/>
    <circle cx="200" cy="140" r="92" fill="#fff"/>
    ${Array.from({ length: 11 }, (_, i) => { const a = (-210 + i * 24) * Math.PI / 180; return `<line x1="${200 + Math.cos(a) * 78}" y1="${140 + Math.sin(a) * 78}" x2="${200 + Math.cos(a) * 90}" y2="${140 + Math.sin(a) * 90}" stroke="#111" stroke-width="4"/>`; }).join("")}
    <line x1="200" y1="140" x2="250" y2="90" stroke="#cc272e" stroke-width="6" stroke-linecap="round"/>
    <circle cx="200" cy="140" r="10" fill="#111"/>
    <text x="200" y="200" text-anchor="middle" font-family="Arial, sans-serif" font-size="16" fill="#111">BAR</text>
    <rect x="160" y="260" width="80" height="80" fill="url(#metal)"/>
    <rect x="320" y="270" width="140" height="40" rx="8" fill="url(#metal)"/>
    <path d="M460 290 C 560 290, 520 450, 380 430" stroke="#6b5ad4" stroke-width="22" fill="none" stroke-linecap="round"/>
    <rect x="175" y="340" width="50" height="60" fill="url(#dark)"/>
  </g>`);

const nozzles = () => frame(`
  <g transform="translate(140 260)">${[0, 1, 2, 3].map((i) => `
    <g transform="translate(${i * 135} ${i % 2 ? 40 : 0})">
      <path d="M20 0 L100 0 L80 200 L40 200 Z" fill="url(#metal)"/>
      <path d="M40 200 L80 200 L70 250 L50 250 Z" fill="url(#metal)"/>
      ${Array.from({ length: 5 }, (_, j) => `<line x1="${44 + j * 8}" y1="205" x2="${50 + j * 5}" y2="248" stroke="#666" stroke-width="2"/>`).join("")}
    </g>`).join("")}
  </g>`);

const co2 = () => frame(`
  <g transform="translate(200 210)">
    <rect x="0" y="40" width="200" height="320" rx="20" fill="#2b6cb0"/>
    <text x="100" y="180" text-anchor="middle" font-family="Georgia, serif" font-size="36" font-weight="700" fill="#fff">CO₂</text>
    <text x="100" y="220" text-anchor="middle" font-family="Arial, sans-serif" font-size="16" letter-spacing="3" fill="#fff">SODA CHARGERS</text>
    ${[0, 1, 2].map((i) => `<g transform="translate(${250 + i * 60} ${120 + i * 20})"><rect width="36" height="110" rx="18" fill="url(#metal)"/><rect x="12" y="-14" width="12" height="18" rx="3" fill="url(#metal)"/></g>`).join("")}
  </g>`);

const tradeCase = (title) => frame(`
  <g transform="translate(150 170)">${[[0, 240], [260, 240], [130, 0]].map(([x, y]) => `
    <g transform="translate(${x} ${y})">
      <polygon points="0,40 230,40 250,20 20,20" fill="#ddd6c4"/>
      <polygon points="230,40 250,20 250,220 230,240" fill="#a88c5f"/>
      <rect x="0" y="40" width="230" height="200" fill="#c7a875"/>
      <rect x="0" y="120" width="230" height="20" fill="#6b5ad4" opacity=".9"/>
      <text x="115" y="190" text-anchor="middle" font-family="Arial, sans-serif" font-size="16" letter-spacing="3" fill="#3d2f17">${title}</text>
    </g>`).join("")}
  </g>`);

const cleaning = () => frame(`
  <g transform="translate(180 220)">
    <rect x="0" y="180" width="440" height="40" rx="20" fill="url(#dark)"/>
    ${Array.from({ length: 14 }, (_, i) => `<line x1="${300 + i * 9}" y1="160" x2="${300 + i * 9}" y2="240" stroke="#6b5ad4" stroke-width="5"/>`).join("")}
    <rect x="40" y="40" width="300" height="24" rx="12" fill="url(#dark)"/>
    ${Array.from({ length: 10 }, (_, i) => `<line x1="${260 + i * 8}" y1="24" x2="${260 + i * 8}" y2="80" stroke="#a89cf5" stroke-width="4"/>`).join("")}
    <circle cx="120" cy="330" r="50" fill="url(#metal)"/><circle cx="240" cy="340" r="36" fill="url(#metal)"/><circle cx="340" cy="335" r="28" fill="url(#metal)"/>
  </g>`);

const P = "public/images/products/";
out(P + "chargers-24.svg", chargerBox(24, "#6b5ad4", "sellingGas"));
out(P + "chargers-50.svg", chargerBox(50, "#4b3fb0", "sellingGas"));
out(P + "chargers-100.svg", chargerBox(100, "#2f2770", "sellingGas Pro"));
out(P + "chargers-600.svg", chargerBox(600, "#111111", "Trade Carton"));
out(P + "cylinder-615.svg", cylinder("615g"));
out(P + "cylinder-615-regulator.svg", cylinder("615g", "url(#metal)", "sellingGas", true));
out(P + "cylinder-2kg.svg", cylinder("2kg", "url(#dark)", "Pro 2kg", true));
out(P + "whipper-500.svg", whipper("0.5L"));
out(P + "whipper-1000.svg", whipper("1.0L"));
out(P + "whipper-1000-black.svg", whipper("1.0L", "url(#dark)"));
out(P + "regulator.svg", regulator());
out(P + "nozzles.svg", nozzles());
out(P + "co2-chargers.svg", co2());
out(P + "trade-case.svg", tradeCase("TRADE CASE"));
out(P + "pallet.svg", tradeCase("TRADE PALLET"));
out(P + "cleaning-kit.svg", cleaning());

const C = "public/images/categories/";
out(C + "cream-chargers.svg", chargerBox(50, "#6b5ad4", "Chargers"));
out(C + "cylinders.svg", cylinder("615g", "url(#metal)", "Cylinders", true));
out(C + "whippers.svg", whipper("1.0L"));
out(C + "accessories.svg", nozzles());
out(C + "soda.svg", co2());
out(C + "trade.svg", tradeCase("TRADE"));

out("public/images/banners/hero.svg", `
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1600 700" width="1600" height="700">
  <defs>
    <linearGradient id="bg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#020202"/><stop offset="1" stop-color="#1a1530"/></linearGradient>
    <linearGradient id="metal" x1="0" x2="1"><stop offset="0" stop-color="#6d727c"/><stop offset=".35" stop-color="#e8e9ee"/><stop offset=".6" stop-color="#b9bcc4"/><stop offset="1" stop-color="#5d626b"/></linearGradient>
    <radialGradient id="g" cx=".75" cy=".5" r=".5"><stop offset="0" stop-color="#6b5ad4" stop-opacity=".55"/><stop offset="1" stop-color="#6b5ad4" stop-opacity="0"/></radialGradient>
  </defs>
  <rect width="1600" height="700" fill="url(#bg)"/>
  <rect width="1600" height="700" fill="url(#g)"/>
  ${[0, 1, 2].map((i) => `<g transform="translate(${1000 + i * 150} ${150 + (i === 1 ? -40 : 0)})">
    <rect x="45" y="0" width="60" height="30" rx="6" fill="#111"/><rect x="55" y="26" width="40" height="34" fill="url(#metal)"/>
    <path d="M10 100 Q10 60 75 60 Q140 60 140 100 L140 460 Q140 480 120 480 L30 480 Q10 480 10 460 Z" fill="url(#metal)"/>
    <rect x="10" y="200" width="130" height="150" fill="#0b0b0b" opacity=".85"/>
    <text x="75" y="285" text-anchor="middle" font-family="Arial" font-size="30" font-weight="800" fill="#a89cf5">${["615g", "2kg", "615g"][i]}</text>
  </g>`).join("")}
</svg>`);
console.log("images generated");
