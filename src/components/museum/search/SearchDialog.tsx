import { DialogTitle } from "@radix-ui/react-dialog";
import { useNavigate } from "@tanstack/react-router";
import { Command } from "cmdk";
import { X } from "lucide-react";
import { useEffect, useMemo, useRef } from "react";
import { Art } from "@/components/museum/Art";
import { SECTIONS } from "@/components/museum/links";
import { library, type LibraryItem } from "@/data/library";

/** "Buffer Overflow" and "buffer-overflow" are one tag. */
const plain = (tag: string) => tag.toLowerCase().replace(/[-_ ]/g, "");

const texts = library.map((item) => ({
  item,
  title: ` ${item.title} ${item.shortTitle}`.toLowerCase(),
  tags: item.tags.map(plain),
  all: [item.title, item.shortTitle, item.summary, item.kind, item.category, ...item.tags]
    .join(" ")
    .toLowerCase(),
}));

/**
 * Every typed word must be in the article's words. Titles come first, then tags. When the
 * words are a tag, only articles with that tag or those exact words count.
 */
function find(query: string): LibraryItem[] {
  const text = query.trim().toLowerCase();
  const words = text.split(/\s+/).filter(Boolean);
  if (words.length === 0) return [];
  const tag = plain(text);
  const isTag = texts.some(({ tags }) => tags.includes(tag));
  return texts
    .filter(({ all, tags }) =>
      isTag ? tags.includes(tag) || all.includes(text) : words.every((w) => all.includes(w)),
    )
    .map(({ item, title, tags }) => ({
      item,
      rank: words.every((w) => title.includes(` ${w}`)) ? 0 : tags.includes(tag) ? 1 : 2,
    }))
    .sort((a, b) => a.rank - b.rank)
    .map(({ item }) => item);
}

const ROW =
  "cursor-pointer border-t border-line py-6 data-[selected=true]:bg-chip data-[selected=true]:shadow-[-1.25rem_0_0_var(--chip),1.25rem_0_0_var(--chip)]";

/** The search page. It is loaded the first time someone opens it (see CommandPalette). */
export default function SearchDialog({
  open,
  onOpenChange,
  query,
  onQueryChange,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  query: string;
  onQueryChange: (query: string) => void;
}) {
  const navigate = useNavigate();
  const list = useRef<HTMLDivElement>(null);
  const results = useMemo(() => find(query), [query]);
  const empty = query.trim() === "";

  // New words, new list: start reading it from the top.
  useEffect(() => {
    list.current?.closest("[role=dialog]")?.scrollTo(0, 0);
  }, [query]);

  const go = (path: string) => {
    onOpenChange(false);
    navigate({ to: path });
  };

  return (
    <Command.Dialog
      open={open}
      onOpenChange={onOpenChange}
      label="Search the blog"
      shouldFilter={false}
      overlayClassName="fixed inset-0 z-50 bg-background"
      contentClassName="fixed inset-0 z-50 overflow-y-auto overscroll-contain bg-background text-foreground focus:outline-none"
    >
      <div className="room pb-20 pt-8 md:pt-12">
        <div className="flex items-center justify-between">
          <DialogTitle className="font-semibold">Search the blog</DialogTitle>
          <button
            type="button"
            onClick={() => onOpenChange(false)}
            className="-mr-2.5 grid h-11 w-11 place-items-center"
          >
            <X aria-hidden="true" className="h-6 w-6" strokeWidth={1.75} />
            <span className="sr-only">Close search</span>
          </button>
        </div>
        <Command.Input
          value={query}
          onValueChange={onQueryChange}
          placeholder="Type a word"
          className="title-page w-full border-b-[3px] border-foreground bg-transparent pb-3 pt-2 caret-link outline-none placeholder:text-foreground/35"
        />
        <p role="status" className="mt-4 text-soft">
          {empty
            ? `${library.length} posts to look through. Try a name, a tool or a tag.`
            : results.length === 0
              ? "Nothing found. Try fewer words, or a shorter one."
              : results.length === 1
                ? "1 post"
                : `${results.length} posts`}
        </p>
        <Command.List ref={list} className="mt-8 max-w-[56rem]">
          {empty
            ? SECTIONS.map(({ to, label }) => (
                <Command.Item
                  key={to}
                  value={to}
                  onSelect={() => go(to)}
                  className={`${ROW} title-card py-4`}
                >
                  {label}
                </Command.Item>
              ))
            : results.map((item) => (
                <Command.Item
                  key={item.path}
                  value={item.path}
                  onSelect={() => go(item.path)}
                  className={`${ROW} flex gap-6`}
                >
                  {item.kind === "Research" && (
                    <div className="w-24 shrink-0">
                      <Art name={item.art} className="aspect-[9/10]" />
                    </div>
                  )}
                  <div className="min-w-0">
                    <p className="font-display text-[1.375rem] leading-tight tracking-tight md:text-[1.75rem]">
                      {item.kind === "Research" ? item.title : item.shortTitle}
                    </p>
                    <p className="mt-1.5 leading-normal">{item.summary}</p>
                    <p className="mt-1 text-soft">{item.kind}</p>
                  </div>
                </Command.Item>
              ))}
        </Command.List>
      </div>
    </Command.Dialog>
  );
}
