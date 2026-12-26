import * as Dialog from "@radix-ui/react-dialog";
import type { HLJSApi } from "highlight.js";
import { useEffect, useMemo, useState } from "react";
import { CopyButton } from "@/components/museum/tools/CopyButton";

export interface AttachedFile {
  name: string;
  description?: string;
  language?: string;
  code: string;
  /** Kept with the scripts, not shown. */
  size?: string;
  author?: string;
  tags?: string[];
}

/** Name shown to the reader, and the name highlight.js knows. */
const LANGUAGES: Record<string, [string, string]> = {
  py: ["Python", "python"],
  sh: ["Bash", "bash"],
  bash: ["Bash", "bash"],
  ps1: ["PowerShell", "powershell"],
  c: ["C", "c"],
  h: ["C", "c"],
  cpp: ["C++", "cpp"],
  js: ["JavaScript", "javascript"],
  ts: ["TypeScript", "typescript"],
  json: ["JSON", "json"],
  yml: ["YAML", "yaml"],
  yaml: ["YAML", "yaml"],
  sql: ["SQL", "sql"],
  rb: ["Ruby", "ruby"],
  go: ["Go", "go"],
  rs: ["Rust", "rust"],
  php: ["PHP", "php"],
  xml: ["XML", "xml"],
  html: ["HTML", "xml"],
};

const languageOf = ({ name, language }: AttachedFile) =>
  LANGUAGES[name.split(".").pop()?.toLowerCase() ?? ""] ??
  Object.values(LANGUAGES).find(([, id]) => id === language) ?? ["Text", "plaintext"];

const lineCount = (file: AttachedFile) => file.code.trimEnd().split("\n").length;

function download({ name, code }: AttachedFile) {
  const url = URL.createObjectURL(new Blob([code], { type: "text/plain;charset=utf-8" }));
  const link = Object.assign(document.createElement("a"), { href: url, download: name });
  link.click();
  URL.revokeObjectURL(url);
}

const escapeHtml = (text: string) =>
  text.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

/** Cuts coloured code into lines. A colour that runs over several lines is reopened on each. */
function toLines(html: string): string[] {
  const open: string[] = [];
  return html.split("\n").map((line) => {
    const start = open.join("");
    for (const [tag] of line.matchAll(/<span[^>]*>|<\/span>/g)) {
      if (tag === "</span>") open.pop();
      else open.push(tag);
    }
    return start + line + "</span>".repeat(open.length);
  });
}

/** The highlighter is only downloaded when someone opens a file. */
function useColouredCode(file: AttachedFile | undefined): string {
  const [hljs, setHljs] = useState<HLJSApi | null>(null);
  const isOpen = file !== undefined;
  useEffect(() => {
    if (isOpen) import("highlight.js/lib/common").then((m) => setHljs(() => m.default));
  }, [isOpen]);

  return useMemo(() => {
    if (!file) return "";
    const [, language] = languageOf(file);
    const code = file.code.trimEnd();
    const html = hljs?.getLanguage(language)
      ? hljs.highlight(code, { language, ignoreIllegals: true }).value
      : escapeHtml(code);
    return toLines(html)
      .map((line) => `<span class="code-line">${line}</span>`)
      .join("\n");
  }, [file, hljs]);
}

const TOOL =
  "font-semibold underline decoration-1 underline-offset-4 aria-pressed:decoration-[3px]";

/** One file at a time, on black, as big as the window. */
function CodeWindow({
  files,
  chosen,
  onChoose,
}: {
  files: AttachedFile[];
  /** Null when the window is closed. */
  chosen: number | null;
  onChoose: (index: number | null) => void;
}) {
  const [wrap, setWrap] = useState(false);
  const file = chosen === null ? undefined : files[chosen];
  const html = useColouredCode(file);

  return (
    <Dialog.Root open={file !== undefined} onOpenChange={(open) => !open && onChoose(null)}>
      <Dialog.Portal>
        <Dialog.Content
          aria-describedby={undefined}
          className="on-ink fixed inset-0 z-50 flex flex-col focus:outline-none"
        >
          {file && (
            <>
              <div className="border-b border-line px-5 py-4 md:px-8">
                <div className="flex flex-wrap items-center justify-between gap-x-10 gap-y-3">
                  <Dialog.Title className="font-mono text-lg font-semibold [overflow-wrap:anywhere]">
                    {file.name}
                  </Dialog.Title>
                  <div className="flex flex-wrap items-center gap-x-6 gap-y-2">
                    <button
                      type="button"
                      aria-pressed={wrap}
                      onClick={() => setWrap(!wrap)}
                      className={TOOL}
                    >
                      Wrap
                    </button>
                    <CopyButton text={file.code} what={file.name} className={TOOL} />
                    <button type="button" onClick={() => download(file)} className={TOOL}>
                      Download
                    </button>
                    <Dialog.Close className="pill bg-foreground text-background">
                      Close
                    </Dialog.Close>
                  </div>
                </div>
                {files.length > 1 && (
                  <div role="group" aria-label="Files" className="mt-4 flex gap-2 overflow-x-auto">
                    {files.map((f, i) => (
                      <button
                        key={f.name}
                        type="button"
                        aria-pressed={i === chosen}
                        onClick={() => onChoose(i)}
                        className="chip shrink-0 font-mono text-sm"
                      >
                        {f.name}
                      </button>
                    ))}
                  </div>
                )}
              </div>
              <div key={file.name} tabIndex={0} className="flex-1 overflow-auto py-5">
                <code
                  className={`code-lines code-lines-numbered ${wrap ? "code-lines-wrap" : ""}`}
                  dangerouslySetInnerHTML={{ __html: html }}
                />
              </div>
            </>
          )}
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}

function FileRow({ file, onOpen }: { file: AttachedFile; onOpen: () => void }) {
  return (
    <li className="border-b border-line py-4">
      <div className="flex flex-wrap items-baseline justify-between gap-x-8 gap-y-1">
        <button
          type="button"
          onClick={onOpen}
          className="link text-left font-mono [overflow-wrap:anywhere]"
        >
          {file.name}
        </button>
        <span className="text-[0.9375rem] text-soft">
          {languageOf(file)[0]}, {lineCount(file)} lines
        </span>
      </div>
      {file.description && <p className="mt-1.5 leading-normal">{file.description}</p>}
      <p className="mt-2 flex gap-5 text-[0.9375rem]">
        <button type="button" onClick={onOpen} className="link">
          Read
        </button>
        <CopyButton text={file.code} what={file.name} className="link" />
        <button type="button" onClick={() => download(file)} className="link">
          Download<span className="sr-only"> {file.name}</span>
        </button>
      </p>
    </li>
  );
}

/** All the scripts that come with a writeup. */
export function ScriptVault({
  title = "Scripts",
  description,
  files,
}: {
  title?: string;
  description?: string;
  files: AttachedFile[];
}) {
  const [chosen, setChosen] = useState<number | null>(null);
  return (
    <div className="my-8 border-t-[3px] border-foreground pt-5">
      <p className="font-display text-[1.375rem] leading-snug">{title}</p>
      {description && <p className="mt-2 leading-normal">{description}</p>}
      <ul className="mt-4 border-t border-line">
        {files.map((file, i) => (
          <FileRow key={file.name} file={file} onOpen={() => setChosen(i)} />
        ))}
      </ul>
      <CodeWindow files={files} chosen={chosen} onChoose={setChosen} />
    </div>
  );
}

/** One of those scripts, at the point in the text where it is used. */
export function FileAttachment(props: AttachedFile | { file: AttachedFile }) {
  const [chosen, setChosen] = useState<number | null>(null);
  const file = "file" in props ? props.file : props;
  const files = [file];
  return (
    <>
      <ul className="my-6 border-t border-line">
        <FileRow file={file} onOpen={() => setChosen(0)} />
      </ul>
      <CodeWindow files={files} chosen={chosen} onChoose={setChosen} />
    </>
  );
}
