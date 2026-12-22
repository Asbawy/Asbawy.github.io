import { writeFileSync } from "node:fs";
import { listContent } from "../build/content-meta.ts";
import { learningPaths } from "../src/data/paths.ts";

const BASE_URL = "https://asbawy.com";

const content = listContent();
const newest = (kind?: string) =>
  content
    .filter((c) => !kind || c.kind === kind)
    .map((c) => c.data.updated ?? c.data.date ?? "")
    .sort()
    .at(-1);

// Only pages with a real change date get one: search engines ignore dates they cannot trust.
const entries: { path: string; lastmod?: string }[] = [
  { path: "/", lastmod: newest() },
  { path: "/logs", lastmod: newest("logs") },
  { path: "/writeups", lastmod: newest("writeups") },
  { path: "/cheatsheet", lastmod: newest("cheatsheet") },
  { path: "/paths" },
  ...learningPaths.map((p) => ({ path: `/paths/${p.id}` })),
  { path: "/tools" },
  { path: "/stats", lastmod: newest() },
  { path: "/about" },
  ...content.map((c) => ({ path: c.path, lastmod: c.data.updated ?? c.data.date })),
];

const urls = entries.map(({ path, lastmod }) =>
  [
    "  <url>",
    `    <loc>${BASE_URL}${encodeURI(path)}</loc>`,
    ...(lastmod ? [`    <lastmod>${lastmod}</lastmod>`] : []),
    "  </url>",
  ].join("\n"),
);

writeFileSync(
  "public/sitemap.xml",
  [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">',
    ...urls,
    "</urlset>",
    "",
  ].join("\n"),
);
console.log(`✓ sitemap.xml generated with ${entries.length} URLs`);
