import { createFileRoute, Link } from "@tanstack/react-router";
import { useState } from "react";
import { SiteLayout } from "@/components/museum/SiteLayout";
import { siteName, topicName } from "@/data/article";
import { cheatsheetFiles } from "@/data/cheatsheets";
import { library } from "@/data/library";
import { postsMeta } from "@/data/posts";
import { writeupsMeta } from "@/data/writeups";
import { openSearch } from "@/lib/open-search";
import { pageHead } from "@/lib/seo";

export const Route = createFileRoute("/stats")({
  head: () =>
    pageHead({
      title: "Stats - Asbawy Blog",
      description:
        "What is on this blog in numbers: writeups by platform and difficulty, research logs by category, cheatsheets, and every tag you can browse by topic.",
      path: "/stats",
    }),
  component: StatsPage,
});

type Count = { name: string; count: number };

/** Counts each value. In the given order when there is one, the biggest first when there is not. */
function countBy(values: string[], order?: string[]): Count[] {
  const counts = new Map<string, number>();
  for (const value of values) counts.set(value, (counts.get(value) ?? 0) + 1);
  const rows = [...counts].map(([name, count]) => ({ name, count }));
  return order
    ? rows.sort((a, b) => order.indexOf(a.name) - order.indexOf(b.name))
    : rows.sort((a, b) => b.count - a.count);
}

const sentence = (text: string) => text.charAt(0).toUpperCase() + text.slice(1).toLowerCase();

const SECTIONS = [
  {
    title: "Writeups",
    label: "Writeups",
    to: "/writeups",
    total: writeupsMeta.length,
    wall: "bg-[#2c4687]",
    bar: "bg-(--bar-blue)",
    charts: [
      {
        title: "By difficulty",
        rows: countBy(
          writeupsMeta.map((w) => sentence(w.difficulty)),
          ["Very easy", "Easy", "Medium", "Hard", "Insane"],
        ),
      },
      { title: "By site", rows: countBy(writeupsMeta.map((w) => siteName(w.platform))) },
    ],
  },
  {
    title: "Research",
    label: "Research posts",
    to: "/logs",
    total: postsMeta.length,
    wall: "bg-[#8e2b29]",
    bar: "bg-(--bar-red)",
    charts: [
      {
        title: "By severity",
        rows: countBy(
          postsMeta.map((p) => sentence(p.severity)),
          ["Critical", "High", "Medium", "Low"],
        ),
      },
      { title: "By topic", rows: countBy(postsMeta.map((p) => topicName(p.category))) },
    ],
  },
  {
    title: "Cheatsheets",
    label: "Cheatsheets",
    to: "/cheatsheet",
    total: cheatsheetFiles.length,
    wall: "bg-[#1f5442]",
    bar: "bg-(--bar-green)",
    charts: [
      {
        title: "By level",
        rows: countBy(
          cheatsheetFiles.map((c) => sentence(c.meta.difficulty ?? "Intermediate")),
          ["Beginner", "Intermediate", "Advanced"],
        ),
      },
      {
        title: "By topic",
        rows: countBy(cheatsheetFiles.map((c) => topicName(c.meta.category ?? "General"))),
      },
    ],
  },
] as const;

const SHORT =
  /^(ad|api|aws|ble|c2|ctf|cve|cwe|dns|edr|iot|jwt|lfi|osint|pwn|rce|rfid|sdr|smb|sqli|ssh|ssrf|ssti|xss|xxe)$/;

/** Turns a tag written as "data-exfiltration" or "lfi" into words for reading. */
function tagLabel(tag: string): string {
  if (/[A-Z]/.test(tag)) return tag;
  if (/^cve-\d/.test(tag)) return tag.toUpperCase();
  const words = tag.split(/[-_ ]/).map((w) => (SHORT.test(w) ? w.toUpperCase() : w));
  const text = words.join(" ");
  return text.charAt(0).toUpperCase() + text.slice(1);
}

/** "Active Directory" and "active-directory" are one tag. A spelling with capitals wins. */
const TAGS = (() => {
  const tags = new Map<string, Count>();
  for (const name of library.flatMap((item) => item.tags)) {
    const key = name.toLowerCase().replace(/[-_ ]/g, "");
    const tag = tags.get(key) ?? { name: tagLabel(name), count: 0 };
    if (/[A-Z]/.test(name)) tag.name = name;
    tag.count++;
    tags.set(key, tag);
  }
  return [...tags.values()].sort((a, b) => b.count - a.count || a.name.localeCompare(b.name));
})();
const FEW = 36;

function StatsPage() {
  const [all, setAll] = useState(false);
  const tags = all ? [...TAGS].sort((a, b) => a.name.localeCompare(b.name)) : TAGS.slice(0, FEW);

  return (
    <SiteLayout>
      <div className="room pt-28">
        <h1 className="title-page">{library.length} posts so far</h1>
        <ul className="mt-10 flex flex-col gap-0.5 md:flex-row">
          {SECTIONS.map(({ to, label, total, wall }) => (
            <li key={to} className="md:basis-[15%]" style={{ flexGrow: total }}>
              <Link
                to={to}
                className={`group flex h-full flex-col justify-between gap-1 px-6 py-6 text-white md:min-h-52 ${wall}`}
              >
                <span className="font-display text-[4rem] font-light leading-none tracking-tight md:text-[5.5rem]">
                  {total}
                </span>
                <span className="text-lg font-semibold underline-offset-4 group-hover:underline">
                  {label}
                </span>
              </Link>
            </li>
          ))}
        </ul>

        {SECTIONS.map(({ title, charts, bar }) => (
          <section key={title} className="mt-20">
            <h2 className="title-section">{title}</h2>
            <div className="mt-6 grid gap-x-24 gap-y-10 md:grid-cols-2">
              {charts.map((chart) => (
                <Bars key={chart.title} {...chart} color={bar} />
              ))}
            </div>
          </section>
        ))}

        <section className="mt-20">
          <h2 className="title-section">Tags</h2>
          <ul className="mt-6 flex flex-wrap gap-x-6 gap-y-1">
            {tags.map(({ name }) => (
              <li key={name}>
                <button
                  type="button"
                  onClick={() => openSearch(name)}
                  className="py-1 text-left decoration-1 underline-offset-4 hover:underline"
                >
                  {name}
                </button>
              </li>
            ))}
          </ul>
          <button type="button" onClick={() => setAll(!all)} className="link mt-6">
            {all ? "Show fewer tags" : `All ${TAGS.length} tags`}
          </button>
        </section>
      </div>
    </SiteLayout>
  );
}

function Bars({ title, rows, color }: { title: string; rows: readonly Count[]; color: string }) {
  const most = Math.max(...rows.map((r) => r.count));
  return (
    <div>
      <h3 className="font-display text-xl">{title}</h3>
      <dl className="mt-3">
        {rows.map(({ name, count }) => (
          <div key={name} className="flex items-center py-1.5">
            <dt className="w-32 shrink-0 md:w-36">{name}</dt>
            <dd className="flex min-w-0 flex-1 items-center gap-2.5 pr-8 font-semibold tabular-nums">
              <span
                aria-hidden="true"
                className={`h-4 rounded-r-[3px] ${color}`}
                style={{ width: `${(count / most) * 100}%` }}
              />
              {/* Beside the bar, and never the reason that a bar gets shorter. */}
              <span className="-mr-8 w-8">{count}</span>
            </dd>
          </div>
        ))}
      </dl>
    </div>
  );
}
