import { postsMeta } from "./posts";
import { writeupsMeta } from "./writeups";
import { cheatsheetFiles } from "./cheatsheets";

/** Every article on the site in one shape, whatever section it lives in. */
export type LibraryItem = {
  /** Address on the site, for example "/logs/badsuccessor". */
  path: string;
  kind: "Log" | "Writeup" | "Cheatsheet";
  title: string;
  excerpt: string;
  category: string;
  tags: string[];
  readTime: string;
  date: string;
};

const shortTitle = (title: string) =>
  title.replace(/ - (HackTheBox|TryHackMe)( Machine| Challenge)? Writeup$/, "");

export const library: LibraryItem[] = [
  ...postsMeta.map((p) => ({
    path: `/logs/${p.slug}`,
    kind: "Log" as const,
    title: p.title,
    excerpt: p.excerpt,
    category: p.category,
    tags: p.tags,
    readTime: p.readTime,
    date: p.date,
  })),
  ...writeupsMeta.map((w) => ({
    path: `/writeups/${w.slug}`,
    kind: "Writeup" as const,
    title: `${shortTitle(w.title)} (${w.platform})`,
    excerpt: w.excerpt,
    category: w.category ?? w.type,
    tags: [...w.tags, ...(w.os ? [w.os] : [])],
    readTime: w.readTime,
    date: w.date,
  })),
  ...cheatsheetFiles.map((c) => ({
    path: `/cheatsheet/${c.path}`,
    kind: "Cheatsheet" as const,
    title: c.meta.title ?? c.path,
    excerpt: c.meta.excerpt ?? "",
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
