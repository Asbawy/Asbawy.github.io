import React, { memo, startTransition, useState } from "react";
import { ArrowRight } from "lucide-react";
import { LAUNDERING_STAGES } from "./data";

const FREEZE_BUCKETS = [
  {
    label: "Tether (5:01 PM ET)",
    amount: ">$1.56B USDT",
    tone: "text-cyan-700",
  },
  { label: "Circle (5:04 PM ET)", amount: ">$800M USDC", tone: "text-cyan-700" },
  {
    label: "Arbitrum, USD1, RLUSD & others",
    amount: "Most of the last ~$450M",
    tone: "text-cyan-700",
  },
  {
    label: "Escaped War Chest",
    amount: ">420K ETH + 18,270 BTC",
    tone: "text-amber-700",
  },
];

export const FreezeAndLaunderingFlow = memo(function FreezeAndLaunderingFlow() {
  const [activeStage, setActiveStage] = useState<number>(0);
  const stage = LAUNDERING_STAGES[activeStage];

  return (
    <section
      aria-label="Interactive Freeze Tug-of-War and 4-Stage Laundering Stepper"
      className="my-10 border-t-[3px] border-foreground pt-5 [&>*:not(:first-child)]:bg-card"
    >
      {/* Part 1: Clean Visual Freeze Tug-of-War */}
      <div className="p-5 border-b border-border bg-muted/20 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2 text-[0.9375rem]">
          <span className="text-cyan-700 font-bold flex items-center gap-1.5">
            Frozen On-Chain: ~$2.85B (~45%)
          </span>
          <span className="text-amber-700 font-bold flex items-center gap-1.5">
            Not Frozen: ~$3.5B (~55%)
          </span>
        </div>

        <div className="h-3.5 w-full rounded-full bg-muted overflow-hidden flex border border-border/60">
          <div className="h-full bg-cyan-500/85" style={{ width: "45%" }} />
          <div className="h-full bg-amber-500/85" style={{ width: "55%" }} />
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 pt-1">
          {FREEZE_BUCKETS.map((b) => (
            <div key={b.label} className="border border-border/60 bg-background/60 px-3 py-2">
              <div className="text-[0.9375rem] text-muted-foreground">{b.label}</div>
              <div className={`mt-0.5 text-[0.9375rem] font-bold ${b.tone}`}>{b.amount}</div>
            </div>
          ))}
        </div>
      </div>

      {/* Part 2: Simple 4-Step Laundering Stepper */}
      <div className="p-5 space-y-4">
        <div className="">
          <div className="text-[0.9375rem] font-bold text-foreground">
            How North Korea Washes the Remaining ~$3.5B (Click Each Step)
          </div>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
          {LAUNDERING_STAGES.map((s, idx) => {
            const isCurrent = idx === activeStage;
            return (
              <button
                key={s.step}
                type="button"
                aria-pressed={isCurrent}
                onClick={() => {
                  startTransition(() => {
                    setActiveStage(idx);
                  });
                }}
                className={`text-left p-2.5 border cursor-pointer ${
                  isCurrent
                    ? "border-amber-400/60 bg-amber-500/12 text-amber-700"
                    : "border-border/60 bg-background/40 text-muted-foreground hover:text-foreground"
                }`}
              >
                <div className="text-[0.9375rem] font-bold">STEP 0{s.step}</div>
                <div className="mt-0.5 text-[0.9375rem] font-semibold text-foreground">
                  {s.title}
                </div>
              </button>
            );
          })}
        </div>

        <div aria-live="polite" className="border border-border bg-background/50 p-4 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2 text-[0.9375rem]">
            <span className="font-bold text-amber-700">
              Step 0{stage.step}: {stage.title}
            </span>
            <span className="text-muted-foreground">{stage.window}</span>
          </div>

          <div className="flex flex-wrap items-center gap-2 text-[0.9375rem] bg-muted/30 px-3 py-2 border border-border/50">
            <span className="text-foreground/85">{stage.fromAsset}</span>
            <ArrowRight className="h-3.5 w-3.5 text-amber-700 shrink-0" />
            <span className="text-amber-700 font-bold">{stage.toAsset}</span>
          </div>

          <p className="text-[0.9375rem] font-sans text-foreground/90 leading-relaxed m-0">
            {stage.simpleExplanation}
          </p>

          <div className="flex items-start gap-2 text-[0.9375rem] font-sans text-cyan-700 pt-0.5">
            <span>
              <strong className="text-cyan-700">How Defenders Fight Back:</strong>{" "}
              {stage.defenderAction}
            </span>
          </div>
        </div>
      </div>
    </section>
  );
});
