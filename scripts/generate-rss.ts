import { writeFileSync } from "node:fs";
import { listContent } from "../build/content-meta.ts";

const BASE_URL = "https://asbawy.com";

const escapeXml = (s: string) =>
  s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

const items = listContent()
  .map(({ path, file, data }) => {
    if (!data.date) throw new Error(`${file} has no date`);
    return { ...data, date: data.date, link: `${BASE_URL}${encodeURI(path)}` };
  })
  .sort((a, b) => b.date.localeCompare(a.date) || a.title.localeCompare(b.title));

const toRfc822 = (date: string) => new Date(`${date}T00:00:00Z`).toUTCString();

const xml = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">
  <channel>
    <title>Asbawy Blog</title>
    <description>Security research, CTF writeups and cheatsheets by Asbawy.</description>
    <link>${BASE_URL}</link>
    <language>en</language>
    <atom:link href="${BASE_URL}/feed.xml" rel="self" type="application/rss+xml" />
    <lastBuildDate>${toRfc822(items[0].date)}</lastBuildDate>
${items
  .map(
    (item) => `    <item>
      <title>${escapeXml(item.title)}</title>
      <description>${escapeXml(item.excerpt ?? item.description ?? "")}</description>
      <link>${item.link}</link>
      <guid>${item.link}</guid>
      <pubDate>${toRfc822(item.date)}</pubDate>
    </item>`,
  )
  .join("\n")}
  </channel>
</rss>
`;

writeFileSync("public/feed.xml", xml);
console.log(`✓ feed.xml generated with ${items.length} items`);
