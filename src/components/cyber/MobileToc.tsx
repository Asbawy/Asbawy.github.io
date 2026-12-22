import { useEffect, useRef } from "react";
import { ListTree, X } from "lucide-react";
import type { TocHeading } from "@/hooks/use-article-toc";

/** "Contents" button for screens without the sidebar. Opens the list from the bottom. */
export function MobileToc({ headings, activeId }: { headings: TocHeading[]; activeId: string }) {
  const ref = useRef<HTMLDialogElement>(null);

  // The sidebar takes over on wide screens, so close the sheet if the window grows.
  useEffect(() => {
    const wide = window.matchMedia("(min-width: 1024px)");
    const close = () => wide.matches && ref.current?.close();
    wide.addEventListener("change", close);
    return () => wide.removeEventListener("change", close);
  }, []);

  if (headings.length < 2) return null;

  const open = () => {
    ref.current?.showModal();
    ref.current?.querySelector("[aria-current]")?.scrollIntoView({ block: "center" });
  };

  return (
    <div className="lg:hidden print:hidden">
      <button
        type="button"
        onClick={open}
        className="fixed bottom-6 left-4 z-40 inline-flex items-center gap-2 rounded-full border border-border bg-card px-4 py-3 font-sans text-sm font-semibold text-foreground shadow-[0_8px_30px_rgba(0,0,0,0.4)]"
      >
        <ListTree className="h-4 w-4 text-accent-primary" />
        Contents
      </button>
      <dialog
        ref={ref}
        aria-label="Contents"
        onClick={(e) => e.target === e.currentTarget && ref.current?.close()}
        className="mx-0 mb-0 mt-auto max-h-[75dvh] w-full max-w-none overflow-hidden rounded-t-2xl border-t border-border bg-card p-0 font-sans text-foreground backdrop:bg-black/60"
      >
        <div className="flex max-h-[75dvh] flex-col">
          <div className="flex items-center justify-between border-b border-border px-5 py-3">
            <h2 className="text-base font-bold">Contents</h2>
            <button
              type="button"
              onClick={() => ref.current?.close()}
              aria-label="Close contents"
              className="-mr-2 rounded-lg p-2.5 text-muted-foreground"
            >
              <X className="h-5 w-5" />
            </button>
          </div>
          <ul className="overflow-y-auto overscroll-contain px-3 py-2 pb-6">
            {headings.map((h) => (
              <li key={h.id}>
                <a
                  href={`#${h.id}`}
                  aria-current={h.id === activeId ? "location" : undefined}
                  onClick={() => ref.current?.close()}
                  className={`block rounded-lg py-2.5 pr-3 leading-snug ${
                    h.level > 2 ? "pl-8 text-sm" : "pl-3 text-[15px] font-semibold"
                  } ${
                    h.id === activeId
                      ? "bg-accent-primary/10 text-accent-primary"
                      : h.level > 2
                        ? "text-muted-foreground"
                        : "text-foreground"
                  }`}
                >
                  {h.title}
                </a>
              </li>
            ))}
          </ul>
        </div>
      </dialog>
    </div>
  );
}
