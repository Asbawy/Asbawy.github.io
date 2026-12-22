import { getLibraryItem, library, type LibraryItem } from "@/data/library";
import { learningPaths } from "@/data/paths";

const norm = (s: string) => s.toLowerCase().replace(/[\s_]+/g, "-");

function score(a: LibraryItem, b: LibraryItem): number {
  const tags = new Set(a.tags.map(norm));
  const shared = new Set(b.tags.map(norm).filter((t) => tags.has(t))).size;
  return shared * 2 + (norm(a.category) === norm(b.category) ? 3 : 0);
}

export type NextReads = {
  next: LibraryItem;
  /** Set when `next` is the following step of a learning path. */
  pathTitle?: string;
  pathId?: string;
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

  let next = ranked[0];
  let pathTitle: string | undefined;
  let pathId: string | undefined;
  for (const p of learningPaths) {
    const i = p.steps.findIndex((s) => s.path === path);
    if (i >= 0 && i < p.steps.length - 1) {
      next = getLibraryItem(p.steps[i + 1].path);
      pathTitle = p.title;
      pathId = p.id;
      break;
    }
  }

  const rest = ranked.filter((item) => item !== next);
  const related: LibraryItem[] = [];
  for (const kind of ["Log", "Writeup", "Cheatsheet"] as const) {
    const best = rest.find((item) => item.kind === kind);
    if (best && score(current, best) > 0) related.push(best);
  }
  for (const item of rest) {
    if (related.length >= 3) break;
    if (!related.includes(item)) related.push(item);
  }
  return { next, pathTitle, pathId, related };
}
