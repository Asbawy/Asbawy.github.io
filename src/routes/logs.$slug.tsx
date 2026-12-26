import { createFileRoute, Link, notFound } from "@tanstack/react-router";
import { ArticleBody } from "@/components/museum/article/ArticleBody";
import { ReadNextCards } from "@/components/museum/article/ReadNext";
import { MissingPage } from "@/components/museum/MissingPage";
import { SiteLayout } from "@/components/museum/SiteLayout";
import { SceneWall, toneOf } from "@/components/museum/Wall";
import { longDate, topicName } from "@/data/article";
import { getPostComponent, getPostContent, getPostMeta, type PostMeta } from "@/data/posts";
import { articleJsonLd, pageHead } from "@/lib/seo";

export const Route = createFileRoute("/logs/$slug")({
  beforeLoad: async ({ params }) => {
    await getPostContent(params.slug);
  },
  loader: async ({ params }) => {
    const post = await getPostContent(params.slug);
    if (!post) throw notFound();
    return { post };
  },
  head: ({ params }) => {
    const p = getPostMeta(params.slug);
    if (!p) return {};
    const path = `/logs/${params.slug}`;
    return pageHead({
      title: `${p.title} - Asbawy Blog`,
      shareTitle: p.title,
      description: p.description,
      path,
      type: "article",
      jsonLd: articleJsonLd({
        title: p.title,
        description: p.description,
        path,
        published: p.date,
        updated: p.updated,
        tags: p.tags,
      }),
    });
  },
  notFoundComponent: MissingPage,
  component: PostPage,
});

/** The white label on the wall, like the one next to a piece in a museum. */
function WallLabel({ post }: { post: PostMeta }) {
  const [heading, ...lines] = post.label ?? [
    topicName(post.category),
    `${post.severity} severity`,
    longDate(post.date),
  ];
  return (
    <div className="wall-label w-full max-w-[330px] px-6 py-5 shadow-[0_4px_10px_rgb(0_0_0/0.3)] md:w-[262px]">
      <p className="font-display text-lg font-medium">{heading}</p>
      <ul className="mt-1.5 text-[0.9375rem] leading-relaxed">
        {lines.map((line) => (
          <li key={line}>{line}</li>
        ))}
      </ul>
    </div>
  );
}

function PostPage() {
  const { post } = Route.useLoaderData();
  const path = `/logs/${post.slug}`;
  const paint = post.paint ?? "blue";
  const facts = [
    longDate(post.date),
    ...(post.updated && post.updated !== post.date ? [`Updated ${longDate(post.updated)}`] : []),
    post.readTime,
  ];

  return (
    <SiteLayout tone={toneOf(paint)}>
      <article>
        <SceneWall paint={paint} scene={post.art ?? "coin"} label={<WallLabel post={post} />}>
          <Link to="/logs" className="font-semibold underline-offset-4 hover:underline">
            Back to research
          </Link>
          <h1 className="title-page mt-2 md:max-w-[50%]">{post.shortTitle ?? post.title}</h1>
          <p className="mt-3 max-w-[32ch] text-xl leading-snug md:max-w-[min(26rem,48%)]">
            {post.subtitle ?? post.summary}
          </p>
        </SceneWall>
        <ArticleBody
          path={path}
          title={post.title}
          Content={getPostComponent(post.slug)}
          facts={facts}
        />
      </article>
      <ReadNextCards path={path} />
    </SiteLayout>
  );
}
