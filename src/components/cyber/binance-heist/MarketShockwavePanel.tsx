import React, { useState } from "react";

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
      className="my-10 border-t-[3px] border-foreground pt-5 [&>*:not(:first-child)]:bg-card"
    >
      <div className="mb-5 flex flex-wrap items-end justify-between gap-x-6 gap-y-4">
        <div className="">
          <div className="font-display text-[1.375rem] leading-snug">
            Fallout Explorer: Market Contagion vs. Solvency Backstop
          </div>
          <div className="mt-2 leading-normal text-soft">
            Compare the immediate Wall Street / crypto sell-off against Binance's recovery
          </div>
        </div>

        <div role="group" aria-label="Impact view toggle" className="flex flex-wrap gap-2">
          <button
            type="button"
            aria-pressed={view === "market"}
            onClick={() => setView("market")}
            className="chip"
          >
            <span>Market Drop (Oct 30)</span>
          </button>
          <button
            type="button"
            aria-pressed={view === "solvency"}
            onClick={() => setView("solvency")}
            className="chip"
          >
            <span>Binance Rescue (Oct 31-Nov 2)</span>
          </button>
        </div>
      </div>

      {view === "market" ? (
        <div aria-live="polite" className="p-5 grid grid-cols-1 sm:grid-cols-2 gap-3">
          {MARKET_CARDS.map((c) => (
            <div
              key={c.asset}
              className="border border-red-500/25 bg-red-500/[0.04] p-3.5 space-y-1"
            >
              <div className="flex items-center justify-between text-[0.9375rem]">
                <span className="font-bold text-foreground">{c.asset}</span>
                <span className="font-bold text-red-700">{c.drop}</span>
              </div>
              <p className="text-[0.9375rem] font-sans text-foreground/80 leading-relaxed m-0">
                {c.detail}
              </p>
            </div>
          ))}
        </div>
      ) : (
        <div aria-live="polite" className="p-5 space-y-3">
          {SOLVENCY_STEPS.map((s) => (
            <div
              key={s.day}
              className="border border-emerald-500/25 bg-emerald-500/[0.04] p-3.5 space-y-1"
            >
              <div className="flex flex-wrap items-center justify-between gap-2 text-[0.9375rem]">
                <span className="font-bold text-emerald-700">{s.headline}</span>
                <span className="text-muted-foreground">{s.day}</span>
              </div>
              <p className="text-[0.9375rem] sm:text-[13px] font-sans text-foreground/85 leading-relaxed m-0">
                {s.detail}
              </p>
            </div>
          ))}
        </div>
      )}
    </section>
  );
}
