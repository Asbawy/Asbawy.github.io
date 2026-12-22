import React, { useMemo, useRef, useState } from "react";
import { Check, Copy, WrapText, ListOrdered, ChevronDown, ChevronUp } from "lucide-react";

const COLLAPSE_LINE_THRESHOLD = 10;

/**
 * Shows a code block. The colours come from the build (see build/highlight-code.ts):
 * `html` holds one finished line of HTML per line of code.
 */
export const TerminalCode = React.memo(function TerminalCode({
  title = "bash",
  html,
}: {
  title?: string;
  html: string;
}) {
  const containerRef = useRef<HTMLDivElement>(null);
  const codeRef = useRef<HTMLElement>(null);
  const [copied, setCopied] = useState(false);
  const [isWrapped, setIsWrapped] = useState(false);
  const [showLineNumbers, setShowLineNumbers] = useState(false);
  const [isExpanded, setIsExpanded] = useState(false);

  const { lines, markup } = useMemo(() => {
    const all = html.split("\n");
    return {
      lines: all.length,
      markup: { __html: all.map((l) => `<span class="code-line">${l}</span>`).join("\n") },
    };
  }, [html]);

  const totalLines = lines;
  const isCollapsible = totalLines > COLLAPSE_LINE_THRESHOLD;
  const shouldCollapse = isCollapsible && !isExpanded;

  const handleCopy = () => {
    navigator.clipboard.writeText(codeRef.current?.textContent ?? "");
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleToggleExpand = () => {
    if (isExpanded) {
      if (containerRef.current) {
        const rect = containerRef.current.getBoundingClientRect();
        const scrollTop = window.pageYOffset || document.documentElement.scrollTop;
        const targetY = scrollTop + rect.top - 80;
        setIsExpanded(false);
        setTimeout(() => {
          window.scrollTo({ top: Math.max(0, targetY), behavior: "smooth" });
        }, 10);
      } else {
        setIsExpanded(false);
      }
    } else {
      setIsExpanded(true);
    }
  };

  return (
    <div
      ref={containerRef}
      className="my-6 rounded-xl border border-white/[0.08] bg-[#0a0a0c]/90 backdrop-blur-md shadow-[0_8px_30px_rgba(0,0,0,0.6)] overflow-hidden group text-foreground light:border-border/60 light:bg-white/40 light:backdrop-blur-md light:text-[#333333] light:shadow-[0_8px_30px_rgb(0,0,0,0.06)] max-w-[75ch]"
    >
      {/* Top Header Bar */}
      <div className="flex items-center justify-between border-b border-white/[0.05] bg-black/40 px-4 py-2.5 select-none light:border-border/60 light:bg-white/50">
        <div className="flex items-center gap-2 shrink-0">
          <span className="h-3 w-3 rounded-full bg-[#ff5f56] shadow-[0_0_5px_rgba(255,95,86,0.3)] border border-[#e0443e]" />
          <span className="h-3 w-3 rounded-full bg-[#ffbd2e] shadow-[0_0_5px_rgba(255,189,46,0.3)] border border-[#dea123]" />
          <span className="h-3 w-3 rounded-full bg-[#27c93f] shadow-[0_0_5px_rgba(39,201,63,0.3)] border border-[#1aab29]" />
        </div>
        <span className="font-mono text-[12px] uppercase tracking-[0.2em] text-muted-foreground ml-4 truncate light:text-[#666666]">
          ~ / {title}
        </span>
        <div className="flex items-center gap-2">
          {/* Line Numbers Toggle */}
          <button
            onClick={() => setShowLineNumbers(!showLineNumbers)}
            className={`p-1 rounded transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-foreground/30 ${
              showLineNumbers
                ? "text-foreground bg-foreground/10"
                : "text-muted-foreground hover:text-foreground hover:bg-muted/80"
            }`}
            title="Toggle line numbers"
            aria-label="Toggle line numbers"
          >
            <ListOrdered className="h-3.5 w-3.5" />
          </button>

          {/* Wrap Toggle */}
          <button
            onClick={() => setIsWrapped(!isWrapped)}
            className={`p-1 rounded transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-foreground/30 ${
              isWrapped
                ? "text-foreground bg-foreground/10"
                : "text-muted-foreground hover:text-foreground hover:bg-muted/80"
            }`}
            title="Toggle line wrapping"
            aria-label="Toggle line wrapping"
          >
            <WrapText className="h-3.5 w-3.5" />
          </button>

          {/* Copy Button */}
          <button
            onClick={handleCopy}
            className="text-muted-foreground hover:text-foreground hover:bg-muted/80 transition-colors p-1 rounded cursor-pointer focus-visible:outline-none"
            title="Copy code"
            aria-label="Copy code"
          >
            {copied ? (
              <Check className="h-3.5 w-3.5 text-foreground" />
            ) : (
              <Copy className="h-3.5 w-3.5" />
            )}
          </button>
        </div>
      </div>

      {/* Code Container */}
      <div className="relative">
        <div
          className={`py-3 transition-[max-height] duration-300 ease-in-out ${
            isWrapped ? "overflow-x-hidden" : "overflow-x-auto"
          }`}
          style={
            shouldCollapse ? { maxHeight: "250px", overflowY: "hidden" } : { maxHeight: "none" }
          }
        >
          <code
            ref={codeRef}
            className={`code-lines ${isWrapped ? "code-lines-wrap" : ""} ${
              showLineNumbers ? "code-lines-numbered" : ""
            }`}
            dangerouslySetInnerHTML={markup}
          />
        </div>

        {/* Gradient Fade Mask when Collapsed */}
        {shouldCollapse && (
          <div
            className="absolute bottom-0 left-0 right-0 h-20 pointer-events-none"
            style={{
              background: "linear-gradient(to bottom, transparent 0%, var(--card) 100%)",
            }}
          />
        )}
      </div>

      {/* Expand / Collapse Action Bar */}
      {isCollapsible && (
        <button
          onClick={handleToggleExpand}
          className="group/toggle flex items-center justify-center gap-2 w-full py-2.5 px-4 border-t border-border/50 bg-secondary/40 hover:bg-secondary/80 transition-all duration-200 cursor-pointer select-none light:bg-white/30 light:hover:bg-white/60 light:border-border/30"
          title={isExpanded ? "Show first 10 lines" : `Show all ${totalLines} lines`}
        >
          {isExpanded ? (
            <>
              <ChevronUp className="h-4 w-4 text-muted-foreground group-hover/toggle:text-foreground transition-transform duration-200 group-hover/toggle:-translate-y-0.5" />
              <span className="text-[12px] font-mono font-medium uppercase tracking-wider text-muted-foreground group-hover/toggle:text-foreground">
                Show first 10 lines
              </span>
            </>
          ) : (
            <>
              <ChevronDown className="h-4 w-4 text-muted-foreground group-hover/toggle:text-foreground transition-transform duration-200 group-hover/toggle:translate-y-0.5" />
              <span className="text-[12px] font-mono font-medium uppercase tracking-wider text-muted-foreground group-hover/toggle:text-foreground">
                Show all {totalLines} lines
              </span>
            </>
          )}
        </button>
      )}
    </div>
  );
});
