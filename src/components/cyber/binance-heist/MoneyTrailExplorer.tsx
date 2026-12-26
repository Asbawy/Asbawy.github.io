import React, { useState } from "react";
import { Filter } from "lucide-react";
import { CHAIN_BREAKDOWN, type ChainBreakdownItem } from "./data";

type FilterMode = "All" | "Mostly Frozen" | "Unfreezable";

export function MoneyTrailExplorer() {
  const [filterMode, setFilterMode] = useState<FilterMode>("All");
  const [selectedChainId, setSelectedChainId] = useState<string>("ethereum");

  const visibleChains = CHAIN_BREAKDOWN.filter((item) => {
    if (filterMode === "All") return true;
    if (filterMode === "Mostly Frozen") return item.frozenEstimateM >= 30;
    return item.freezeCategory === "Unfreezable" || item.atLargeEstimateM >= 200;
  });

  const activeChain: ChainBreakdownItem =
    visibleChains.find((c) => c.id === selectedChainId) || visibleChains[0] || CHAIN_BREAKDOWN[0];

  return (
    <section
      aria-label="Interactive 10-Blockchain Loot Breakdown"
      className="my-10 border-t-[3px] border-foreground pt-5 [&>*:not(:first-child)]:bg-card"
    >
      <div className="mb-5 flex flex-wrap items-end justify-between gap-x-6 gap-y-4">
        <div className="flex items-center gap-2.5">
          <div>
            <div className="font-display text-[1.375rem] leading-snug">
              Where the $6.36B Came From (10-Chain Breakdown)
            </div>
            <div className="mt-2 leading-normal text-soft">
              Click any blockchain bar to see what was drained and whether issuers could freeze it
            </div>
          </div>
        </div>

        <div role="group" aria-label="Filter chains" className="flex flex-wrap gap-2">
          {(["All", "Mostly Frozen", "Unfreezable"] as const).map((mode) => (
            <button
              key={mode}
              type="button"
              aria-pressed={filterMode === mode}
              onClick={() => setFilterMode(mode)}
              className="chip"
            >
              {mode}
            </button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-[1.1fr_1fr] divide-y md:divide-y-0 md:divide-x divide-border">
        <div className="p-4 space-y-1.5">
          {visibleChains.map((chain) => {
            const isSelected = chain.id === activeChain.id;
            const frozenRatio = chain.frozenEstimateM / chain.amountM;
            const barWidth = Math.max(6, Math.min(100, chain.sharePct * 1.6));
            return (
              <button
                key={chain.id}
                type="button"
                aria-pressed={isSelected}
                onClick={() => setSelectedChainId(chain.id)}
                className={`w-full text-left px-3 py-2 border cursor-pointer ${
                  isSelected
                    ? "border-cyan-400/60 bg-cyan-500/10"
                    : "border-border/50 bg-background/30 hover:bg-muted/30"
                }`}
              >
                <div className="flex items-center justify-between text-[0.9375rem] mb-1">
                  <span className="font-bold text-foreground">{chain.name}</span>
                  <span className="text-foreground font-bold">
                    {chain.displayAmount}{" "}
                    <span className="text-[0.9375rem] text-muted-foreground font-normal">
                      ({chain.sharePct}%)
                    </span>
                  </span>
                </div>
                <div className="h-2 w-full rounded-full bg-muted/70 overflow-hidden flex">
                  <div
                    className="h-full bg-cyan-400"
                    style={{ width: `${barWidth * frozenRatio}%` }}
                  />
                  <div
                    className="h-full bg-amber-400"
                    style={{ width: `${barWidth * (1 - frozenRatio)}%` }}
                  />
                </div>
              </button>
            );
          })}
          <div className="pt-1.5 flex items-center gap-4 text-[0.9375rem] text-muted-foreground px-1">
            <span className="flex items-center gap-1.5">
              <span className="h-2 w-2 rounded-full bg-cyan-400" /> Frozen On-Chain
            </span>
            <span className="flex items-center gap-1.5">
              <span className="h-2 w-2 rounded-full bg-amber-400" /> Unfreezable / Escaped
            </span>
          </div>
        </div>

        <div
          key={activeChain.id}
          aria-live="polite"
          className="p-5 flex flex-col justify-between gap-3.5 bg-background/20"
        >
          <div className="space-y-3">
            <div className="flex items-center justify-between gap-2">
              <h4 className="text-base font-bold text-foreground m-0">{activeChain.name}</h4>
              <span className="border border-border bg-muted px-2 py-0.5 text-[0.9375rem] text-cyan-700 font-bold">
                {activeChain.vectorType}
              </span>
            </div>

            <div className="grid grid-cols-2 gap-2 text-[0.9375rem]">
              <div className="border border-cyan-500/25 bg-cyan-500/[0.06] p-2.5">
                <div className="text-[0.9375rem] text-muted-foreground">Frozen</div>
                <div className="mt-0.5 font-bold text-cyan-700">
                  ~${activeChain.frozenEstimateM.toLocaleString()}M
                </div>
              </div>
              <div className="border border-amber-500/25 bg-amber-500/[0.06] p-2.5">
                <div className="text-[0.9375rem] text-muted-foreground">Unfreezable</div>
                <div className="mt-0.5 font-bold text-amber-700">
                  ~${activeChain.atLargeEstimateM.toLocaleString()}M
                </div>
              </div>
            </div>

            <div className="text-[0.9375rem] space-y-0.5">
              <div className="text-[0.9375rem] text-muted-foreground">Assets Taken</div>
              <div className="text-foreground/90">{activeChain.primaryAssets}</div>
            </div>
          </div>

          <div className="border border-border bg-muted/30 p-3.5 text-[0.9375rem] font-sans text-foreground/90 leading-relaxed">
            {activeChain.simpleTakeaway}
          </div>
        </div>
      </div>
    </section>
  );
}
