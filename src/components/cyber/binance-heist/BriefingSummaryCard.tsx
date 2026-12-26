import React from "react";

const TOP_FACTS = [
  { label: "Attack Window", value: "Oct 29, 4:05 PM - 7:56 PM ET", sub: "20-min primary blitz" },
  { label: "Gross Stolen", value: "$6.36 Billion", sub: "Across 10 blockchains (>4x Bybit)" },
  {
    label: "Suspected Actor",
    value: "TraderTraitor (DPRK)",
    sub: "FBI / USSS / TRM / Chainalysis",
  },
  {
    label: "Root Vector",
    value: "Engineers' computers -> own container -> signing service",
    sub: "No evidence of leaked keys",
  },
];

const MINI_BARS = [
  { name: "Ethereum", amount: "~$3.80B", pct: 59.6 },
  { name: "Bitcoin", amount: "~$1.47B-$1.50B", pct: 23.1 },
  { name: "Tron", amount: "$628M", pct: 9.9 },
  { name: "XRP Ledger", amount: "$296M", pct: 4.7 },
  { name: "Solana + 5 Chains", amount: "$173M", pct: 2.7 },
];

export function BriefingSummaryCard() {
  return (
    <section
      aria-label="One-Page Incident Briefing Summary"
      className="my-10 border-t-[3px] border-foreground pt-5 [&>*:not(:first-child)]:bg-card"
    >
      <div className="mb-5 flex flex-wrap items-end justify-between gap-x-6 gap-y-4">
        <div className="flex items-center gap-2">
          <span className="font-display text-[1.375rem] leading-snug">
            One-Page Executive Briefing: October 2026 Binance Heist
          </span>
        </div>
        <span className="border border-red-500/40 bg-red-500/15 px-2 py-0.5 text-[0.9375rem] font-bold text-red-700">
          Severity: Critical
        </span>
      </div>

      <div className="p-5 space-y-5">
        {/* 4 Key Headline Tiles */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5">
          {TOP_FACTS.map((f) => (
            <div key={f.label} className="border border-border/70 bg-background/60 p-3">
              <div className="text-[0.9375rem] text-muted-foreground">{f.label}</div>
              <div className="mt-1 text-[0.9375rem] font-bold text-foreground">{f.value}</div>
              <div className="mt-0.5 text-[0.9375rem] font-sans text-muted-foreground">{f.sub}</div>
            </div>
          ))}
        </div>

        {/* Visual Split: Chain Share + Final Ledger Status */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="border border-border/70 bg-background/40 p-4 space-y-2.5">
            <div className="text-[0.9375rem] font-bold text-muted-foreground">
              Haul by Network ($6.36B Gross)
            </div>
            {MINI_BARS.map((b) => (
              <div key={b.name} className="space-y-1 text-[0.9375rem]">
                <div className="flex justify-between">
                  <span className="text-foreground/90">{b.name}</span>
                  <span className="font-bold text-foreground">
                    {b.amount} <span className="text-muted-foreground">({b.pct}%)</span>
                  </span>
                </div>
                <div className="h-1.5 w-full rounded-full bg-muted overflow-hidden">
                  <div
                    className="h-full bg-cyan-400"
                    style={{ width: `${Math.max(4, b.pct * 1.5)}%` }}
                  />
                </div>
              </div>
            ))}
          </div>

          <div className="border border-border/70 bg-background/40 p-4 flex flex-col justify-between gap-2.5 text-[0.9375rem]">
            <div className="text-[0.9375rem] font-bold text-muted-foreground">
              Where the Money Stands (December 2026)
            </div>

            <div className="border border-cyan-500/30 bg-cyan-500/[0.07] p-2.5 flex items-center justify-between">
              <span className="flex items-center gap-1.5 text-cyan-700">Frozen On-Chain</span>
              <span className="font-bold text-cyan-700">~$2.85B</span>
            </div>

            <div className="border border-amber-500/30 bg-amber-500/[0.07] p-2.5 flex items-center justify-between">
              <span className="flex items-center gap-1.5 text-amber-700">Not Frozen</span>
              <span className="font-bold text-amber-700">~$3.5B</span>
            </div>

            <div className="border border-emerald-500/30 bg-emerald-500/[0.07] p-2.5 flex items-center justify-between">
              <span className="flex items-center gap-1.5 text-emerald-700">Binance Users</span>
              <span className="font-bold text-emerald-700">Withdrawals fully open (Nov 26)</span>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
