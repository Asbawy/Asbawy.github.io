import { createFileRoute, useHydrated, useNavigate } from "@tanstack/react-router";
import { Chips } from "@/components/museum/Chips";
import { FilterNote } from "@/components/museum/FilterNote";
import { SiteLayout } from "@/components/museum/SiteLayout";
import { SceneWall } from "@/components/museum/Wall";
import { WriteupRows } from "@/components/museum/WriteupRows";
import { siteName } from "@/data/article";
import { writeupsMeta } from "@/data/writeups";
import { pageHead } from "@/lib/seo";

type WriteupsSearch = { platform?: string; level?: string; tag?: string };

export const Route = createFileRoute("/writeups/")({
  validateSearch: (search: Record<string, unknown>): WriteupsSearch => ({
    platform: typeof search.platform === "string" ? search.platform : undefined,
    level: typeof search.level === "string" ? search.level : undefined,
    tag: typeof search.tag === "string" ? search.tag : undefined,
  }),
  head: () =>
    pageHead({
      title: "CTF Writeups - Asbawy",
      description:
        "Step-by-step Hack The Box and TryHackMe writeups by Asbawy: Active Directory, web attacks, reversing and cryptography, with the commands and the reasons.",
      path: "/writeups",
    }),
  component: WriteupsIndex,
});

const ALL = "All";

const LEVELS = [
  { value: ALL, label: "All levels" },
  ...["Very Easy", "Easy", "Medium", "Hard", "Insane"]
    .filter((level) => writeupsMeta.some((w) => w.difficulty === level))
    .map((level) => ({ value: level, label: level === "Very Easy" ? "Very easy" : level })),
];

const platforms = [...new Set(writeupsMeta.map((w) => w.platform))].sort();
const SITES = [
  { value: ALL, label: platforms.length === 2 ? "Both sites" : "All sites" },
  ...platforms.map((p) => ({ value: p as string, label: siteName(p) })),
];

const same = (a: string, b: string) => a.toLowerCase() === b.toLowerCase();

function WriteupsIndex() {
  const navigate = useNavigate({ from: Route.fullPath });
  const fromUrl = Route.useSearch();
  // The page is built without filters, so the first paint must not use them either.
  const search: WriteupsSearch = useHydrated() ? fromUrl : {};
  const level = LEVELS.find((l) => same(l.value, search.level ?? ALL))?.value ?? ALL;
  const site = SITES.find((s) => same(s.value, search.platform ?? ALL))?.value ?? ALL;

  const shown = writeupsMeta.filter(
    (w) =>
      (level === ALL || w.difficulty === level) &&
      (site === ALL || w.platform === site) &&
      (!search.tag || w.tags.some((t) => same(t, search.tag!))),
  );

  const choose = (part: WriteupsSearch) =>
    navigate({ search: (old) => ({ ...old, ...part }), replace: true, resetScroll: false });

  return (
    <SiteLayout tone="dark">
      <SceneWall paint="teal" scene="flag">
        <h1 className="title-page">Writeups</h1>
        <p className="mt-4 max-w-[27rem] text-lg leading-snug">
          How I solved {writeupsMeta.length} labs on Hack The Box and TryHackMe, from the first scan
          to root.
        </p>
      </SceneWall>

      <div className="room pt-10">
        <div className="mb-8 flex flex-wrap justify-between gap-x-10 gap-y-4">
          <Chips
            label="Difficulty"
            options={LEVELS}
            value={level}
            onChange={(v) => choose({ level: v === ALL ? undefined : v })}
          />
          <Chips
            label="Site"
            options={SITES}
            value={site}
            onChange={(v) => choose({ platform: v === ALL ? undefined : v })}
          />
        </div>
        <FilterNote
          count={shown.length}
          words={search.tag}
          isTag
          onClear={() => navigate({ search: {}, replace: true, resetScroll: false })}
        />
        {shown.length > 0 && (
          <div className={search.tag ? "mt-8" : ""}>
            <h2 className="sr-only">The list</h2>
            <WriteupRows writeups={shown} />
          </div>
        )}
      </div>
    </SiteLayout>
  );
}
