import { createFileRoute, Link, notFound } from "@tanstack/react-router";
import { ArrowRight, BookOpen } from "lucide-react";
import { CyberLayout } from "@/components/cyber/Layout";
import { Breadcrumbs } from "@/components/cyber/Breadcrumbs";
import { getLibraryItem } from "@/data/library";
import { getLearningPath } from "@/data/paths";
import { pageHead } from "@/lib/seo";

export const Route = createFileRoute("/paths/$id")({
  loader: ({ params }) => {
    if (!getLearningPath(params.id)) throw notFound();
  },
  head: ({ params }) => {
    const path = getLearningPath(params.id);
    if (!path) return {};
    return pageHead({
      title: `${path.title} learning path - Asbawy`,
      shareTitle: `${path.title}: ${path.tagline}`,
      description: path.description,
      path: `/paths/${path.id}`,
    });
  },
  component: PathPage,
  notFoundComponent: () => (
    <CyberLayout>
      <p className="p-10 font-sans text-foreground">
        This learning path does not exist.{" "}
        <Link to="/paths" className="text-accent-primary underline underline-offset-4">
          See all paths
        </Link>
      </p>
    </CyberLayout>
  ),
});

function PathPage() {
  const { id } = Route.useParams();
  const path = getLearningPath(id);
  if (!path) return null;

  return (
    <CyberLayout>
      <div className="min-h-full w-full bg-background px-6 py-12 font-sans text-foreground md:px-12 lg:px-16">
        <div className="mx-auto max-w-4xl">
          <Breadcrumbs items={[{ label: "Paths", href: "/paths" }, { label: path.title }]} />
          <h1 className="mt-4 text-4xl font-extrabold tracking-tight md:text-5xl">{path.title}</h1>
          <p className="mt-3 text-lg text-muted-foreground">{path.tagline}</p>
          <p className="mt-6 max-w-2xl border-l-2 border-accent-primary pl-4 leading-relaxed">
            <strong>Before you start:</strong> {path.startWith}
          </p>

          <ol className="mt-10 divide-y divide-border border-y border-border">
            {path.steps.map((step, i) => {
              const item = getLibraryItem(step.path);
              const sheet = step.cheatsheet ? getLibraryItem(step.cheatsheet) : undefined;
              return (
                <li key={step.path} className="flex gap-4 py-6 md:gap-6">
                  <span className="w-8 shrink-0 text-2xl font-extrabold tabular-nums text-accent-primary">
                    {i + 1}
                  </span>
                  <div className="min-w-0">
                    <h2 className="text-lg font-bold leading-snug md:text-xl">
                      <Link to={step.path} className="group inline hover:text-accent-primary">
                        {item.title}{" "}
                        <ArrowRight className="inline h-4 w-4 transition-transform group-hover:translate-x-1" />
                      </Link>
                    </h2>
                    <p className="mt-1.5 leading-relaxed">{step.goal}</p>
                    <p className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-1.5 text-sm text-muted-foreground">
                      <span>
                        {item.kind} · {item.readTime}
                      </span>
                      {sheet && (
                        <Link
                          to={sheet.path}
                          className="inline-flex items-center gap-1.5 underline underline-offset-4 hover:text-accent-primary"
                        >
                          <BookOpen className="h-3.5 w-3.5 shrink-0" />
                          {sheet.title}
                        </Link>
                      )}
                    </p>
                  </div>
                </li>
              );
            })}
          </ol>
        </div>
      </div>
    </CyberLayout>
  );
}
