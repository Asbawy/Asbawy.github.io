import { Link } from "@tanstack/react-router";
import { shortDate, siteName } from "@/data/article";
import { writeupName, writeupTags, writeupsMeta, type WriteupMeta } from "@/data/writeups";

const NEWEST = writeupsMeta[0]?.date ?? "";

/** Writeups as a ruled list, like the index of a catalogue. */
export function WriteupRows({ writeups }: { writeups: WriteupMeta[] }) {
  return (
    <ul className="border-t border-line">
      {writeups.map((w) => (
        <li key={w.slug} className="border-b border-line">
          <Link
            to="/writeups/$slug"
            params={{ slug: w.slug }}
            className="group grid gap-x-8 gap-y-1.5 py-6 md:grid-cols-[minmax(0,3fr)_minmax(0,5fr)_minmax(0,2.2fr)_5.5rem] md:py-5"
          >
            <h3 className="font-display text-[1.625rem] leading-tight tracking-tight decoration-1 underline-offset-[6px] group-hover:underline">
              {writeupName(w)}
            </h3>
            <p className="max-w-[60ch] md:pt-1">{w.summary ?? w.excerpt}</p>
            <p className="text-[0.9375rem] text-soft md:pt-1">
              {writeupTags(w)}
              <br />
              {siteName(w.platform)}, {shortDate(w.date, NEWEST)}
            </p>
            <p className="text-[0.9375rem] font-bold md:pt-1">
              {w.difficulty.charAt(0) + w.difficulty.slice(1).toLowerCase()}
            </p>
          </Link>
        </li>
      ))}
    </ul>
  );
}
