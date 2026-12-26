import { Fragment } from "react";
import { Link } from "@tanstack/react-router";
import { topicName } from "@/data/article";
import { getNextReads } from "@/lib/related";
import { Art } from "../Art";

/** One line with the closest articles from the other sections. */
function Elsewhere({ path }: { path: string }) {
  const { elsewhere } = getNextReads(path);
  if (!elsewhere.length) return null;
  return (
    <p className="mt-8">
      On the same subject:{" "}
      {elsewhere.map((item, i) => (
        <Fragment key={item.path}>
          {i > 0 && " and "}
          <Link to={item.path} className="link">
            {item.shortTitle}
          </Link>{" "}
          ({item.kind.toLowerCase()})
        </Fragment>
      ))}
      .
    </p>
  );
}

/** Three sculptures at the end of a research post. */
export function ReadNextCards({ path }: { path: string }) {
  const { next } = getNextReads(path);
  return (
    <nav aria-label="Read next" className="room mt-20">
      <h2 className="title-section">Read next</h2>
      <ul className="mt-6 grid gap-x-5 gap-y-9 sm:grid-cols-3">
        {next.slice(0, 3).map((item) => (
          <li key={item.path}>
            <Link to={item.path} className="group block">
              <Art name={item.art} className="aspect-square" />
              <span className="title-card mt-4 block decoration-1 underline-offset-[5px] group-hover:underline">
                {item.shortTitle}
              </span>
              <span className="mt-1 block text-[0.9375rem] text-soft">
                {topicName(item.category)}, {item.readTime}
              </span>
            </Link>
          </li>
        ))}
      </ul>
      <Elsewhere path={path} />
    </nav>
  );
}

/** One big link to the next writeup or cheatsheet. */
export function NextArticle({
  path,
  all,
}: {
  path: string;
  all: { to: "/writeups" | "/cheatsheet"; label: string };
}) {
  const item = getNextReads(path).next[0];
  return (
    <nav aria-label="Read next" className="room mt-20">
      <div className="border-t border-line pt-8">
        <div className="flex flex-wrap items-baseline justify-between gap-x-8 gap-y-1">
          <p className="max-w-[60ch] text-[0.9375rem] text-soft">{item.summary}</p>
          <Link to={all.to} className="link hidden sm:block">
            {all.label}
          </Link>
        </div>
        <Link
          to={item.path}
          className="title-page mt-2 inline-block decoration-2 underline-offset-8 hover:underline"
        >
          Next: {item.shortTitle}
        </Link>
        <Elsewhere path={path} />
      </div>
    </nav>
  );
}
