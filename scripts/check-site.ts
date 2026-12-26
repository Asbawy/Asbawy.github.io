import { existsSync, readdirSync, readFileSync, statSync } from "node:fs";
import { join } from "node:path";
import { listContent } from "../build/content-meta.ts";

/**
 * Checks the finished site in dist/client. Run it after `bun run build`.
 * Any problem makes the command fail, so a broken page never reaches readers.
 */

const DIST = "dist/client";
const SITE = "https://asbawy.com";
const MAX_IMAGE_KB = 200;

const problems: string[] = [];
const fail = (where: string, what: string) => problems.push(`${where}: ${what}`);

const files = readdirSync(DIST, { recursive: true, encoding: "utf8" }).map((f) =>
  f.replaceAll("\\", "/"),
);
const decode = (s: string) =>
  s
    .replaceAll("&quot;", '"')
    .replaceAll("&#x27;", "'")
    .replaceAll("&#39;", "'")
    .replaceAll("&lt;", "<")
    .replaceAll("&gt;", ">")
    .replaceAll("&amp;", "&");

type Page = { path: string; html: string; ids: Set<string> };
const pages = new Map<string, Page>();
// Hand-written pages with their own rules.
const SPECIAL = new Set([
  "404.html",
  "cheatsheet/Active Directory/Active_Directory_Cheatsheet.html",
]);

for (const file of files) {
  if (!file.endsWith(".html") || SPECIAL.has(file) || file.startsWith("google")) continue;
  const path = "/" + file.replace(/(^|\/)index\.html$/, "").replace(/\.html$/, "");
  const html = readFileSync(join(DIST, file), "utf8");
  const ids = new Set([...html.matchAll(/\sid="([^"]+)"/g)].map((m) => decode(m[1])));
  pages.set(path, { path, html, ids });
}

const all = (html: string, re: RegExp) => [...html.matchAll(re)].map((m) => decode(m[1]));

function checkHead({ path, html }: Page) {
  const canonical = all(html, /<link rel="canonical" href="([^"]*)"/g);
  const expected = SITE + (path === "/" ? "/" : encodeURI(path));
  if (canonical.length !== 1 || canonical[0] !== expected) {
    fail(path, `canonical should be ${expected}, found ${canonical.join(", ") || "none"}`);
  }
  if (all(html, /<title>([^<]*)<\/title>/g).length !== 1) fail(path, "needs exactly one title");

  const h1 = (html.match(/<h1[\s>]/g) ?? []).length;
  if (h1 !== 1) fail(path, `has ${h1} main headings (h1), needs 1`);

  const descriptions = all(html, /<meta name="description" content="([^"]*)"/g);
  if (descriptions.length !== 1) fail(path, `has ${descriptions.length} descriptions, needs 1`);
  else if (descriptions[0].length < 120 || descriptions[0].length > 160) {
    fail(path, `description has ${descriptions[0].length} characters, needs 120 to 160`);
  }

  const image = all(html, /<meta property="og:image" content="([^"]*)"/g)[0];
  if (!image?.startsWith(SITE)) fail(path, "has no share image");
  else if (!existsSync(join(DIST, decodeURI(new URL(image).pathname)))) {
    fail(path, `share image is missing: ${image}`);
  }
}

/** Browsers move blocks out of a paragraph, and React then builds the whole page again. */
function checkParagraphs({ path, html }: Page) {
  const block = /<p[\s>](?:(?!<\/p>)[\s\S])*?<(figure|div|p|ul|ol|pre|table|h[1-6])[\s>]/;
  const found = html.match(block);
  if (found) fail(path, `has a <${found[1]}> inside a <p>`);
}

/** React leaves this mark where a part of the page crashed during the build. */
function checkCrashes({ path, html }: Page) {
  if (html.includes("<!--$!-->")) fail(path, "has a part that crashed during the build");
}

/** The painted walls are backgrounds, so the image check below does not see them. */
function checkWalls({ path, html }: Page) {
  for (const src of new Set(all(html, /url\((\/images\/museum\/[^)]+)\)/g))) {
    if (!existsSync(join(DIST, src))) fail(path, `missing wall picture ${src}`);
  }
}

function checkLinks({ path, html }: Page) {
  for (const href of new Set(all(html, /<a\s[^>]*?href="([^"]*)"/g))) {
    const url = new URL(href, SITE + path);
    if (url.origin !== SITE) continue;
    const target = decodeURI(url.pathname).replace(/(.)\/$/, "$1");
    const page = pages.get(target);
    if (!page) {
      if (!existsSync(join(DIST, target))) fail(path, `dead link ${href}`);
    } else if (url.hash && url.hash !== "#search") {
      const id = decodeURIComponent(url.hash.slice(1));
      if (!page.ids.has(id)) fail(path, `link to a missing section ${href}`);
    }
  }
  for (const src of new Set(all(html, /<img\s[^>]*?src="([^"]*)"/g))) {
    if (/^https?:/.test(src)) fail(path, `image from another site: ${src}`);
    else if (src.startsWith("/") && !existsSync(join(DIST, decodeURI(src)))) {
      fail(path, `missing image ${src}`);
    }
  }
}

for (const page of pages.values()) {
  checkHead(page);
  checkParagraphs(page);
  checkCrashes(page);
  checkWalls(page);
  checkLinks(page);
}

const content = listContent();
for (const { path, file } of content) {
  if (!pages.has(path)) fail(file, `was not built as ${path}`);
  const source = readFileSync(file, "utf8");
  if (/i\.imgur\.com/.test(source)) fail(file, "uses an Imgur image, save it in public/images");
  // A masked flag such as HTB{...} is fine, a real one is not.
  const flag =
    source.match(/\b(?:HTB|THM)\{(?!YOUR_)[A-Za-z0-9_!@$?-]{6,}\}/) ??
    source.match(/<SpoilerFlag[^>]*\sflag=/);
  if (flag) fail(file, `publishes a real flag (${flag[0].slice(0, 7)}...)`);
}

const feed = readFileSync(join(DIST, "feed.xml"), "utf8");
const feedItems = (feed.match(/<item>/g) ?? []).length;
if (feedItems !== content.length)
  fail("feed.xml", `${feedItems} items for ${content.length} articles`);

const sitemap = all(readFileSync(join(DIST, "sitemap.xml"), "utf8"), /<loc>([^<]*)<\/loc>/g);
const inSitemap = new Set(sitemap.map((u) => decodeURI(new URL(u).pathname)));
for (const path of pages.keys()) if (!inSitemap.has(path)) fail("sitemap.xml", `misses ${path}`);
for (const path of inSitemap)
  if (!pages.has(path)) fail("sitemap.xml", `lists unknown page ${path}`);

for (const file of files) {
  if (!file.startsWith("images/") || !/\.(webp|png|jpe?g|gif|avif)$/.test(file)) continue;
  const kb = statSync(join(DIST, file)).size / 1024;
  if (kb > MAX_IMAGE_KB) fail(file, `is ${Math.round(kb)} KB, the limit is ${MAX_IMAGE_KB} KB`);
}

if (problems.length) {
  console.error(`✗ ${problems.length} problems found:\n`);
  for (const p of problems) console.error(`  ${p}`);
  process.exit(1);
}
console.log(`✓ ${pages.size} pages, ${content.length} articles and all their links are fine`);
