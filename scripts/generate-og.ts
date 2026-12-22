import { mkdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { Resvg } from "@resvg/resvg-js";
import { listContent } from "../build/content-meta.ts";
import { learningPaths } from "../src/data/paths.ts";
import { ogImageName } from "../src/lib/seo.ts";

/** Draws one 1200 x 630 share image per page into public/og. */

const OUT = "public/og";
const FONT = {
  loadSystemFonts: false,
  fontFiles: ["scripts/fonts/inter-bold.ttf", "scripts/fonts/inter-regular.ttf"],
  defaultFontFamily: "Inter OG Regular",
};
const LOGO = readFileSync("public/eye-of-ra.png").toString("base64");
const TEXT_WIDTH = 1040;
const MAX_LINES = 4;

const ACCENT = { logs: "#22d3ee", writeups: "#34d399", cheatsheet: "#e879f9", site: "#34d399" };

const escapeXml = (s: string) =>
  s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

const widths = new Map<string, number>();
/** Width of bold text at 100px. */
function measure(text: string): number {
  let width = widths.get(text);
  if (width === undefined) {
    // The bars keep the outer spaces in the measured box.
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="9000" height="200"><text y="120" font-family="Inter OG Bold" font-size="100">${escapeXml(text)}</text></svg>`;
    width = new Resvg(svg, { font: FONT }).getBBox()?.width ?? 0;
    widths.set(text, width);
  }
  return width;
}

function wrap(title: string): { size: number; lines: string[] } {
  const words = title.split(/\s+/);
  const space = 28;
  for (const size of [76, 68, 60, 54, 48, 42]) {
    const max = (TEXT_WIDTH * 100) / size;
    const lines: string[][] = [[]];
    let used = 0;
    for (const word of words) {
      const w = measure(word);
      if (used && used + space + w > max) {
        lines.push([]);
        used = 0;
      }
      used += (used ? space : 0) + w;
      lines[lines.length - 1].push(word);
    }
    if (lines.length <= MAX_LINES) return { size, lines: lines.map((l) => l.join(" ")) };
  }
  throw new Error(`Title is too long for a share image: ${title}`);
}

function draw(name: string, title: string, label: string, accent: string) {
  const { size, lines } = wrap(title);
  const lineHeight = size * 1.16;
  const top = 330 - ((lines.length - 1) * lineHeight) / 2 + size * 0.3;
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="630">
  <rect width="1200" height="630" fill="#09090b"/>
  <rect width="1200" height="10" fill="${accent}"/>
  <text x="80" y="112" font-family="Inter OG Bold" font-size="30" fill="${accent}">${escapeXml(label)}</text>
  ${lines
    .map(
      (line, i) =>
        `<text x="80" y="${top + i * lineHeight}" font-family="Inter OG Bold" font-size="${size}" fill="#fafafa">${escapeXml(line)}</text>`,
    )
    .join("\n  ")}
  <circle cx="114" cy="544" r="34" fill="#ffffff"/>
  <image x="88" y="518" width="52" height="52" href="data:image/png;base64,${LOGO}"/>
  <text x="168" y="555" font-family="Inter OG Bold" font-size="32" fill="#fafafa">asbawy.com</text>
</svg>`;
  writeFileSync(join(OUT, `${name}.png`), new Resvg(svg, { font: FONT }).render().asPng());
}

rmSync(OUT, { recursive: true, force: true });
mkdirSync(OUT, { recursive: true });

const pages: [path: string, title: string, label: string][] = [
  ["/", "Security research, CTF writeups and cheatsheets", "Asbawy"],
  ["/logs", "Security research and dev logs", "Logs"],
  ["/writeups", "Hack The Box and TryHackMe writeups", "Writeups"],
  ["/cheatsheet", "Security cheatsheets", "Cheatsheets"],
  ["/paths", "Learning paths", "Asbawy"],
  ["/tools", "Pentest tools in your browser", "Tools"],
  ["/stats", "The blog in numbers", "Stats"],
  ["/about", "Mohammed Elkasabi (Asbawy)", "About"],
];
for (const [path, title, label] of pages) draw(ogImageName(path), title, label, ACCENT.site);
for (const p of learningPaths) {
  draw(ogImageName(`/paths/${p.id}`), `${p.title}: ${p.tagline}`, "Learning path", ACCENT.site);
}

const content = listContent();
for (const { kind, path, data } of content) {
  const label = {
    logs: `Research  ·  ${data.category}`,
    writeups: `${data.platform}  ·  ${data.difficulty}`,
    cheatsheet: `Cheatsheet  ·  ${data.category}`,
  }[kind];
  const title = data.title.replace(/ - (HackTheBox|TryHackMe)( Machine| Challenge)? Writeup$/, "");
  draw(ogImageName(path), kind === "writeups" ? `${title} writeup` : title, label, ACCENT[kind]);
}
console.log(`✓ ${pages.length + learningPaths.length + content.length} share images generated`);
