import React, { useState } from "react";
import { Check, Copy } from "lucide-react";
import { IOC_LIST } from "./data";

export function IocCopyVault() {
  const [copiedValue, setCopiedValue] = useState<string | null>(null);

  const handleCopy = (val: string) => {
    navigator.clipboard.writeText(val);
    setCopiedValue(val);
    window.setTimeout(() => setCopiedValue(null), 1800);
  };

  return (
    <section
      aria-label="Interactive One-Click IOC Copy Vault"
      className="my-10 border-t-[3px] border-foreground pt-5 [&>*:not(:first-child)]:bg-card"
    >
      <div className="mb-5 flex flex-wrap items-end justify-between gap-x-6 gap-y-4">
        <div>
          <div className="font-display text-[1.375rem] leading-snug">
            Verified On-Chain IOC Vault (One-Click Copy)
          </div>
          <div className="mt-2 leading-normal text-soft">
            Primary Ethereum mainnet wallets, transaction hashes, and EIP-7702 bytecode markers
          </div>
        </div>
      </div>

      <div className="p-4 space-y-2">
        {IOC_LIST.map((ioc) => {
          const isCopied = copiedValue === ioc.value;
          return (
            <div
              key={ioc.value}
              className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border border-border/60 bg-background/50 px-3.5 py-2.5 text-[0.9375rem]"
            >
              <div className="min-w-0 space-y-0.5">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="bg-cyan-500/15 border border-cyan-500/30 px-1.5 py-0.5 text-[0.9375rem] font-bold text-cyan-700">
                    {ioc.tag}
                  </span>
                  <span className="text-[0.9375rem] font-semibold text-foreground font-sans">
                    {ioc.label}
                  </span>
                  <span className="text-[0.9375rem] text-muted-foreground font-sans">
                    ({ioc.note})
                  </span>
                </div>
                <div className="text-[0.9375rem] text-cyan-700 break-all">{ioc.value}</div>
              </div>

              <button
                type="button"
                onClick={() => handleCopy(ioc.value)}
                aria-label={`Copy ${ioc.label}`}
                className="self-start sm:self-center shrink-0 inline-flex items-center gap-1 px-2.5 py-1 border border-border bg-card text-[0.9375rem] text-muted-foreground hover:text-foreground cursor-pointer"
              >
                {isCopied ? (
                  <>
                    <Check className="h-3 w-3 text-emerald-700" />
                    <span className="text-emerald-700 font-bold">Copied</span>
                  </>
                ) : (
                  <>
                    <Copy className="h-3 w-3" />
                    <span>Copy</span>
                  </>
                )}
              </button>
            </div>
          );
        })}
      </div>
    </section>
  );
}
