import { createFileRoute, Link, notFound } from "@tanstack/react-router";
import { ArticleBody } from "@/components/museum/article/ArticleBody";
import { NextArticle } from "@/components/museum/article/ReadNext";
import { MissingPage } from "@/components/museum/MissingPage";
import { SiteLayout } from "@/components/museum/SiteLayout";
import { ArticleWall, toneOf } from "@/components/museum/Wall";
import { longDate, siteName } from "@/data/article";
import {
  getWriteupComponent,
  getWriteupContent,
  getWriteupMeta,
  writeupName,
  writeupTags,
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

/** "Very Easy Machine" becomes "Very easy machine". */
const sentence = (words: string) => words.charAt(0) + words.slice(1).toLowerCase();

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
  const paint = w.paint ?? "teal";

  return (
    <SiteLayout tone={toneOf(paint)}>
      <article>
        <ArticleWall
          paint={paint}
          scene={w.art ?? "flag"}
          back={{ to: "/writeups", label: "Back to writeups" }}
          title={writeupName(w)}
          text={w.summary ?? w.excerpt}
          label={[
            siteName(w.platform),
            sentence(`${w.difficulty} ${w.type}`),
            writeupTags(w),
            longDate(w.date),
          ]}
        />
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
