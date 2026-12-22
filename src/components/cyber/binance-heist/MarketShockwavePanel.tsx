import React, { useState } from "react";
import { TrendingDown, ShieldCheck } from "lucide-react";

const MARKET_CARDS = [
  {
    asset: "Bitcoin (BTC)",
    drop: "About -4.5% Under $77,000",
    detail:
      "Fell on Thursday evening while about $1.55B in leveraged bets, mostly long, were liquidated in 24 hours.",
  },
  {
    asset: "Coinbase (COIN)",
    drop: "-10.6% at Friday's Close",
    detail: "The hack came on top of a weak quarter: net revenue was down 34% to $1.16B.",
  },
  {
    asset: "Robinhood (HOOD)",
    drop: "-7.2% at Friday's Close",
    detail: "Fell with the sector. Its crypto revenue was also 55% lower than a year earlier.",
  },
  {
    asset: "Strategy (MSTR)",
    drop: "-7.8% at Friday's Close",
    detail: "Strategy holds a large amount of Bitcoin, so its share price moves with the coin.",
  },
];

const SOLVENCY_STEPS = [
  {
    day: "Oct 31, 2026",
    headline: "About 90% Replenished",
    detail:
      "Binance covered the loss from its own funds instead of waiting for frozen coins to come back. The same update shared a proof-of-reserves snapshot.",
  },
  {
    day: "Nov 1, 2026",
    headline: "Phased Withdrawals Reopen Token by Token",
    detail:
      "Unlike FTX's 2022 collapse over an $8B hole, customer payouts started to return on Sunday, one token at a time.",
  },
  {
    day: "Nov 26, 2026",
    headline: "Last Withdrawal Suspension Lifted",
    detail:
      "Binance reported full coverage of the affected assets on November 12 and reopened the last withdrawals two weeks later.",
  },
];

export function MarketShockwavePanel() {
  const [view, setView] = useState<"market" | "solvency">("market");

  return (
    <section
      aria-label="Interactive Market Contagion and Solvency Panel"
      className="my-8 max-w-[82ch] rounded-xl border border-border bg-card overflow-hidden shadow-lg"
    >
      <div className="flex flex-wrap items-center justify-between gap-3 px-5 py-3.5 border-b border-border bg-muted/30">
        <div className="font-mono">
          <div className="text-xs font-bold uppercase tracking-widest text-foreground">
            Fallout Explorer: Market Contagion vs. Solvency Backstop
          </div>
          <div className="text-[12px] text-muted-foreground font-sans">
            Compare the immediate Wall Street / crypto sell-off against Binance's recovery
          </div>
        </div>

        <div
          role="group"
          aria-label="Impact view toggle"
          className="inline-flex rounded-lg border border-border bg-background/70 p-0.5 font-mono text-[12px]"
        >
          <button
            type="button"
            aria-pressed={view === "market"}
            onClick={() => setView("market")}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-md font-bold transition-all cursor-pointer ${
              view === "market"
                ? "bg-red-500/15 text-red-700 dark:text-red-300 border border-red-500/35"
                : "text-muted-foreground hover:text-foreground border border-transparent"
            }`}
          >
            <TrendingDown className="h-3.5 w-3.5" />
            <span>Market Drop (Oct 30)</span>
          </button>
          <button
            type="button"
            aria-pressed={view === "solvency"}
            onClick={() => setView("solvency")}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-md font-bold transition-all cursor-pointer ${
              view === "solvency"
                ? "bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 border border-emerald-500/35"
                : "text-muted-foreground hover:text-foreground border border-transparent"
            }`}
          >
            <ShieldCheck className="h-3.5 w-3.5" />
            <span>Binance Rescue (Oct 31-Nov 2)</span>
          </button>
        </div>
      </div>

      {view === "market" ? (
        <div
          aria-live="polite"
          className="p-5 grid grid-cols-1 sm:grid-cols-2 gap-3 animate-in fade-in duration-200"
        >
          {MARKET_CARDS.map((c) => (
            <div
              key={c.asset}
              className="rounded-lg border border-red-500/25 bg-red-500/[0.04] p-3.5 space-y-1"
            >
              <div className="flex items-center justify-between font-mono text-xs">
                <span className="font-bold text-foreground">{c.asset}</span>
                <span className="font-bold text-red-700 dark:text-red-400">{c.drop}</span>
              </div>
              <p className="text-xs font-sans text-foreground/80 leading-relaxed m-0">{c.detail}</p>
            </div>
          ))}
        </div>
      ) : (
        <div aria-live="polite" className="p-5 space-y-3 animate-in fade-in duration-200">
          {SOLVENCY_STEPS.map((s) => (
            <div
              key={s.day}
              className="rounded-lg border border-emerald-500/25 bg-emerald-500/[0.04] p-3.5 space-y-1"
            >
              <div className="flex flex-wrap items-center justify-between gap-2 font-mono text-xs">
                <span className="font-bold text-emerald-700 dark:text-emerald-300">
                  {s.headline}
                </span>
                <span className="text-muted-foreground">{s.day}</span>
              </div>
              <p className="text-xs sm:text-[13px] font-sans text-foreground/85 leading-relaxed m-0">
                {s.detail}
              </p>
            </div>
          ))}
        </div>
      )}
    </section>
  );
}
