import { memo, Suspense, useState, type ComponentType, type ReactNode } from "react";
import type { MdxProps } from "@/data/mdx";
import { ImageLightbox } from "@/components/cyber/ImageLightbox";
import { useSharedMdxComponents } from "@/components/cyber/SharedMdxComponents";
import { useArticleToc } from "@/hooks/use-article-toc";
import { AuthorBox } from "./AuthorBox";
import { ContentsButton, ContentsList } from "./Contents";
import { ShareLinks } from "./ShareLinks";

const Text = memo(function Text({
  Content,
  components,
}: {
  Content: ComponentType<MdxProps>;
  components: MdxProps["components"];
}) {
  return (
    <Suspense fallback={<p className="text-soft">Loading the article</p>}>
      <Content components={components} />
    </Suspense>
  );
});

/** The text of an article with its contents list on the left, then sharing and the author. */
export function ArticleBody({
  path,
  title,
  Content,
  facts,
  children,
  className = "",
}: {
  path: string;
  title: string;
  Content: ComponentType<MdxProps>;
  /** Short lines under the contents list, such as the date and the reading time. */
  facts: string[];
  /** Comes right after the text. */
  children?: ReactNode;
  className?: string;
}) {
  const [lightboxSrc, setLightboxSrc] = useState<string | null>(null);
  const { headings, activeId } = useArticleToc("#article-text", [2, 3], path);
  const components = useSharedMdxComponents(setLightboxSrc);

  return (
    <div className="room mt-10 md:mt-16">
      <div className="grid gap-x-16 lg:grid-cols-[172px_minmax(0,1fr)] xl:grid-cols-[208px_minmax(0,1fr)]">
        <aside className="hidden lg:block">
          <div data-scroll className="sticky top-10 max-h-[calc(100vh-5rem)] overflow-y-auto pb-1">
            <ContentsList headings={headings} activeId={activeId} />
            <ul className="border-t border-line pt-3 text-[0.9375rem] text-soft">
              {facts.map((fact) => (
                <li key={fact}>{fact}</li>
              ))}
            </ul>
          </div>
        </aside>
        <div className="min-w-0">
          <p className="mb-8 text-[0.9375rem] text-soft lg:hidden">{facts.join(", ")}</p>
          <div id="article-text" className={`article-text ${className}`}>
            <Text Content={Content} components={components} />
          </div>
          <div className={`article-text mt-14 ${className}`}>
            {children}
            <ShareLinks title={title} path={path} />
            <AuthorBox />
          </div>
        </div>
      </div>
      <ContentsButton headings={headings} activeId={activeId} />
      <ImageLightbox src={lightboxSrc} alt="Expanded image" onClose={() => setLightboxSrc(null)} />
    </div>
  );
}
