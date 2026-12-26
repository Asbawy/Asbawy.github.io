import { createFileRoute, Link, notFound } from "@tanstack/react-router";
import { ArticleBody } from "@/components/museum/article/ArticleBody";
import { NextArticle } from "@/components/museum/article/ReadNext";
import { MissingPage } from "@/components/museum/MissingPage";
import { SiteLayout } from "@/components/museum/SiteLayout";
import { longDate, siteName } from "@/data/article";
import {
  getWriteupComponent,
  getWriteupContent,
  getWriteupMeta,
  writeupName,
  writeupTopic,
  type WriteupStep,
} from "@/data/writeups";
import { articleJsonLd, pageHead } from "@/lib/seo";

export const Route = createFileRoute("/writeups/$slug")({
  beforeLoad: async ({ params }) => {
    await getWriteupContent(params.slug);
  },
  loader: async ({ params }) => {
    const writeup = await getWriteupContent(params.slug);
    if (!writeup) throw notFound();
    return { writeup };
  },
  head: ({ params }) => {
    const w = getWriteupMeta(params.slug);
    if (!w) return {};
    const path = `/writeups/${params.slug}`;
    return pageHead({
      title: `${w.title} - Asbawy Blog`,
      shareTitle: w.title,
      description: w.description,
      path,
      type: "article",
      jsonLd: articleJsonLd({
        title: w.title,
        description: w.description,
        path,
        published: w.date,
        updated: w.updated,
        tags: w.tags,
      }),
    });
  },
  notFoundComponent: MissingPage,
  component: WriteupPage,
});

/** The whole attack in a few columns, from the scan to root. */
function Steps({ steps }: { steps: WriteupStep[] }) {
  return (
    <ol className="room mt-12 grid gap-x-5 gap-y-7 md:auto-cols-fr md:grid-flow-col">
      {steps.map((step) => (
        <li key={step.name} className="border-t-[3px] border-foreground pt-2.5">
          <p className="font-display text-xl">{step.name}</p>
          <p className="mt-1 max-w-[46ch] text-[0.9375rem]">{step.text}</p>
          {step.tools && <p className="mt-2 text-[0.9375rem] text-soft">{step.tools}</p>}
        </li>
      ))}
    </ol>
  );
}

function WriteupPage() {
  const { writeup: w } = Route.useLoaderData();
  const path = `/writeups/${w.slug}`;
  const facts = [
    ["Site", siteName(w.platform)],
    ["Difficulty", w.difficulty.charAt(0) + w.difficulty.slice(1).toLowerCase()],
    ...(w.os === "Linux" || w.os === "Windows" ? [["System", w.os]] : []),
    ["Topic", writeupTopic(w)],
    ["Date", longDate(w.date)],
    ["Reading time", w.readTime.replace(" read", "")],
  ];

  return (
    <SiteLayout>
      <article>
        <div className="room pt-28 md:pt-24">
          <Link to="/writeups" className="font-semibold underline-offset-4 hover:underline">
            Back to writeups
          </Link>
          <h1 className="title-post mt-3">{writeupName(w)}</h1>
          <p className="mt-4 max-w-[32rem] text-xl leading-snug">{w.summary ?? w.excerpt}</p>
          <dl className="mt-8 flex flex-wrap gap-x-9 gap-y-4 text-[0.9375rem]">
            {facts.map(([name, value]) => (
              <div key={name}>
                <dt className="text-soft">{name}</dt>
                <dd className="font-bold">{value}</dd>
              </div>
            ))}
          </dl>
        </div>
        {w.steps && <Steps steps={w.steps} />}
        <ArticleBody
          path={path}
          title={w.title}
          Content={getWriteupComponent(w.slug)}
          facts={[w.readTime]}
        >
          <div className="mb-10 bg-card p-6 md:p-7">
            <p className="font-display text-xl">I hid the flags</p>
            <p className="mt-2">
              Run the steps and get your own.
              {w.hasAutoScript &&
                " If you get stuck, this post has a script that runs all of them."}
            </p>
          </div>
        </ArticleBody>
      </article>
      <NextArticle path={path} all={{ to: "/writeups", label: "See all writeups" }} />
    </SiteLayout>
  );
}
