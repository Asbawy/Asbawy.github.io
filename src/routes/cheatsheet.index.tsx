import { createFileRoute, getRouteApi, useHydrated, useNavigate } from "@tanstack/react-router";
import { CheatsheetCards } from "@/components/museum/CheatsheetCards";
import { Chips } from "@/components/museum/Chips";
import { FilterNote } from "@/components/museum/FilterNote";
import { SiteLayout } from "@/components/museum/SiteLayout";
import { SceneWall } from "@/components/museum/Wall";
import { cheatsheetFiles, type CheatsheetEntry } from "@/data/cheatsheets";
import { pageHead } from "@/lib/seo";
import type { CheatsheetSearch } from "./cheatsheet";

const parent = getRouteApi("/cheatsheet");

export const Route = createFileRoute("/cheatsheet/")({
  head: () =>
    pageHead({
      title: "Security Cheatsheets - Asbawy",
      description:
        "Copy-ready security cheatsheets by Asbawy: Active Directory attacks, NetExec, MSFvenom, Linux privilege escalation, shell upgrades and file transfers.",
      path: "/cheatsheet",
    }),
  component: CheatsheetIndex,
});

const same = (a: string, b: string) => a.toLowerCase() === b.toLowerCase();
const groupOf = (c: CheatsheetEntry) => c.meta.category ?? "General";

// Tools first, then the subjects, and the newest first inside each group.
const ORDER = ["Tools", "Active Directory", "Linux"];
const rank = (c: CheatsheetEntry) => {
  const at = ORDER.indexOf(groupOf(c));
  return at < 0 ? ORDER.length : at;
};
const SHEETS = [...cheatsheetFiles].sort(
  (a, b) => rank(a) - rank(b) || (b.meta.updated ?? "").localeCompare(a.meta.updated ?? ""),
);

const GROUPS = ["All", ...new Set(SHEETS.map(groupOf))].map((g) => ({ value: g, label: g }));

function matches({ path, meta }: CheatsheetEntry, { q, tag, cat }: CheatsheetSearch): boolean {
  if (cat && !same(groupOf({ path, meta }), cat)) return false;
  if (tag && !meta.tags?.some((t) => same(t, tag))) return false;
  const text = [path, meta.title, meta.shortTitle, meta.summary, meta.excerpt, meta.category]
    .concat(meta.tags)
    .join(" ")
    .toLowerCase();
  return (q ?? "")
    .toLowerCase()
    .split(" ")
    .every((word) => text.includes(word));
}

function CheatsheetIndex() {
  const navigate = useNavigate({ from: "/cheatsheet" });
  const fromUrl = parent.useSearch();
  // The page is built without filters, so the first paint must not use them either.
  const search: CheatsheetSearch = useHydrated() ? fromUrl : {};
  const group = GROUPS.find((g) => same(g.value, search.cat ?? "All"))?.value ?? "All";
  const shown = SHEETS.filter((c) => matches(c, search));

  return (
    <SiteLayout tone="pale">
      <SceneWall paint="pink" scene="key">
        <h1 className="title-page">Cheatsheets</h1>
        <p className="mt-4 max-w-[27rem] text-lg leading-snug">
          The commands I keep looking up, so you can copy them too.
        </p>
      </SceneWall>

      <div className="room pt-10">
        <Chips
          label="Subject"
          options={GROUPS}
          value={group}
          onChange={(cat) =>
            navigate({
              search: (old) => ({ ...old, cat: cat === "All" ? undefined : cat }),
              replace: true,
              resetScroll: false,
            })
          }
        />
        <FilterNote
          count={shown.length}
          words={search.tag ?? search.q}
          isTag={Boolean(search.tag)}
          onClear={() => navigate({ search: {}, replace: true, resetScroll: false })}
        />
        <div className="mt-8">
          <h2 className="sr-only">The cards</h2>
          <CheatsheetCards sheets={shown} />
        </div>
      </div>
    </SiteLayout>
  );
}
