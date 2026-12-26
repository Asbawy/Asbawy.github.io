import { createFileRoute, Link, useHydrated, useNavigate } from "@tanstack/react-router";
import { Art, severityLine } from "@/components/museum/Art";
import { Chips } from "@/components/museum/Chips";
import { FilterNote } from "@/components/museum/FilterNote";
import { SiteLayout } from "@/components/museum/SiteLayout";
import { SceneWall } from "@/components/museum/Wall";
import { longDate, topicName } from "@/data/article";
import { postsMeta, type PostMeta } from "@/data/posts";
import { pageHead } from "@/lib/seo";

type LogsSearch = {
  q?: string;
  tag?: string;
  cat?: string;
};

export const Route = createFileRoute("/logs/")({
  validateSearch: (search: Record<string, unknown>): LogsSearch => {
    return {
      q: typeof search.q === "string" ? search.q : undefined,
      tag: typeof search.tag === "string" ? search.tag : undefined,
      cat: typeof search.cat === "string" ? search.cat : undefined,
    };
  },
  head: () =>
    pageHead({
      title: "Logs - Security Research & Dev Logs",
      description:
        "Security research and dev logs by Asbawy: vulnerability deep dives, exploit development, wireless and 5G attacks, malware tricks and threat intelligence.",
      path: "/logs",
    }),
  component: ResearchPage,
});

// Built from the posts, so a filter can never be empty or missing.
const TOPICS = [
  { value: "All", label: "All" },
  ...[...new Set(postsMeta.map((p) => p.category))].map((c) => ({
    value: c,
    label: topicName(c),
  })),
];

const same = (a: string, b: string) => a.toLowerCase() === b.toLowerCase();

function matches(p: PostMeta, { q, tag, cat }: LogsSearch): boolean {
  if (cat && !same(p.category, cat)) return false;
  if (tag && !p.tags.some((t) => same(t, tag))) return false;
  const text = [p.title, p.summary, p.excerpt, p.category, ...p.tags].join(" ").toLowerCase();
  return !q || text.includes(q.toLowerCase());
}

function ResearchPage() {
  const navigate = useNavigate({ from: Route.fullPath });
  const fromUrl = Route.useSearch();
  // The page is built without filters, so the first paint must not use them either.
  const search = useHydrated() ? fromUrl : {};
  const topic = TOPICS.find((t) => same(t.value, search.cat ?? "All"))?.value ?? "All";
  const shown = postsMeta.filter((p) => matches(p, search));
  const [first, ...rest] = shown;

  return (
    <SiteLayout tone="pale">
      <SceneWall paint="ochre" scene="bug">
        <h1 className="title-page">Research</h1>
        <p className="mt-4 max-w-[26rem] text-lg leading-snug">
          Real bugs, break-ins and techniques, and how each one works.
        </p>
      </SceneWall>

      <div className="room pt-10">
        <Chips
          label="Topic"
          options={TOPICS}
          value={topic}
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
        {first && <Featured post={first} />}
        <ul className="mt-12 grid gap-x-6 gap-y-12 sm:grid-cols-2 lg:grid-cols-3">
          {rest.map((p) => (
            <li key={p.slug}>
              <Link to="/logs/$slug" params={{ slug: p.slug }} className="group block">
                <Art name={p.art} className="aspect-square" />
                <h2 className="title-card mt-5 decoration-1 underline-offset-4 group-hover:underline">
                  {p.cardTitle ?? p.title}
                </h2>
                <p className="mt-2.5 leading-normal">{p.summary ?? p.excerpt}</p>
                <Facts post={p} />
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </SiteLayout>
  );
}

function Featured({ post: p }: { post: PostMeta }) {
  return (
    <Link
      to="/logs/$slug"
      params={{ slug: p.slug }}
      className="group mt-8 grid bg-card md:grid-cols-[52%_1fr]"
    >
      <Art name={p.art} className="aspect-square md:aspect-auto md:h-full md:min-h-[420px]" />
      <div className="flex flex-col justify-center px-5 py-8 md:px-10">
        <h2 className="font-display text-[1.75rem] leading-[1.15] tracking-tight decoration-1 underline-offset-[6px] group-hover:underline lg:text-[2.125rem]">
          {p.cardTitle ?? p.title}
        </h2>
        <p className="mt-4 text-lg leading-normal">{p.summary ?? p.excerpt}</p>
        <Facts post={p} />
      </div>
    </Link>
  );
}

function Facts({ post: p }: { post: PostMeta }) {
  return (
    <p className="mt-4 text-[0.9375rem] text-soft">
      {severityLine(topicName(p.category), p)}
      <br />
      {longDate(p.date)}, {p.readTime}
    </p>
  );
}
