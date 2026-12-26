import { Link } from "@tanstack/react-router";
import type { CheatsheetEntry } from "@/data/cheatsheets";
import { PAINTS, toneOf } from "./Wall";

/** Rows of four. A short last row is stretched, so the wall has no holes. */
function widthOf(index: number, count: number): string {
  const rest = count % 4;
  if (count < 4) return "lg:col-span-4";
  if (index < count - rest) return "lg:col-span-3";
  return { 1: "lg:col-span-12", 2: "lg:col-span-6" }[rest] ?? "lg:col-span-4";
}

/** Painted panels. The paint keeps its day colour at night, like in the design. */
export function CheatsheetCards({ sheets }: { sheets: CheatsheetEntry[] }) {
  return (
    <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-12">
      {sheets.map(({ path, meta }, i) => {
        const paint = meta.paint ?? PAINTS[i % PAINTS.length];
        return (
          <li key={path} className={widthOf(i, sheets.length)}>
            <Link
              to="/cheatsheet/$"
              params={{ _splat: path }}
              className={`group flex h-full min-h-[232px] flex-col p-5 lg:min-h-[264px] ${toneOf(paint) === "pale" ? "text-ink" : "text-white"}`}
              style={{ background: `var(--${paint})` }}
            >
              <h3 className="font-display text-2xl leading-tight tracking-tight decoration-1 underline-offset-[6px] group-hover:underline">
                {meta.shortTitle ?? meta.title}
              </h3>
              <p className="mt-auto pt-10 text-[0.9375rem] leading-snug">
                {meta.summary ?? meta.excerpt}
              </p>
              <p className="mt-3 text-[0.9375rem] font-bold">
                {[meta.difficulty, meta.readTime].filter(Boolean).join(", ")}
              </p>
            </Link>
          </li>
        );
      })}
    </ul>
  );
}
