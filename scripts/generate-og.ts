import { mkdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { Resvg } from "@resvg/resvg-js";
import { listContent } from "../build/content-meta.ts";
import { ogImageName } from "../src/lib/seo.ts";

/**
 * Draws one 1200 x 630 share image per page into public/og: a sculpture against a painted wall,
 * with the title next to it. The walls in scripts/share-walls come from the studio in
 * scripts/sculptures.
 */

const OUT = "public/og";
const LIGHT = "Hepta Slab";
const BOLD = "Hanken Grotesk";
const FONT = {
  loadSystemFonts: false,
  fontFiles: ["scripts/fonts/hepta-slab-light.ttf", "scripts/fonts/hanken-grotesk-semibold.ttf"],
  defaultFontFamily: BOLD,
};
const LOGO = readFileSync("public/eye-of-ra.png").toString("base64");
const LEFT = 60;
const TITLE_WIDTH = 610;
const TEXT_WIDTH = 575;

const escapeXml = (s: string) =>
  s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

const widths = new Map<string, number>();
const weight = (font: string) => (font === LIGHT ? 300 : 600);

/** Width of a piece of text at 100px. */
function measure(text: string, font: string): number {
  const key = `${font}|${text}`;
  let width = widths.get(key);
  if (width === undefined) {
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="9000" height="200"><text y="120" font-family="${font}" font-weight="${weight(font)}" font-size="100">${escapeXml(text)}</text></svg>`;
    width = new Resvg(svg, { font: FONT }).getBBox()?.width ?? 0;
    widths.set(key, width);
  }
  return width;
}

/** The biggest size at which the text fits, cut into lines. */
function wrap(text: string, font: string, sizes: number[], maxLines: number) {
  for (const size of sizes) {
    const max = ((font === LIGHT ? TITLE_WIDTH : TEXT_WIDTH) * 100) / size;
    const lines: string[] = [];
    let line = "";
    for (const word of text.split(/\s+/)) {
      const longer = line ? `${line} ${word}` : word;
      if (line && measure(longer, font) > max) {
        lines.push(line);
        line = word;
      } else line = longer;
    }
    lines.push(line);
    if (lines.length <= maxLines && lines.every((l) => measure(l, font) <= max)) {
      return { size, lines };
    }
  }
  return null;
}

function fits<T>(text: string, wrapped: T | null): T {
  if (!wrapped)
    throw new Error(
      `This text is too long for a share image, add a shortTitle or a summary: ${text}`,
    );
  return wrapped;
}

type Card = {
  path: string;
  title: string;
  text: string;
  fact: string;
  wall: string;
  paint: string;
};

function draw({ path, title, text, fact, wall, paint }: Card) {
  // White words are hard to read on the two pale walls.
  const ink = paint === "ochre" || paint === "pink" ? "#1b1718" : "#ffffff";
  // Big on two lines, or a little smaller on three.
  const head =
    wrap(title, LIGHT, [112, 98, 86, 76], 2) ?? fits(title, wrap(title, LIGHT, [68, 60, 52], 3));
  const body = fits(text, wrap(text, BOLD, [30, 27, 25], 3));
  const picture = readFileSync(`scripts/share-walls/${wall}.jpg`).toString("base64");

  // Everything stands on the last line, so the text is set from the bottom up.
  const bodyLine = body.size * 1.36;
  const bodyTop = 572 - 50 - (body.lines.length - 1) * bodyLine;
  const headLine = head.size * 1.08;
  const headTop = bodyTop - body.size * 1.95 - (head.lines.length - 1) * headLine;
  const row = (line: string, y: number, font: string, size: number) =>
    `<text x="${LEFT}" y="${y.toFixed(1)}" font-family="${font}" font-weight="${weight(font)}" font-size="${size}">${escapeXml(line)}</text>`;

  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="630" fill="${ink}">
  <image width="1200" height="630" href="data:image/jpeg;base64,${picture}"/>
  <circle cx="86" cy="78" r="26" fill="#ffffff"/>
  <image x="66" y="58" width="40" height="40" href="data:image/png;base64,${LOGO}"/>
  <text x="126" y="89" font-family="${LIGHT}" font-weight="300" font-size="30" stroke="${ink}" stroke-width="0.9">Asbawy</text>
  ${head.lines.map((l, i) => row(l, headTop + i * headLine, LIGHT, head.size)).join("\n  ")}
  ${body.lines.map((l, i) => row(l, bodyTop + i * bodyLine, BOLD, body.size)).join("\n  ")}
  ${row(fact, 572, BOLD, 22)}
</svg>`;
  writeFileSync(
    join(OUT, `${ogImageName(path)}.png`),
    new Resvg(svg, { font: FONT }).render().asPng(),
  );
}

rmSync(OUT, { recursive: true, force: true });
mkdirSync(OUT, { recursive: true });

const pages: Card[] = (
  [
    ["/", "Asbawy", "Security research, CTF writeups and cheatsheets", "hacker", "red"],
    ["/logs", "Research", "Vulnerabilities, exploits and notes from the lab", "bug", "ochre"],
    ["/writeups", "Writeups", "Hack The Box and TryHackMe, step by step", "flag", "teal"],
    ["/cheatsheet", "Cheatsheets", "The commands I use, ready to copy", "key", "pink"],
    ["/tools", "Tools", "Small pentest tools that run in your browser", "laptop", "green"],
    ["/stats", "Stats", "The blog in numbers", "padlock", "blue"],
    ["/about", "About", "Cybersecurity engineer and penetration tester in Dubai", "hacker", "red"],
  ] as const
).map(([path, title, text, wall, paint]) => ({
  path,
  title,
  text,
  wall,
  paint,
  fact: "asbawy.com",
}));

const articles: Card[] = listContent().map(({ kind, path, data }) => {
  const title = String(data.shortTitle ?? data.title).replace(
    / - (HackTheBox|TryHackMe)( Machine| Challenge)? Writeup$/,
    "",
  );
  // A long text gives only its first sentence.
  const summary = String(data.summary ?? data.description);
  const text = summary.length > 130 ? summary.replace(/([.!?]) .*/s, "$1") : summary;
  const look = { wall: String(data.art), paint: String(data.paint) };
  if (kind === "logs") {
    const cve = path.match(/cve-\d{4}-\d+/i)?.[0].toUpperCase();
    return {
      path,
      title,
      text,
      fact: cve ?? String(data.category),
      ...look,
    };
  }
  if (kind === "writeups") {
    return { path, title, text, fact: `${data.platform}, ${data.difficulty}`, ...look };
  }
  return { path, title, text, fact: "Cheatsheet", ...look };
});

for (const card of [...pages, ...articles]) draw(card);
console.log(`✓ ${pages.length + articles.length} share images generated`);
