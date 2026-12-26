import { getLibraryItem, library, type LibraryItem } from "@/data/library";

const norm = (s: string) => s.toLowerCase().replace(/[\s_]+/g, "-");

function score(a: LibraryItem, b: LibraryItem): number {
  const tags = new Set(a.tags.map(norm));
  const shared = new Set(b.tags.map(norm).filter((t) => tags.has(t))).size;
  return shared * 2 + (norm(a.category) === norm(b.category) ? 3 : 0);
}

export type NextReads = {
  /** Articles from the same section, the closest one first. */
  next: LibraryItem[];
  /** The closest article from each other section, if it has anything in common. */
  elsewhere: LibraryItem[];
};

export function getNextReads(path: string): NextReads {
  const current = getLibraryItem(path);
  const ranked = library
    .filter((item) => item.path !== path)
    .map((item) => ({ item, score: score(current, item) }))
    .sort((a, b) => b.score - a.score || b.item.date.localeCompare(a.item.date));

  return {
    next: ranked.filter(({ item }) => item.kind === current.kind).map(({ item }) => item),
    elsewhere: (["Research", "Writeup", "Cheatsheet"] as const)
      .filter((kind) => kind !== current.kind)
      .flatMap((kind) => ranked.find((r) => r.item.kind === kind && r.score > 0)?.item ?? []),
  };
}
