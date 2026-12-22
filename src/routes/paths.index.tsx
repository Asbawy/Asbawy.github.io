import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowRight } from "lucide-react";
import { CyberLayout } from "@/components/cyber/Layout";
import { getLibraryItem } from "@/data/library";
import { learningPaths } from "@/data/paths";
import { pageHead } from "@/lib/seo";

export const Route = createFileRoute("/paths/")({
  head: () =>
    pageHead({
      title: "Learning Paths - Asbawy",
      description:
        "Three ordered learning paths by Asbawy: Active Directory, web attacks, and reversing. Each step has one goal, one article and a cheatsheet to keep open.",
      path: "/paths",
    }),
  component: PathsIndex,
});

function PathsIndex() {
  return (
    <CyberLayout>
      <div className="min-h-full w-full bg-background px-6 py-12 font-sans text-foreground md:px-12 lg:px-16">
        <div className="mx-auto max-w-5xl space-y-10">
          <header className="space-y-3">
            <h1 className="text-4xl font-extrabold tracking-tight md:text-5xl">Learning paths</h1>
            <p className="max-w-2xl text-base leading-relaxed text-muted-foreground md:text-lg">
              Pick a topic and work from top to bottom. Each step has one goal and builds on the
              step before it.
            </p>
          </header>
          <div className="divide-y divide-border border-y border-border">
            {learningPaths.map((path) => (
              <section key={path.id} className="grid gap-5 py-8 md:grid-cols-[1fr_1.4fr] md:gap-10">
                <div>
                  <h2 className="text-2xl font-bold">{path.title}</h2>
                  <p className="mt-1.5 text-muted-foreground">{path.tagline}</p>
                  <Link
                    to="/paths/$id"
                    params={{ id: path.id }}
                    className="mt-5 inline-flex items-center gap-2 rounded-lg bg-accent-primary px-4 py-2.5 text-sm font-semibold text-background transition-opacity hover:opacity-90"
                  >
                    Open the {path.title} path
                    <ArrowRight className="h-4 w-4" />
                  </Link>
                </div>
                <ol className="space-y-2 text-[15px]">
                  {path.steps.map((step, i) => {
                    const item = getLibraryItem(step.path);
                    return (
                      <li key={step.path} className="flex gap-3">
                        <span className="w-5 shrink-0 text-right tabular-nums text-muted-foreground">
                          {i + 1}
                        </span>
                        <Link to={step.path} className="hover:text-accent-primary">
                          {item.title}
                        </Link>
                      </li>
                    );
                  })}
                </ol>
              </section>
            ))}
          </div>
        </div>
      </div>
    </CyberLayout>
  );
}
