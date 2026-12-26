import React, {
  lazy,
  useId,
  useMemo,
  useState,
  type ComponentPropsWithoutRef,
  type ReactNode,
} from "react";
import { Callout } from "@/components/Callout";
import { TerminalCode } from "@/components/cyber/TerminalCode";
import { Mermaid } from "@/components/cyber/Mermaid";
import { SpoilerFlag, KillChain, SkillMatrix } from "@/components/cyber/WriteupComponents";
import { ScriptVault, FileAttachment } from "@/components/cyber/CodeExplorer";
import { TerminalReplay } from "@/components/cyber/TerminalReplay";

const BufferOverflowVisualizer = lazy(() =>
  import("@/components/cyber/BufferOverflowVisualizer").then((m) => ({
    default: m.BufferOverflowVisualizer,
  })),
);
const SstiDecisionTree = lazy(() =>
  import("@/components/cyber/SstiDecisionTree").then((m) => ({
    default: m.SstiDecisionTree,
  })),
);
const NetExecArchitecture = lazy(() =>
  import("@/components/cyber/NetExecArchitecture").then((m) => ({
    default: m.NetExecArchitecture,
  })),
);
const NetExecCommandAnatomy = lazy(() =>
  import("@/components/cyber/NetExecCommandAnatomy").then((m) => ({
    default: m.NetExecCommandAnatomy,
  })),
);

/**
 * Recursively extracts plain text from React nodes/children.
 */
function getNodeText(node: React.ReactNode): string {
  if (node === null || node === undefined || typeof node === "boolean") {
    return "";
  }
  if (typeof node === "string" || typeof node === "number") {
    return String(node);
  }
  if (Array.isArray(node)) {
    return node.map(getNodeText).join("");
  }
  if (React.isValidElement(node)) {
    return getNodeText((node.props as { children?: React.ReactNode }).children);
  }
  return "";
}

/**
 * Robust heading ID generation for TOC linking and anchor scroll.
 */
function getHeadingId(
  id?: string,
  children?: React.ReactNode,
  seen?: Map<string, number>,
): string | undefined {
  if (id) return id;
  const text = getNodeText(children);
  if (!text || !text.trim()) return undefined;
  const base = text
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "");
  if (!seen) return base;
  const count = (seen.get(base) || 0) + 1;
  seen.set(base, count);
  return count > 1 ? `${base}-${count}` : base;
}

type TabProps = { label?: string; children?: ReactNode };

/** Several versions of the same command, one at a time. */
function Tabs({ children }: { children?: ReactNode }) {
  const id = useId();
  const [active, setActive] = useState(0);
  const tabs = React.Children.toArray(children).filter(
    (child): child is React.ReactElement<TabProps> => React.isValidElement(child),
  );
  if (!tabs.length) return null;

  const onKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
    const move = { ArrowRight: 1, ArrowLeft: -1 }[e.key];
    if (!move) return;
    e.preventDefault();
    const next = (active + move + tabs.length) % tabs.length;
    setActive(next);
    (e.currentTarget.children[next] as HTMLElement).focus();
  };

  return (
    <div className="my-8">
      <div role="tablist" onKeyDown={onKeyDown} className="flex flex-wrap gap-2">
        {tabs.map((tab, i) => (
          <button
            key={i}
            type="button"
            role="tab"
            id={`${id}-tab-${i}`}
            aria-controls={`${id}-panel`}
            aria-selected={i === active}
            tabIndex={i === active ? 0 : -1}
            onClick={() => setActive(i)}
            className="chip"
          >
            {tab.props.label ?? `Tab ${i + 1}`}
          </button>
        ))}
      </div>
      <div
        role="tabpanel"
        id={`${id}-panel`}
        aria-labelledby={`${id}-tab-${active}`}
        className="[&>*:first-child]:mt-4"
      >
        {tabs[active].props.children}
      </div>
    </div>
  );
}

const Tab = ({ children }: TabProps) => <div>{children}</div>;

/** Added at build time by build/rehype-article.ts. */
type CodeProps = { "data-html"?: string };

export function useSharedMdxComponents(setLightboxSrc?: (src: string) => void) {
  const seenIds = useMemo(() => new Map<string, number>(), []);
  return useMemo(() => {
    seenIds.clear();
    const heading =
      (Tag: "h2" | "h3" | "h4", look: string) => (props: ComponentPropsWithoutRef<"h2">) => (
        <Tag id={getHeadingId(props.id, props.children, seenIds)} className={look} {...props} />
      );
    return {
      h2: heading(
        "h2",
        "mt-16 mb-4 font-display text-[1.875rem] font-light leading-tight tracking-tight",
      ),
      h3: heading("h3", "mt-11 mb-3 font-display text-[1.375rem] leading-snug"),
      h4: heading("h4", "mt-8 mb-2 text-lg font-bold leading-snug"),
      p: (props: ComponentPropsWithoutRef<"p">) => <p className="my-5" {...props} />,
      ul: (props: ComponentPropsWithoutRef<"ul">) => (
        <ul className="my-5 list-disc space-y-2 pl-5 marker:text-soft" {...props} />
      ),
      ol: (props: ComponentPropsWithoutRef<"ol">) => (
        <ol className="my-5 list-decimal space-y-2 pl-6 marker:font-semibold" {...props} />
      ),
      li: (props: ComponentPropsWithoutRef<"li">) => <li className="pl-1 [&>*]:my-2" {...props} />,
      hr: () => <hr className="my-12 border-line" />,
      a: (props: ComponentPropsWithoutRef<"a">) => (
        <a
          className="link"
          {...(/^https?:/.test(props.href ?? "") && {
            target: "_blank",
            rel: "noopener noreferrer",
          })}
          {...props}
        />
      ),
      strong: (props: ComponentPropsWithoutRef<"strong">) => (
        <strong className="font-bold" {...props} />
      ),
      code: (props: ComponentPropsWithoutRef<"code"> & CodeProps) => {
        if (props["data-html"] !== undefined) return <TerminalCode html={props["data-html"]} />;
        if (props.className === "language-mermaid") {
          return <Mermaid chart={props.children as string} />;
        }
        return (
          <code className="whitespace-pre-wrap break-words bg-chip px-1.5 py-0.5 text-[0.875em]">
            {props.children}
          </code>
        );
      },
      pre: (props: { children?: ReactNode }) => <>{props.children}</>,
      img: ({ src, alt, ...props }: ComponentPropsWithoutRef<"img">) => {
        const picture = (
          <img
            {...props}
            src={src}
            alt={alt ?? ""}
            loading="lazy"
            decoding="async"
            className="h-auto w-full"
          />
        );
        return (
          <figure className="my-9">
            {src && setLightboxSrc ? (
              <button
                type="button"
                aria-label={`Make this picture bigger${alt ? `: ${alt}` : ""}`}
                onClick={() => setLightboxSrc(src)}
                className="block w-full cursor-zoom-in!"
              >
                {picture}
              </button>
            ) : (
              picture
            )}
            {alt && (
              <figcaption className="mt-2 text-center text-[0.9375rem] text-balance text-soft">
                {alt}
              </figcaption>
            )}
          </figure>
        );
      },
      table: (props: ComponentPropsWithoutRef<"table">) => (
        <div className="my-8 overflow-x-auto">
          <table className="w-full border-collapse text-left text-[0.9375rem]" {...props} />
        </div>
      ),
      thead: (props: ComponentPropsWithoutRef<"thead">) => <thead {...props} />,
      tr: (props: ComponentPropsWithoutRef<"tr">) => (
        <tr className="border-b border-line last:border-0 [thead_&]:border-b" {...props} />
      ),
      th: (props: ComponentPropsWithoutRef<"th">) => (
        <th className="py-2.5 pr-5 align-bottom font-semibold text-soft last:pr-0" {...props} />
      ),
      td: (props: ComponentPropsWithoutRef<"td">) => (
        <td className="py-3 pr-5 align-top leading-snug last:pr-0" {...props} />
      ),
      blockquote: (props: ComponentPropsWithoutRef<"blockquote">) => (
        <blockquote
          className="my-8 bg-muted px-5 py-4 md:px-6 [&>*:first-child]:mt-0 [&>*:last-child]:mb-0"
          {...props}
        />
      ),
      Callout,
      Tabs,
      Tab,
      SpoilerFlag,
      KillChain,
      SkillMatrix,
      TerminalReplay,
      ScriptVault,
      FileAttachment,
      BufferOverflowVisualizer,
      NetExecArchitecture,
      NetExecCommandAnatomy,
      SstiDecisionTree,
    };
  }, [setLightboxSrc, seenIds]);
}
