import { useEffect, useMemo, useRef } from "react";
import type { TocHeading } from "@/hooks/use-article-toc";

type Props = { headings: TocHeading[]; activeId: string };

/** Main headings, each with the smaller ones under it. */
function group(headings: TocHeading[]) {
  const groups: { top: TocHeading; under: TocHeading[] }[] = [];
  for (const heading of headings) {
    const last = groups.at(-1);
    if (heading.level === 2 || !last) groups.push({ top: heading, under: [] });
    else last.under.push(heading);
  }
  return groups;
}

/** "On this page", next to the text on wide screens. Only the open part shows its smaller headings. */
export function ContentsList({ headings, activeId }: Props) {
  const groups = useMemo(() => group(headings), [headings]);
  const ref = useRef<HTMLElement>(null);

  // A long list scrolls by itself, so the current heading stays in sight.
  useEffect(() => {
    const box = ref.current?.closest("[data-scroll]");
    const item = ref.current?.querySelector("[aria-current]")?.getBoundingClientRect();
    if (!box || !item) return;
    const frame = box.getBoundingClientRect();
    if (item.top < frame.top || item.bottom > frame.bottom) {
      box.scrollTop += item.top - frame.top - frame.height / 2;
    }
  }, [activeId]);

  if (!groups.length) return null;

  const row = (h: TocHeading, on: boolean) => (
    <a
      href={`#${h.id}`}
      aria-current={h.id === activeId ? "location" : undefined}
      className={`block leading-snug ${on ? "font-bold text-foreground" : "text-soft hover:text-foreground"}`}
    >
      {h.title}
    </a>
  );

  return (
    <nav ref={ref} aria-label="On this page" className="mb-5">
      <p className="mb-3 font-display text-lg">On this page</p>
      <ul className="space-y-2.5 text-[0.9375rem]">
        {groups.map(({ top, under }) => {
          const open = top.id === activeId || under.some((h) => h.id === activeId);
          return (
            <li key={top.id}>
              {row(top, open)}
              {open && under.length > 0 && (
                <ul className="mt-2 space-y-1.5 border-l border-line pl-3 text-sm">
                  {under.map((h) => (
                    <li key={h.id}>{row(h, h.id === activeId)}</li>
                  ))}
                </ul>
              )}
            </li>
          );
        })}
      </ul>
    </nav>
  );
}

/** The same list on phones and tablets: a button that stays in sight as long as the text does. */
export function ContentsButton({ headings, activeId }: Props) {
  const ref = useRef<HTMLDialogElement>(null);

  // The list next to the text takes over on wide screens.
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
    <div className="pointer-events-none sticky bottom-5 z-40 mt-8 lg:hidden print:hidden">
      <button
        type="button"
        onClick={open}
        className="pill pointer-events-auto bg-foreground text-background"
      >
        On this page
      </button>
      <dialog
        ref={ref}
        aria-label="On this page"
        onClick={(e) => e.target === e.currentTarget && ref.current?.close()}
        className="pointer-events-auto mx-0 mb-0 mt-auto max-h-[75dvh] w-full max-w-none overflow-hidden bg-background p-0 text-foreground backdrop:bg-black/60"
      >
        <div className="flex max-h-[75dvh] flex-col">
          <div className="flex items-center justify-between border-b border-line px-5 py-2">
            <p className="font-display text-lg">On this page</p>
            <button
              type="button"
              onClick={() => ref.current?.close()}
              className="flex h-11 items-center font-semibold"
            >
              Close
            </button>
          </div>
          <ul className="overflow-y-auto overscroll-contain px-5 pb-8 pt-2">
            {headings.map((h) => (
              <li key={h.id}>
                <a
                  href={`#${h.id}`}
                  aria-current={h.id === activeId ? "location" : undefined}
                  onClick={() => ref.current?.close()}
                  className={`block py-2.5 leading-snug ${h.level > 2 ? "pl-5 text-[0.9375rem]" : ""} ${
                    h.id === activeId ? "font-bold" : h.level > 2 ? "text-soft" : ""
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
