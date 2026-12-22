import { readdirSync, readFileSync, existsSync } from "node:fs";
import { join, relative } from "node:path";
import { parse as parseYaml } from "yaml";

/** Shared by Vite, the sitemap, the RSS feed, the share images and the site check. */

export type ContentKind = "logs" | "writeups" | "cheatsheet";

export type ContentItem = {
  kind: ContentKind;
  /** Path inside the section, without the extension. */
  id: string;
  /** Address on the site, starting with a slash. */
  path: string;
  file: string;
  data: Record<string, unknown> & {
    title: string;
    description?: string;
    excerpt?: string;
    date?: string;
    updated?: string;
    category?: string;
    platform?: string;
    difficulty?: string;
    readTime: string;
  };
};

const SECTIONS: { kind: ContentKind; dir: string }[] = [
  { kind: "logs", dir: "src/data/posts" },
  { kind: "writeups", dir: "src/data/writeups" },
  { kind: "cheatsheet", dir: "src/data/cheatsheets" },
];

const WORDS_PER_MINUTE = 200;
const CODE_LINES_PER_MINUTE = 40;

/** Reading time from the real text: prose by words, code by lines. */
export function readingTime(body: string): string {
  let codeLines = 0;
  const prose = body
    .replace(/^```[^\n]*\n([\s\S]*?)^```/gm, (_, code: string) => {
      codeLines += code.split("\n").filter((l) => l.trim()).length;
      return " ";
    })
    .replace(/^(import|export) .*$/gm, " ")
    .replace(/<[^>]+>/g, " ")
    .replace(/!\[[^\]]*\]\([^)]*\)/g, " ")
    .replace(/\]\([^)]*\)/g, " ");
  const words = prose.split(/\s+/).filter((w) => /[\p{L}\p{N}]/u.test(w)).length;
  const minutes = words / WORDS_PER_MINUTE + codeLines / CODE_LINES_PER_MINUTE;
  return `${Math.max(1, Math.round(minutes))} min read`;
}

export function parseContent(raw: string): { data: ContentItem["data"]; body: string } {
  const match = raw.match(/^---\r?\n([\s\S]*?)\r?\n---/);
  const data = (match ? parseYaml(match[1]) : {}) ?? {};
  const body = match ? raw.slice(match[0].length) : raw;
  return { data: { ...data, readTime: readingTime(body) }, body };
}

export function listContent(root = process.cwd()): ContentItem[] {
  return SECTIONS.flatMap(({ kind, dir }) => {
    const base = join(root, dir);
    if (!existsSync(base)) return [];
    return readdirSync(base, { recursive: true })
      .map(String)
      .filter((f) => f.endsWith(".mdx") && !f.startsWith("templates"))
      .sort()
      .map((f) => {
        const file = join(base, f);
        const id = f.replace(/\\/g, "/").replace(/\.mdx$/, "");
        return {
          kind,
          id,
          path: `/${kind}/${id}`,
          file: relative(root, file),
          data: parseContent(readFileSync(file, "utf-8")).data,
        };
      });
  });
}
