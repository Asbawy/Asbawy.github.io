import { CopyButton } from "@/components/museum/tools/CopyButton";

/** The flag, closed until the reader opens it, so nobody sees it by accident. */
export function SpoilerFlag({ label = "Flag", flag }: { label?: string; flag?: string }) {
  if (!flag) {
    return (
      <p className="my-6 bg-card px-5 py-4">
        <strong className="font-bold">{label}</strong> found. Run the steps to get your own.
      </p>
    );
  }
  return (
    <details className="group my-6 bg-card">
      <summary className="flex cursor-pointer list-none flex-wrap items-baseline justify-between gap-x-6 gap-y-1 px-5 py-4 [&::-webkit-details-marker]:hidden">
        <strong className="font-bold">{label}</strong>
        <span className="link text-[0.9375rem]">
          <span className="group-open:hidden">Show the flag</span>
          <span className="hidden group-open:inline">Hide the flag</span>
        </span>
      </summary>
      <div className="flex flex-wrap items-baseline justify-between gap-x-6 gap-y-2 px-5 pb-4">
        <code className="font-mono text-[0.9375rem] [overflow-wrap:anywhere]">{flag}</code>
        <CopyButton text={flag} what={label} />
      </div>
    </details>
  );
}

export interface KillChainStep {
  phase: string;
  title: string;
  desc?: string;
  technique?: string;
  tools?: string[];
}

/** The attack from the first scan to the last flag, one ruled row per step. */
export function KillChain({ steps }: { steps: KillChainStep[] }) {
  return (
    <ol className="my-8 border-t-[3px] border-foreground">
      {steps.map(({ phase, title, desc, technique, tools }) => (
        <li
          key={title}
          className="grid gap-x-8 gap-y-1 border-b border-line py-5 sm:grid-cols-[8.5rem_minmax(0,1fr)]"
        >
          <p className="font-semibold text-link sm:pt-0.5">{phase}</p>
          <div>
            <p className="font-display text-xl leading-snug">{title}</p>
            {desc && <p className="mt-2 leading-normal">{desc}</p>}
            <dl className="mt-3 space-y-1 text-[0.9375rem]">
              {technique && (
                <div>
                  <dt className="inline text-soft">Technique: </dt>
                  <dd className="inline font-semibold">{technique}</dd>
                </div>
              )}
              {tools && tools.length > 0 && (
                <div>
                  <dt className="inline text-soft">Tools: </dt>
                  <dd className="inline font-semibold">{tools.join(", ")}</dd>
                </div>
              )}
            </dl>
          </div>
        </li>
      ))}
    </ol>
  );
}

export interface SkillItem {
  name: string;
  /** 1 to 10 */
  level: number;
}

/** What the machine asks of you, from 1 to 10. */
export function SkillMatrix({ skills }: { skills: SkillItem[] }) {
  return (
    <figure className="my-8">
      <figcaption className="font-display text-xl">Skills you need</figcaption>
      <dl className="mt-3">
        {skills.map(({ name, level }) => (
          <div
            key={name}
            className="grid items-center gap-x-6 gap-y-1 py-1.5 sm:grid-cols-[minmax(0,1fr)_minmax(0,1.2fr)]"
          >
            <dt>{name}</dt>
            <dd className="flex items-center gap-2.5 pr-14 font-semibold tabular-nums">
              <span
                aria-hidden="true"
                className="h-4 shrink-0 rounded-r-[3px] bg-(--bar-blue)"
                style={{ width: `${Math.min(level, 10) * 10}%` }}
              />
              <span className="shrink-0">{level} of 10</span>
            </dd>
          </div>
        ))}
      </dl>
    </figure>
  );
}
