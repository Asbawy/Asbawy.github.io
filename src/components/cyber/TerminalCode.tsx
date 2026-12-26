import { memo, useMemo, useRef, useState } from "react";

/** Longer blocks start folded. */
const FOLD = 10;

const TOOL =
  "min-h-8 bg-code-bg px-2.5 font-sans text-sm font-semibold text-soft hover:text-foreground aria-pressed:text-foreground";

/**
 * Shows a code block. The colours come from the build (see build/highlight-code.ts):
 * `html` holds one finished line of HTML per line of code.
 */
export const TerminalCode = memo(function TerminalCode({ html }: { html: string }) {
  const boxRef = useRef<HTMLDivElement>(null);
  const codeRef = useRef<HTMLElement>(null);
  const [copied, setCopied] = useState(false);
  const [wrapped, setWrapped] = useState(false);
  const [open, setOpen] = useState(false);

  const { count, markup } = useMemo(() => {
    const lines = html.split("\n");
    return {
      count: lines.length,
      markup: { __html: lines.map((l) => `<span class="code-line">${l}</span>`).join("\n") },
    };
  }, [html]);
  const folded = count > FOLD && !open;

  const copy = async () => {
    await navigator.clipboard.writeText(codeRef.current?.textContent ?? "");
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const toggle = () => {
    setOpen(!open);
    // Folding a long block must not leave the reader far below it.
    if (open) requestAnimationFrame(() => boxRef.current?.scrollIntoView({ block: "nearest" }));
  };

  return (
    <div ref={boxRef} className="on-ink group relative my-6 scroll-mt-6">
      {/* Out of the way until the mouse is over the block. Always there on touch screens. */}
      <div className="absolute right-1 top-1 z-10 flex opacity-0 focus-within:opacity-100 group-hover:opacity-100 pointer-coarse:static pointer-coarse:justify-end pointer-coarse:px-1 pointer-coarse:pt-1 pointer-coarse:opacity-100 print:hidden">
        <button
          type="button"
          aria-pressed={wrapped}
          onClick={() => setWrapped(!wrapped)}
          className={TOOL}
        >
          Wrap
        </button>
        <button type="button" onClick={copy} className={TOOL}>
          {copied ? "Copied" : "Copy"}
        </button>
      </div>
      <div
        className={`relative py-5 pointer-coarse:pt-1 ${wrapped ? "overflow-x-hidden" : "overflow-x-auto"} ${
          folded ? "max-h-[262px] overflow-y-hidden" : ""
        }`}
      >
        <code
          ref={codeRef}
          className={`code-lines ${wrapped ? "code-lines-wrap" : ""}`}
          dangerouslySetInnerHTML={markup}
        />
      </div>
      {count > FOLD && (
        <button
          type="button"
          aria-expanded={open}
          onClick={toggle}
          className="relative w-full bg-code-bg px-5 py-3 text-left text-[0.9375rem] font-semibold underline decoration-1 underline-offset-4 before:pointer-events-none before:absolute before:inset-x-0 before:bottom-full before:h-14 before:bg-linear-to-t before:from-code-bg before:to-transparent aria-expanded:before:hidden"
        >
          {open ? `Show the first ${FOLD} lines` : `Show all ${count} lines`}
        </button>
      )}
    </div>
  );
});
