import type { ReactNode } from "react";
import { CopyButton } from "@/components/museum/tools/CopyButton";

/** The frame around every drawing and small tool inside an article. */
export function Widget({
  title,
  note,
  children,
}: {
  title: string;
  note?: ReactNode;
  children: ReactNode;
}) {
  return (
    <section aria-label={title} className="my-10 border-t-[3px] border-foreground pt-5">
      <p className="font-display text-[1.375rem] leading-snug">{title}</p>
      {note && <p className="mt-2 leading-normal text-soft">{note}</p>}
      <div className="mt-5">{children}</div>
    </section>
  );
}

/** A row of buttons where one is chosen. */
export function Choices<T extends string | number>({
  label,
  options,
  value,
  onChange,
}: {
  label: string;
  options: readonly (readonly [T, string])[];
  value: T | null;
  onChange: (value: T) => void;
}) {
  return (
    <div role="group" aria-label={label} className="flex flex-wrap gap-2">
      {options.map(([id, text]) => (
        <button
          key={id}
          type="button"
          aria-pressed={id === value}
          onClick={() => onChange(id)}
          className="chip"
        >
          {text}
        </button>
      ))}
    </div>
  );
}

export interface Message {
  from: string;
  to: string;
  text: string;
  note?: string;
  /** Set on the step where the defence fails. */
  critical?: string | boolean;
}

const isAttacker = (name: string) => /attacker|rogue/i.test(name);

/** Who sends what to whom, in order. The attacker's name is red. */
export function MessageFlow({ messages, result }: { messages: Message[]; result?: string }) {
  const name = (who: string) => <span className={isAttacker(who) ? "text-link" : ""}>{who}</span>;
  return (
    <>
      <ol className="border-t border-line">
        {messages.map(({ from, to, text, note, critical }, i) => (
          <li
            key={i}
            className={`grid grid-cols-[2.25rem_minmax(0,1fr)] border-b border-line py-3.5 ${critical ? "bg-chip px-4 max-sm:-mx-4 sm:-mx-4" : ""}`}
          >
            <span className="font-display text-xl leading-snug">{i + 1}</span>
            <div className="leading-normal">
              <p className="font-semibold">
                {name(from)}
                {from !== to && (
                  <>
                    <span aria-hidden="true"> → </span>
                    <span className="sr-only"> to </span>
                    {name(to)}
                  </>
                )}
              </p>
              <p className="mt-0.5">{text}</p>
              {note && <p className="mt-0.5 text-soft">{note}</p>}
              {typeof critical === "string" && <p className="mt-1.5 font-semibold">{critical}</p>}
            </div>
          </li>
        ))}
      </ol>
      {result && (
        <p className="mt-5 leading-normal">
          <strong className="font-bold">Result:</strong> {result}
        </p>
      )}
    </>
  );
}

/** One command or payload on black, with a copy button. */
export function Command({ code, what = "the command" }: { code: string; what?: string }) {
  return (
    <div className="on-ink mt-5 flex flex-wrap items-baseline justify-between gap-x-6 gap-y-2 px-5 py-4 md:px-6">
      <code className="font-mono text-sm leading-6 [overflow-wrap:anywhere]">{code}</code>
      <CopyButton
        text={code}
        what={what}
        className="text-[0.9375rem] font-semibold underline decoration-1 underline-offset-4"
      />
    </div>
  );
}
