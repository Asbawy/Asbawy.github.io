import { createFileRoute, Link, notFound } from "@tanstack/react-router";
import { ArticleBody } from "@/components/museum/article/ArticleBody";
import { NextArticle } from "@/components/museum/article/ReadNext";
import { MissingPage } from "@/components/museum/MissingPage";
import { SiteLayout } from "@/components/museum/SiteLayout";
import { FlatWall, toneOf } from "@/components/museum/Wall";
import { longDate } from "@/data/article";
import {
  cheatsheetFiles,
  getCheatsheetComponent,
  preloadCheatsheetContent,
} from "@/data/cheatsheets";
import { articleJsonLd, pageHead } from "@/lib/seo";

const find = (slug?: string) => cheatsheetFiles.find((c) => c.path === slug)?.meta;

export const Route = createFileRoute("/cheatsheet/$")({
  beforeLoad: async ({ params }) => {
    if (params._splat) await preloadCheatsheetContent(params._splat);
  },
  loader: async ({ params }) => {
    const slug = params._splat ?? "";
    const meta = find(slug);
    if (!meta) throw notFound();
    await preloadCheatsheetContent(slug);
    return { slug, meta };
  },
  head: ({ params }) => {
    const slug = params._splat ?? "";
    const meta = find(slug);
    if (!meta) return {};
    const title = meta.title || slug;
    const description = meta.description || `Cheatsheet for ${title}`;
    const path = `/cheatsheet/${slug}`;
    return pageHead({
      title: `${title} - Asbawy Blog`,
      shareTitle: title,
      description,
      path,
      type: "article",
      jsonLd: articleJsonLd({
        type: "TechArticle",
        title,
        description,
        path,
        published: meta.date,
        updated: meta.updated,
        tags: meta.tags,
      }),
    });
  },
  notFoundComponent: MissingPage,
  component: CheatsheetPage,
});

function CheatsheetPage() {
  const { slug, meta } = Route.useLoaderData();
  const path = `/cheatsheet/${slug}`;
  const paint = meta.paint ?? "green";
  const checked = meta.updated ?? meta.date;

  return (
    <SiteLayout tone={toneOf(paint)}>
      <article>
        <FlatWall paint={paint} post>
          <Link to="/cheatsheet" className="font-semibold underline-offset-4 hover:underline">
            Back to cheatsheets
          </Link>
          <h1 className="title-post mt-3">{meta.shortTitle ?? meta.title}</h1>
          <p className="mt-4 max-w-[34rem] text-xl leading-snug">
            {meta.summary ?? meta.excerpt}
            {checked && ` Last checked on ${longDate(checked)}.`}
          </p>
        </FlatWall>
        <ArticleBody
          path={path}
          title={meta.title ?? slug}
          Content={getCheatsheetComponent(slug)}
          facts={[meta.difficulty, meta.readTime].filter((fact) => fact !== undefined)}
          className="[--measure:46rem]"
        />
      </article>
      <NextArticle path={path} all={{ to: "/cheatsheet", label: "See all cheatsheets" }} />
    </SiteLayout>
  );
}
