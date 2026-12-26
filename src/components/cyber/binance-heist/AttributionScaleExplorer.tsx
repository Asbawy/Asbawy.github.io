import React, { useState } from "react";
import { HISTORICAL_HEISTS } from "./data";

const CLUES = [
  {
    id: "staging",
    title: "1. Tornado Cash & Same-Day Test",
    badge: "Pre-Attack Hygiene",
    detail:
      "Funding caller 0x7C86...5CA0 through Tornado Cash about 36 hours ahead, then deploying the sweeper contract on the day of the attack, matched prior 2025-2026 North Korean contract deployments tracked by TRM Labs.",
  },
  {
    id: "automation",
    title: "2. Multi-Chain Speed & DeFi Evasion",
    badge: "Post-Bybit Evolution",
    detail:
      "Draining eight blockchains in 20 minutes (and ten within four hours) while routing stolen USDT through UniswapX, 1inch, and a $60M Aave V3 borrow trick showed pre-built state automation.",
  },
  {
    id: "laundering",
    title: "3. Lazarus Laundering Corridors",
    badge: "On-Chain Graph Match",
    detail:
      "Downstream peel-chain dispersion and bridge routing overlapped wallet clusters previously tied by Chainalysis, the FBI, and the U.S. Secret Service to DPRK's Reconnaissance General Bureau.",
  },
];

export function AttributionScaleExplorer() {
  const [tab, setTab] = useState<"clues" | "scale">("clues");
  const [activeClue, setActiveClue] = useState(0);

  return (
    <section
      aria-label="Interactive Attribution Evidence and Historical Scale Comparison"
      className="my-10 border-t-[3px] border-foreground pt-5 [&>*:not(:first-child)]:bg-card"
    >
      <div className="mb-5 flex flex-wrap items-end justify-between gap-x-6 gap-y-4">
        <div className="">
          <div className="font-display text-[1.375rem] leading-snug">
            TraderTraitor Attribution & Historical Scale
          </div>
          <div className="mt-2 leading-normal text-soft">
            Inspect the forensic clues or compare October 2026 against history's biggest crypto
            thefts
          </div>
        </div>

        <div role="group" aria-label="Attribution view selector" className="flex flex-wrap gap-2">
          <button
            type="button"
            aria-pressed={tab === "clues"}
            onClick={() => setTab("clues")}
            className="chip"
          >
            <span>3 Forensic Clues</span>
          </button>
          <button
            type="button"
            aria-pressed={tab === "scale"}
            onClick={() => setTab("scale")}
            className="chip"
          >
            <span>Record Scale (4.2x Bybit)</span>
          </button>
        </div>
      </div>

      {tab === "clues" ? (
        <div className="p-5 space-y-4" aria-live="polite">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
            {CLUES.map((c, idx) => {
              const selected = idx === activeClue;
              return (
                <button
                  key={c.id}
                  type="button"
                  aria-pressed={selected}
                  onClick={() => setActiveClue(idx)}
                  className={`text-left p-3 border cursor-pointer ${
                    selected
                      ? "border-cyan-400/60 bg-cyan-500/10 text-cyan-700"
                      : "border-border/60 bg-background/40 text-foreground/80 hover:bg-muted/40"
                  }`}
                >
                  <div className="text-[0.9375rem] text-muted-foreground">{c.badge}</div>
                  <div className="mt-1 text-[0.9375rem] font-bold">{c.title}</div>
                </button>
              );
            })}
          </div>

          <div className="border border-cyan-500/25 bg-cyan-500/[0.05] p-4 flex items-start gap-2.5">
            <p className="text-[0.9375rem] font-sans text-foreground/90 leading-relaxed m-0">
              {CLUES[activeClue].detail}
            </p>
          </div>
        </div>
      ) : (
        <div className="p-5 space-y-3.5" aria-live="polite">
          {HISTORICAL_HEISTS.map((item) => {
            const widthPct = Math.max(8, Math.round((item.amountB / 6.36) * 100));
            const isTop = item.rank === 1;
            return (
              <div
                key={item.victim}
                className={`border p-3 ${
                  isTop
                    ? "border-red-500/40 bg-red-500/[0.06]"
                    : "border-border/60 bg-background/40"
                }`}
              >
                <div className="flex flex-wrap items-center justify-between gap-2 text-[0.9375rem] mb-1.5">
                  <div>
                    <span className="font-bold text-foreground">
                      #{item.rank} {item.victim}
                    </span>{" "}
                    <span className="text-muted-foreground">({item.date})</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="text-[0.9375rem] text-muted-foreground">{item.actor}</span>
                    <span className={isTop ? "text-red-700 font-bold" : "text-amber-700 font-bold"}>
                      {item.displayAmount}
                    </span>
                  </div>
                </div>
                <div className="h-2 w-full rounded-full bg-muted overflow-hidden mb-1.5">
                  <div
                    className={`h-full ${isTop ? "bg-red-500" : "bg-amber-400/80"}`}
                    style={{ width: `${widthPct}%` }}
                  />
                </div>
                <div className="text-[0.9375rem] font-sans text-foreground/75">
                  {item.howItHappened}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </section>
  );
}
