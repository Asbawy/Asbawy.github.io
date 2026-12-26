import { createFileRoute, Link, notFound } from "@tanstack/react-router";
import { ArticleBody } from "@/components/museum/article/ArticleBody";
import { ReadNextCards } from "@/components/museum/article/ReadNext";
import { MissingPage } from "@/components/museum/MissingPage";
import { SiteLayout } from "@/components/museum/SiteLayout";
import { ArticleWall, toneOf } from "@/components/museum/Wall";
import { longDate, topicName } from "@/data/article";
import { getPostComponent, getPostContent, getPostMeta } from "@/data/posts";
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
        <ArticleWall
          paint={paint}
          scene={post.art ?? "coin"}
          back={{ to: "/logs", label: "Back to research" }}
          title={post.shortTitle ?? post.title}
          text={post.subtitle ?? post.summary ?? post.excerpt}
          label={
            post.label ?? [
              topicName(post.category),
              `${post.severity} severity`,
              longDate(post.date),
            ]
          }
        />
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
