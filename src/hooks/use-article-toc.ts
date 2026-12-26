import { startTransition, useEffect, useState } from "react";

export type TocHeading = { id: string; title: string; level: number };

/** How far below the top of the window a heading counts as reached. */
const LINE = 150;

/** Reports the last heading the reader has reached, also after a jump. Returns a stop function. */
function follow(elements: HTMLElement[], report: (id: string) => void) {
  let frame = 0;
  const update = () => {
    frame = 0;
    const reached = elements.filter((el) => el.getBoundingClientRect().top <= LINE).at(-1);
    report((reached ?? elements[0]).id);
  };
  const later = () => {
    frame ||= requestAnimationFrame(update);
  };
  later();
  window.addEventListener("scroll", later, { passive: true });
  window.addEventListener("resize", later);
  return () => {
    cancelAnimationFrame(frame);
    window.removeEventListener("scroll", later);
    window.removeEventListener("resize", later);
  };
}

export function useArticleToc(rootSelector: string, levels: number[] = [2], dependency?: unknown) {
  const [headings, setHeadings] = useState<TocHeading[]>([]);
  const [activeId, setActiveId] = useState("");

  const levelsStr = levels.join(",");

  useEffect(() => {
    let observer: MutationObserver | null = null;
    let stopFollowing: (() => void) | null = null;

    const selector = levelsStr
      .split(",")
      .map((l) => `${rootSelector} h${l}`)
      .join(",");

    const extractHeadings = (): boolean => {
      const nodes = Array.from(document.querySelectorAll(selector)) as HTMLElement[];
      const headingElements = nodes.filter((n) => n.id);
      if (headingElements.length === 0) {
        return false;
      }

      const next = headingElements.map((n) => ({
        id: n.id,
        title: (n.textContent || "")
          .replace(/^[:\s_#▸▹>]+/, "")
          .replace(/\s+/g, " ")
          .trim(),
        level: Number(n.tagName.replace("H", "")),
      }));

      setHeadings((prev) => {
        const isSame = prev.length === next.length && prev.every((p, i) => p.id === next[i]?.id);
        return isSame ? prev : next;
      });

      stopFollowing?.();
      stopFollowing = follow(headingElements, (id) => startTransition(() => setActiveId(id)));
      return true;
    };

    // Extract immediately if headings are already in DOM (e.g. prerendered/hydrated)
    const extractedImmediately = extractHeadings();

    // Only observe DOM mutations until headings are initially mounted;
    // disconnect immediately once found so interactive clicks inside the article never trigger re-extraction.
    if (!extractedImmediately) {
      const rootEl = document.querySelector(rootSelector) || document.body;
      observer = new MutationObserver(() => {
        if (extractHeadings()) {
          observer?.disconnect();
          observer = null;
        }
      });
      observer.observe(rootEl, { childList: true, subtree: true });
    }

    return () => {
      observer?.disconnect();
      stopFollowing?.();
    };
  }, [rootSelector, levelsStr, dependency]);

  return { headings, activeId };
}
