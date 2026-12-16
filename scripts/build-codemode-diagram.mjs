// Run: npm i --no-save roughjs@4 && node scripts/build-codemode-diagram.mjs public/diagrams && cp public/diagrams/* docs/diagrams/ (MkDocs serves docs/, Astro serves public/)
// Builds the generic Code Mode architecture diagram as:
//  1. an Excalidraw scene (.excalidraw) that opens at excalidraw.com
//  2. a hand-drawn SVG rendered with rough.js (the library Excalidraw uses)
import { writeFileSync } from "node:fs";
import rough from "roughjs/bundled/rough.esm.js";

const out = process.argv[2];
const W = 1200, H = 860;
const gen = rough.generator();

const C = {
  ink: "#1e1e1e",
  blue: "#1971c2", blueFill: "#d0ebff",
  green: "#2f9e44", greenFill: "#d3f9d8",
  violet: "#6741d9", violetFill: "#e5dbff",
  grey: "#495057", greyFill: "#f1f3f5",
  amber: "#e8590c", amberFill: "#fff4e6",
};

const boxes = [];
const arrows = [];
const box = (id, x, y, w, h, title, sub, stroke, fill) => boxes.push({ id, x, y, w, h, title, sub, stroke, fill });

// Row 1: clients
const colW = 300, gap = 50, left = (W - (colW * 3 + gap * 2)) / 2;
const col = (i) => left + i * (colW + gap);
box("chat", col(0), 40, colW, 80, "Chat assistants", "ChatGPT · Claude · Gemini", C.grey, C.greyFill);
box("orch", col(1), 40, colW, 80, "Orchestrator", "Plans and delegates work", C.grey, C.greyFill);
box("code", col(2), 40, colW, 80, "Coding agents", "IDE · CLI · cloud agents", C.grey, C.greyFill);

// Core stack
const coreW = 760, coreX = (W - coreW) / 2;
box("gw", coreX, 190, coreW, 90, "MCP Gateway", "Discovery · Identity · Permissions", C.blue, C.blueFill);
box("cm", coreX, 330, coreW, 100, "Code Mode sandbox", "Model writes JavaScript · isolated runtime (QuickJS WASM or V8 isolate)", C.green, C.greenFill);
box("broker", coreX, 480, coreW, 90, "Execution broker", "Retry · Failover · Queue · Audit", C.violet, C.violetFill);

// Row 3: compute
box("ws", col(0), 630, colW, 80, "Workstation node", "Local GPU · dev tools", C.amber, C.amberFill);
box("srv", col(1), 630, colW, 80, "Server node", "Always-on runners", C.amber, C.amberFill);
box("cloud", col(2), 630, colW, 80, "Cloud APIs", "Models · SaaS · hosting", C.amber, C.amberFill);

// Row 4: tools
const tools = ["GitHub", "Kanban", "Vercel", "Terminal", "Ops"];
const tW = 180, tGap = 20, tLeft = (W - (tW * 5 + tGap * 4)) / 2;
tools.forEach((t, i) => box(`t${i}`, tLeft + i * (tW + tGap), 760, tW, 60, t, "", C.ink, "#ffffff"));

const byId = Object.fromEntries(boxes.map((b) => [b.id, b]));
const bottom = (b) => [b.x + b.w / 2, b.y + b.h];
const top = (b) => [b.x + b.w / 2, b.y];
const link = (a, b) => arrows.push({ from: bottom(byId[a]), to: top(byId[b]) });
["chat", "orch", "code"].forEach((id) => link(id, "gw"));
link("gw", "cm");
link("cm", "broker");
["ws", "srv", "cloud"].forEach((id) => link("broker", id));
// Dashed bus: every compute node can reach every tool.
const busY = 735;
const lines = [{ from: [tLeft + tW / 2, busY], to: [tLeft + 4 * (tW + tGap) + tW / 2, busY] }];
[col(0), col(1), col(2)].forEach((x) => lines.push({ from: [x + colW / 2, 710], to: [x + colW / 2, busY] }));
tools.forEach((_, i) => arrows.push({ from: [tLeft + i * (tW + tGap) + tW / 2, busY], to: [tLeft + i * (tW + tGap) + tW / 2, 760], dashed: true }));

// ---------- SVG ----------
const esc = (s) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
const pathsFor = (drawable, dash = "") =>
  gen.toPaths(drawable).map((p) =>
    `<path d="${p.d}" stroke="${p.stroke}" stroke-width="${p.strokeWidth}" fill="${p.fill || "none"}" stroke-linecap="round"${dash ? ` stroke-dasharray="${dash}"` : ""}/>`
  ).join("");

let svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" role="img" aria-labelledby="t d">
<title id="t">Generic MCP Code Mode architecture</title>
<desc id="d">Chat assistants, an orchestrator and coding agents connect to an MCP gateway. The gateway hands work to a Code Mode sandbox where the model writes JavaScript, then to an execution broker that routes calls to a workstation node, a server node or cloud APIs, which reach GitHub, Kanban, Vercel, terminal and ops tools.</desc>
<rect width="${W}" height="${H}" fill="#ffffff"/>
<g font-family="Helvetica, Arial, sans-serif">`;
let seed = 7;
for (const l of lines) {
  svg += pathsFor(gen.line(l.from[0], l.from[1], l.to[0], l.to[1], { stroke: C.ink, strokeWidth: 1.4, roughness: 1, seed: seed++ }), "8 7");
}
for (const a of arrows) {
  const [x1, y1] = a.from, [x2, y2] = a.to;
  const o = { stroke: C.ink, strokeWidth: 1.6, roughness: 1, seed: seed++ };
  svg += pathsFor(gen.line(x1, y1, x2, y2, o), a.dashed ? "8 7" : "");
  const ang = Math.atan2(y2 - y1, x2 - x1), L = 12;
  for (const s of [-0.45, 0.45]) {
    svg += pathsFor(gen.line(x2, y2, x2 - L * Math.cos(ang + s), y2 - L * Math.sin(ang + s), { ...o, seed: seed++ }));
  }
}
for (const b of boxes) {
  svg += pathsFor(gen.rectangle(b.x, b.y, b.w, b.h, {
    stroke: b.stroke, strokeWidth: 2, fill: b.fill, fillStyle: "hachure", hachureGap: 7, fillWeight: 1, roughness: 1.1, seed: seed++,
  }));
  const cx = b.x + b.w / 2;
  const ty = b.sub ? b.y + b.h / 2 - 6 : b.y + b.h / 2 + 7;
  svg += `<text x="${cx}" y="${ty}" text-anchor="middle" font-size="${b.h >= 90 ? 24 : 21}" font-weight="700" fill="${C.ink}">${esc(b.title)}</text>`;
  if (b.sub) svg += `<text x="${cx}" y="${ty + 26}" text-anchor="middle" font-size="16" fill="${C.grey}">${esc(b.sub)}</text>`;
}
svg += `</g></svg>\n`;
writeFileSync(`${out}/mcp-codemode-architecture.svg`, svg);

// ---------- Excalidraw scene ----------
let n = 1;
const id = () => `el${n++}`;
const base = (extra) => ({
  angle: 0, strokeWidth: 2, strokeStyle: "solid", roughness: 1, opacity: 100, groupIds: [], frameId: null,
  roundness: null, seed: n * 97, version: 1, versionNonce: n * 131, isDeleted: false, boundElements: [],
  updated: 1797400000000, link: null, locked: false, ...extra,
});
const elements = [];
for (const b of boxes) {
  const rid = id(), tid = id();
  elements.push(base({ id: rid, type: "rectangle", x: b.x, y: b.y, width: b.w, height: b.h,
    strokeColor: b.stroke, backgroundColor: b.fill, fillStyle: "hachure", boundElements: [{ type: "text", id: tid }] }));
  const text = b.sub ? `${b.title}\n${b.sub}` : b.title;
  elements.push(base({ id: tid, type: "text", x: b.x + 10, y: b.y + b.h / 2 - (b.sub ? 24 : 12), width: b.w - 20, height: b.sub ? 48 : 24,
    strokeColor: C.ink, backgroundColor: "transparent", fillStyle: "solid", text, originalText: text, fontSize: 18,
    fontFamily: 2, textAlign: "center", verticalAlign: "middle", containerId: rid, lineHeight: 1.25, autoResize: true }));
}
for (const a of arrows) {
  const [x1, y1] = a.from, [x2, y2] = a.to;
  elements.push(base({ id: id(), type: "arrow", x: x1, y: y1, width: x2 - x1, height: y2 - y1, strokeColor: C.ink,
    backgroundColor: "transparent", fillStyle: "solid", strokeStyle: a.dashed ? "dashed" : "solid", strokeWidth: 1,
    points: [[0, 0], [x2 - x1, y2 - y1]], lastCommittedPoint: null, startBinding: null, endBinding: null,
    startArrowhead: null, endArrowhead: "arrow", elbowed: false }));
}
for (const l of lines) {
  const [x1, y1] = l.from, [x2, y2] = l.to;
  elements.push(base({ id: id(), type: "line", x: x1, y: y1, width: x2 - x1, height: y2 - y1, strokeColor: C.ink,
    backgroundColor: "transparent", fillStyle: "solid", strokeStyle: "dashed", strokeWidth: 1,
    points: [[0, 0], [x2 - x1, y2 - y1]], lastCommittedPoint: null, startBinding: null, endBinding: null,
    startArrowhead: null, endArrowhead: null }));
}
writeFileSync(`${out}/mcp-codemode-architecture.excalidraw`, JSON.stringify({
  type: "excalidraw", version: 2, source: "https://baseline.bardenhagen.xyz", elements,
  appState: { gridSize: 20, viewBackgroundColor: "#ffffff" }, files: {},
}, null, 2));
console.log("wrote", boxes.length, "boxes,", arrows.length, "arrows");
