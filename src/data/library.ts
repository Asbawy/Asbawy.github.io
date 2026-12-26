import { postsMeta } from "./posts";
import { writeupName, writeupsMeta, writeupTopic } from "./writeups";
import { cheatsheetFiles } from "./cheatsheets";
import { siteName } from "./article";
import type { Paint } from "@/components/museum/Wall";

/** Every article on the site in one shape, whatever section it lives in. */
export type LibraryItem = {
  /** Address on the site, for example "/logs/badsuccessor". */
  path: string;
  kind: "Research" | "Writeup" | "Cheatsheet";
  title: string;
  /** One to four words. */
  shortTitle: string;
  summary: string;
  /** Sculpture picture, for research posts. */
  art?: string;
  paint?: Paint;
  category: string;
  tags: string[];
  readTime: string;
  date: string;
};

export const library: LibraryItem[] = [
  ...postsMeta.map((p) => ({
    path: `/logs/${p.slug}`,
    kind: "Research" as const,
    title: p.cardTitle ?? p.title,
    shortTitle: p.shortTitle ?? p.title,
    summary: p.summary ?? p.excerpt,
    art: p.art,
    paint: p.paint,
    category: p.category,
    tags: p.tags,
    readTime: p.readTime,
    date: p.date,
  })),
  ...writeupsMeta.map((w) => ({
    path: `/writeups/${w.slug}`,
    kind: "Writeup" as const,
    title: `${writeupName(w)} (${siteName(w.platform)})`,
    shortTitle: writeupName(w),
    summary: w.summary ?? w.excerpt,
    category: writeupTopic(w),
    tags: [...w.tags, ...(w.os ? [w.os] : [])],
    readTime: w.readTime,
    date: w.date,
  })),
  ...cheatsheetFiles.map((c) => ({
    path: `/cheatsheet/${c.path}`,
    kind: "Cheatsheet" as const,
    title: c.meta.title ?? c.path,
    shortTitle: c.meta.shortTitle ?? c.meta.title ?? c.path,
    summary: c.meta.summary ?? c.meta.excerpt ?? "",
    paint: c.meta.paint,
    category: c.meta.category ?? "General",
    tags: c.meta.tags ?? [],
    readTime: c.meta.readTime ?? "",
    date: c.meta.updated ?? c.meta.date ?? "",
  })),
];

const byPath = new Map(library.map((item) => [item.path, item]));

export function getLibraryItem(path: string): LibraryItem {
  const item = byPath.get(path);
  if (!item) throw new Error(`No article at ${path}`);
  return item;
}
