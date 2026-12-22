import { useMemo } from "react";
import { Link } from "@tanstack/react-router";
import { ArrowRight } from "lucide-react";
import { getNextReads } from "@/lib/related";

/** Shown at the end of every article, on every screen size. */
export function NextReads({ path }: { path: string }) {
  const { next, pathTitle, pathId, related } = useMemo(() => getNextReads(path), [path]);

  return (
    <nav aria-label="Read next" className="mt-12 w-full font-sans">
      <Link
        to={next.path}
        className="group block rounded-xl border border-accent-primary/40 bg-accent-primary/[0.06] p-5 transition-colors hover:border-accent-primary hover:bg-accent-primary/10"
      >
        <span className="text-xs font-semibold text-accent-primary">
          {pathTitle ? `Next in the ${pathTitle} path` : "Read next"}
        </span>
        <span className="mt-1.5 flex items-start justify-between gap-4 text-lg font-bold leading-snug text-foreground">
          {next.title}
          <ArrowRight className="mt-1 h-5 w-5 shrink-0 text-accent-primary transition-transform group-hover:translate-x-1" />
        </span>
        <span className="mt-2 line-clamp-2 text-sm leading-relaxed text-muted-foreground">
          {next.excerpt}
        </span>
      </Link>

      <h2 className="mt-8 text-sm font-bold text-foreground">Related</h2>
      <ul className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-3">
        {related.map((item) => (
          <li key={item.path}>
            <Link
              to={item.path}
              className="flex h-full flex-col gap-1.5 rounded-lg border border-border bg-card p-4 transition-colors hover:border-accent-primary/50"
            >
              <span className="text-xs text-muted-foreground">
                {item.kind} · {item.readTime}
              </span>
              <span className="text-sm font-semibold leading-snug text-foreground">
                {item.title}
              </span>
            </Link>
          </li>
        ))}
      </ul>
      {pathId && (
        <p className="mt-4 text-sm text-muted-foreground">
          <Link
            to="/paths/$id"
            params={{ id: pathId }}
            className="text-accent-primary underline underline-offset-4"
          >
            See the whole {pathTitle} path
          </Link>
        </p>
      )}
    </nav>
  );
}
