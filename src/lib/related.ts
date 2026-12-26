import { getLibraryItem, library, type LibraryItem } from "@/data/library";

const norm = (s: string) => s.toLowerCase().replace(/[\s_]+/g, "-");

function score(a: LibraryItem, b: LibraryItem): number {
  const tags = new Set(a.tags.map(norm));
  const shared = new Set(b.tags.map(norm).filter((t) => tags.has(t))).size;
  return shared * 2 + (norm(a.category) === norm(b.category) ? 3 : 0);
}

export type NextReads = {
  next: LibraryItem;
  related: LibraryItem[];
};

/** One clear next article, then three related ones from different sections where possible. */
export function getNextReads(path: string): NextReads {
  const current = getLibraryItem(path);
  const ranked = library
    .filter((item) => item.path !== path)
    .map((item) => ({ item, score: score(current, item) }))
    .sort((a, b) => b.score - a.score || b.item.date.localeCompare(a.item.date))
    .map((r) => r.item);

  const next = ranked[0];
  const rest = ranked.filter((item) => item !== next);
  const related: LibraryItem[] = [];
  for (const kind of ["Research", "Writeup", "Cheatsheet"] as const) {
    const best = rest.find((item) => item.kind === kind);
    if (best && score(current, best) > 0) related.push(best);
  }
  for (const item of rest) {
    if (related.length >= 3) break;
    if (!related.includes(item)) related.push(item);
  }
  return { next, related };
}
