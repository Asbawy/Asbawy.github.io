import { useEffect, useRef, useState } from "react";
import { CopyButton } from "@/components/museum/tools/CopyButton";

export interface TerminalStep {
  label?: string;
  /** Older name for `label` */
  title?: string;
  command?: string;
  output?: OutputLine[];
  /** Older name for `output` */
  lines?: OutputLine[];
  /** Wait before the next step, in milliseconds */
  delayAfter?: number;
}

export interface OutputLine {
  text: string;
  color?: "green" | "red" | "yellow" | "blue" | "cyan" | "magenta" | "white" | "muted";
}

export interface FlagItem {
  label?: string;
  flag: string;
}

interface TerminalReplayProps {
  title?: string;
  steps: TerminalStep[];
  /** The whole script, shown when the reader asks for it */
  rawScript?: string;
  flag?: string;
  flags?: Array<FlagItem | string>;
  /** What the script did, in a few lines, shown at the end */
  flagSummary?: string[];
}

const COLORS: Record<NonNullable<OutputLine["color"]>, string> = {
  green: "text-emerald-400",
  red: "text-red-400",
  yellow: "text-amber-400",
  blue: "text-blue-400",
  cyan: "text-cyan-400",
  magenta: "text-purple-400",
  white: "text-foreground font-semibold",
  muted: "text-soft",
};

const TOOL = "text-[0.9375rem] font-semibold underline decoration-1 underline-offset-4";

/** Where the replay is: how many steps are on screen, and how much of the last one is typed. */
type Place = { shown: number; typed: number; output: boolean };
const NOTHING: Place = { shown: 0, typed: 0, output: false };

/** Plays an exploit back on black, one command after another. */
export function TerminalReplay({
  title = "exploit.sh",
  steps = [],
  rawScript,
  flag,
  flags,
  flagSummary = [],
}: TerminalReplayProps) {
  const [phase, setPhase] = useState<"idle" | "running" | "done">("idle");
  const [place, setPlace] = useState(NOTHING);
  const [showScript, setShowScript] = useState(false);
  const screen = useRef<HTMLDivElement>(null);
  /** Each run has its own number. A run stops when it is no longer the newest one. */
  const run = useRef(0);
  useEffect(() => () => void run.current++, []);

  useEffect(() => {
    if (screen.current && phase !== "idle") screen.current.scrollTop = screen.current.scrollHeight;
  }, [place, phase]);

  const finish = () => {
    run.current++;
    setPlace({ shown: steps.length, typed: Infinity, output: true });
    setPhase("done");
  };

  const play = async () => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return finish();
    const mine = ++run.current;
    /** Waits, then says whether this run may go on. */
    const wait = async (ms: number) => {
      await new Promise((resolve) => setTimeout(resolve, ms));
      return run.current === mine;
    };
    setPhase("running");
    for (const [i, step] of steps.entries()) {
      const length = step.command?.length ?? 0;
      for (let typed = 0; typed <= length; typed++) {
        setPlace({ shown: i + 1, typed, output: false });
        if (!(await wait(18 + Math.random() * 25))) return;
      }
      if (!(await wait(300))) return;
      setPlace({ shown: i + 1, typed: length, output: true });
      if (!(await wait(step.delayAfter ?? 800))) return;
    }
    setPhase("done");
  };

  const found = (flags ?? (flag ? [flag] : [])).map((f) =>
    typeof f === "string" ? { label: "Flag", flag: f } : f,
  );

  return (
    <div className="on-ink my-8">
      <div className="flex flex-wrap items-center justify-between gap-x-6 gap-y-2 border-b border-line px-5 py-3 md:px-6">
        <p className="font-mono text-[0.9375rem] font-semibold [overflow-wrap:anywhere]">{title}</p>
        {phase === "running" ? (
          <button type="button" onClick={finish} className={TOOL}>
            Skip to the end
          </button>
        ) : (
          <button type="button" onClick={play} className={TOOL}>
            {phase === "idle" ? "Play it" : "Play it again"}
          </button>
        )}
      </div>

      <div
        ref={screen}
        tabIndex={0}
        role="group"
        aria-label={`Terminal: ${title}`}
        className="max-h-[500px] overflow-y-auto px-5 py-5 font-mono text-sm leading-relaxed [overflow-wrap:anywhere] md:px-6"
      >
        {phase === "idle" ? (
          <ol className="space-y-1">
            {steps.map((step, i) => (
              <li key={i}>{step.label ?? step.title ?? step.command}</li>
            ))}
          </ol>
        ) : (
          <div className="space-y-5">
            {steps.slice(0, place.shown).map((step, i) => {
              const last = i === place.shown - 1;
              const label = step.label ?? step.title;
              return (
                <div key={i}>
                  {label && <p className="mb-1 font-sans font-semibold text-soft">{label}</p>}
                  {step.command && (
                    <p>
                      <span className="select-none text-red-400">$ </span>
                      {last ? step.command.slice(0, place.typed) : step.command}
                      {last && !place.output && (
                        <span aria-hidden="true" className="bg-foreground">
                          {" "}
                        </span>
                      )}
                    </p>
                  )}
                  {(!last || place.output) &&
                    (step.output ?? step.lines ?? []).map((line, n) => (
                      <p key={n} className={COLORS[line.color ?? "muted"]}>
                        {line.text}
                      </p>
                    ))}
                </div>
              );
            })}
          </div>
        )}
      </div>

      {phase === "done" && (found.length > 0 || flagSummary.length > 0) && (
        <div className="border-t border-line px-5 py-5 md:px-6">
          {found.map((f, i) => (
            <p key={i} className="font-semibold">
              {f.label ?? "Flag"}: <span className="font-mono text-amber-400">{f.flag}</span>
            </p>
          ))}
          <ul className="mt-2 list-disc space-y-1 pl-5 text-[0.9375rem] marker:text-soft">
            {flagSummary.map((line) => (
              <li key={line}>{line}</li>
            ))}
          </ul>
        </div>
      )}

      {rawScript && (
        <div className="border-t border-line">
          <div className="flex flex-wrap items-center justify-between gap-4 px-5 py-3 md:px-6">
            <button
              type="button"
              aria-expanded={showScript}
              onClick={() => setShowScript(!showScript)}
              className={TOOL}
            >
              {showScript ? "Hide the script" : "Show the whole script"}
            </button>
            {showScript && <CopyButton text={rawScript} what="the script" className={TOOL} />}
          </div>
          {showScript && (
            <pre
              tabIndex={0}
              className="max-h-[400px] overflow-auto px-5 pb-5 text-sm leading-relaxed md:px-6"
            >
              <code>{rawScript}</code>
            </pre>
          )}
        </div>
      )}
    </div>
  );
}
