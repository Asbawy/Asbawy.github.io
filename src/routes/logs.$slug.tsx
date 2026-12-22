import type { MdxProps } from "@/data/mdx";

import { createFileRoute, Link, notFound, useNavigate } from "@tanstack/react-router";
import { memo, Suspense, useState } from "react";
import { CyberLayout, Tag, tagVariantFor, handleTagClick } from "@/components/cyber/Layout";
import { getPostMeta, getPostContent, getPostComponent } from "@/data/posts";
import { ArrowLeft } from "lucide-react";
import { ImageLightbox } from "@/components/cyber/ImageLightbox";
import { ShareButtons } from "@/components/cyber/ShareButtons";
import { AuthorBio } from "@/components/cyber/AuthorBio";
import { useArticleToc } from "@/hooks/use-article-toc";
import { TableOfContents } from "@/components/cyber/TableOfContents";
import { useSharedMdxComponents } from "@/components/cyber/SharedMdxComponents";
import { ReadingProgress } from "@/components/cyber/ReadingProgress";
import { NextReads } from "@/components/cyber/NextReads";
import { MobileToc } from "@/components/cyber/MobileToc";
import { articleJsonLd, pageHead } from "@/lib/seo";
import { Breadcrumbs } from "@/components/cyber/Breadcrumbs";

export const Route = createFileRoute("/logs/$slug")({
  beforeLoad: async ({ params }) => {
    await getPostContent(params.slug);
  },
  loader: async ({ params }) => {
    const meta = getPostMeta(params.slug);
    if (!meta) throw notFound();
    const post = await getPostContent(params.slug);
    if (!post) throw notFound();
    return { slug: params.slug, post };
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

  notFoundComponent: () => (
    <CyberLayout>
      <div className="p-10 font-sans text-sm text-muted-foreground">
        // post not found -{" "}
        <Link to="/logs" className="text-foreground hover:text-foreground/80 transition-colors">
          return to feed
        </Link>
      </div>
    </CyberLayout>
  ),

  errorComponent: ({ error }) => (
    <CyberLayout>
      <div className="p-10 font-sans text-sm text-threat-high">
        // {error instanceof Error ? error.message : "Unknown error"}
      </div>
    </CyberLayout>
  ),
  component: PostPage,
});

const MemoizedPostMdx = memo(function MemoizedPostMdx({
  slug,
  components,
}: {
  slug: string;
  components: MdxProps["components"];
}) {
  const MDXContent = getPostComponent(slug) || (() => <div>Component not found</div>);
  return (
    <Suspense
      fallback={
        <div className="animate-pulse text-foreground/60 font-sans">Loading core modules...</div>
      }
    >
      <MDXContent components={components} />
    </Suspense>
  );
});

function PostPage() {
  const navigate = useNavigate();
  const { post } = Route.useLoaderData();
  const [lightboxSrc, setLightboxSrc] = useState<string | null>(null);
  const {
    headings,
    activeId: activeHeading,
    progress,
  } = useArticleToc("article", [2, 3], post.slug);
  const components = useSharedMdxComponents(setLightboxSrc);

  return (
    <CyberLayout>
      <ReadingProgress progress={progress} />
      <article className="px-6 md:px-10 py-10 max-w-7xl mx-auto glass-panel rounded-xl my-6 relative">
        <Breadcrumbs
          items={[
            { label: "Logs", href: "/logs" },
            {
              label: post.category || "Research",
              href: "/logs",
              search: { cat: post.category },
            },
            { label: post.title },
          ]}
        />
        <Link
          to="/logs"
          className="inline-flex items-center gap-2 font-sans text-[12px] text-muted-foreground hover:text-foreground transition-colors mb-2"
        >
          <ArrowLeft className="h-3.5 w-3.5" /> cd ../logs
        </Link>

        <div className="mt-6 grid grid-cols-1 lg:grid-cols-[1fr_280px] gap-10">
          <div className="min-w-0">
            <div className="font-sans text-[12px] flex flex-wrap items-center gap-3">
              <span className="text-muted-foreground">{post.date}</span>
              {post.updated && post.updated !== post.date && (
                <>
                  <span className="text-muted-foreground">·</span>
                  <span className="text-foreground">Updated {post.updated}</span>
                </>
              )}
              <span className="text-muted-foreground">·</span>
              <span className="text-accent-primary">{post.category?.toLowerCase()}</span>
              <span className="text-muted-foreground">·</span>
              <span className="text-accent-link">{post.readTime}</span>
              {post.severity && (
                <>
                  <span className="text-muted-foreground">·</span>
                  <span
                    className={
                      post.severity?.toLowerCase() === "critical"
                        ? "text-red-700 dark:text-[#FF5252]"
                        : post.severity?.toLowerCase() === "high"
                          ? "text-orange-700 dark:text-[#FF7043]"
                          : post.severity?.toLowerCase() === "medium"
                            ? "text-yellow-700 dark:text-[#FFD43B]"
                            : "text-[#00D4AA]"
                    }
                  >
                    severity: {post.severity?.toLowerCase()}
                  </span>
                </>
              )}
            </div>

            <h1 className="mt-3 text-2xl md:text-4xl font-semibold leading-tight text-foreground">
              {post.title}
            </h1>

            <div className="mt-3 flex flex-wrap gap-1.5">
              {post.tags?.map((t) => (
                <Tag
                  key={t}
                  variant={tagVariantFor(t)}
                  onClick={(e) => {
                    e.preventDefault();
                    e.stopPropagation();
                    handleTagClick(t, navigate);
                  }}
                >
                  {t}
                </Tag>
              ))}
            </div>

            {/* Share Buttons - Top */}
            <div className="mt-5">
              <ShareButtons title={post.title} path={`/logs/${post.slug}`} />
            </div>

            {/* MDX Content */}
            <div className="mt-6">
              <MemoizedPostMdx slug={post.slug} components={components} />
            </div>

            {/* Share Buttons - Bottom */}
            <div className="mt-10">
              <ShareButtons title={post.title} path={`/logs/${post.slug}`} />
            </div>

            <NextReads path={`/logs/${post.slug}`} />

            {/* Author Bio */}
            <AuthorBio />

            <div className="mt-10 border-t border-panel-border pt-6 font-sans text-[12px] text-muted-foreground">
              // end of post -{" "}
              <Link
                to="/logs"
                className="text-foreground hover:text-foreground/80 transition-colors"
              >
                return /logs
              </Link>
            </div>
          </div>

          <aside className="hidden lg:block">
            <div className="sticky top-6">
              {/* Reading progress bar and TOC */}
              <div className="glass-panel p-4 rounded-xl border border-white/[0.08] shadow-[0_0_20px_rgba(0,0,0,0.3)] relative overflow-hidden">
                <TableOfContents headings={headings} activeId={activeHeading} progress={progress} />
              </div>
            </div>
          </aside>
        </div>
      </article>
      <MobileToc headings={headings} activeId={activeHeading} />
      <ImageLightbox src={lightboxSrc} alt="Expanded image" onClose={() => setLightboxSrc(null)} />
    </CyberLayout>
  );
}
