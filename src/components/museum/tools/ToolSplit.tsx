import type { ReactNode } from "react";

/** What you type on the left, the answers on the right. */
export function ToolSplit({
  title,
  input,
  children,
}: {
  title: string;
  input: ReactNode;
  children: ReactNode;
}) {
  return (
    <div className="grid gap-x-14 gap-y-12 lg:grid-cols-[minmax(0,2fr)_minmax(0,3.45fr)]">
      <section>
        <h2 className="title-section">{title}</h2>
        <div className="mt-5">{input}</div>
      </section>
      <section className="min-w-0" aria-live="polite">
        {children}
      </section>
    </div>
  );
}

export function Samples({
  samples,
  onPick,
}: {
  samples: { name: string; value: string }[];
  onPick: (value: string) => void;
}) {
  return (
    <div className="mt-6 flex flex-wrap items-center gap-2">
      <p className="mr-1 text-soft">Try one:</p>
      {samples.map(({ name, value }) => (
        <button key={name} type="button" className="chip" onClick={() => onPick(value)}>
          {name}
        </button>
      ))}
    </div>
  );
}
