import { useState } from "react";
import { Results } from "./Results";
import { ToolSplit } from "./ToolSplit";

function parseIp(text: string): number | null {
  const parts = text.trim().split(".");
  if (parts.length !== 4 || !parts.every((p) => /^\d{1,3}$/.test(p) && Number(p) < 256))
    return null;
  return parts.reduce((sum, p) => sum * 256 + Number(p), 0);
}

const formatIp = (n: number) => [24, 16, 8, 0].map((shift) => (n >>> shift) & 255).join(".");
const bits = (n: number) => n.toString(2).padStart(32, "0");

/** Address ranges with a meaning of their own: first address, prefix, name. */
const RANGES: [string, number, string][] = [
  ["10.0.0.0", 8, "Private"],
  ["172.16.0.0", 12, "Private"],
  ["192.168.0.0", 16, "Private"],
  ["127.0.0.0", 8, "Loopback, this machine"],
  ["169.254.0.0", 16, "Link-local, no DHCP answer"],
  ["100.64.0.0", 10, "Shared by a provider (CGNAT)"],
  ["224.0.0.0", 4, "Multicast"],
];

const maskOf = (prefix: number) => (prefix === 0 ? 0 : (0xffffffff << (32 - prefix)) >>> 0);

const kindOf = (ip: number) =>
  RANGES.find(([start, prefix]) => (ip & maskOf(prefix)) >>> 0 === parseIp(start))?.[2] ??
  "Public internet";

function describe(ip: number, prefix: number) {
  const mask = maskOf(prefix);
  const first = (ip & mask) >>> 0;
  const last = (ip | ~mask) >>> 0;
  // A /31 is a link between two machines, and a /32 is one machine: no address is lost there.
  const small = prefix > 30;
  const hosts = small ? 2 ** (32 - prefix) : 2 ** (32 - prefix) - 2;
  const from = small ? first : first + 1;
  const to = small ? last : last - 1;
  return [
    { name: "Network", value: `${formatIp(first)}/${prefix}` },
    { name: "Hosts", value: from === to ? formatIp(from) : `${formatIp(from)} - ${formatIp(to)}` },
    { name: "Number of hosts", value: hosts.toLocaleString("en-US") },
    { name: "Broadcast", value: formatIp(last) },
    { name: "Mask", value: formatIp(mask) },
    { name: "Wildcard mask", value: formatIp(~mask >>> 0) },
    { name: "Mask in hex", value: `0x${mask.toString(16).toUpperCase().padStart(8, "0")}` },
    { name: "Kind of address", value: kindOf(ip) },
  ];
}

const COMMON = [8, 16, 24, 27, 28, 29, 30, 32];

export function Subnets() {
  const [address, setAddress] = useState("10.10.10.150");
  const [prefix, setPrefix] = useState(24);
  const ip = parseIp(address);

  /** An address pasted with its prefix, such as 10.0.0.5/16, fills in both. */
  const change = (text: string) => {
    const [, host, size] = text.trim().match(/^([\d.]+)\/(\d{1,2})$/) ?? [];
    if (host && Number(size) <= 32) {
      setAddress(host);
      setPrefix(Number(size));
    } else {
      setAddress(text);
    }
  };

  return (
    <ToolSplit
      title="Subnets"
      input={
        <>
          <label className="grid gap-2 font-semibold">
            IP address
            <input
              className="field"
              value={address}
              onChange={(e) => change(e.target.value)}
              autoComplete="off"
              spellCheck={false}
            />
          </label>
          <label className="mt-6 grid gap-2 font-semibold">
            <span className="flex justify-between">
              Prefix <span className="font-mono">/{prefix}</span>
            </span>
            <input
              type="range"
              min={0}
              max={32}
              value={prefix}
              onChange={(e) => setPrefix(Number(e.target.value))}
              className="w-full accent-link"
            />
          </label>
          <div role="group" aria-label="Common prefixes" className="mt-4 flex flex-wrap gap-2">
            {COMMON.map((size) => (
              <button
                key={size}
                type="button"
                className="chip font-mono"
                aria-pressed={size === prefix}
                onClick={() => setPrefix(size)}
              >
                /{size}
              </button>
            ))}
          </div>
        </>
      }
    >
      {ip === null ? (
        <>
          <h3 className="title-section">That is not an IPv4 address</h3>
          <p className="mt-4 text-soft">Type four numbers from 0 to 255, such as 192.168.1.1.</p>
        </>
      ) : (
        <>
          <Results rows={describe(ip, prefix)} />
          <h3 className="title-section mt-14">In bits</h3>
          <p className="mt-3 text-soft">
            The first {prefix} bits, in gold, are the network. The other {32 - prefix} are the host.
          </p>
          <div className="on-ink mt-5 overflow-x-auto p-5 font-mono text-[0.9375rem] leading-loose md:p-6">
            <Bits name="IP" value={ip} prefix={prefix} />
            <Bits name="Mask" value={maskOf(prefix)} prefix={prefix} />
          </div>
        </>
      )}
    </ToolSplit>
  );
}

function Bits({ name, value, prefix }: { name: string; value: number; prefix: number }) {
  const all = bits(value);
  return (
    <p className="flex w-max whitespace-pre">
      <span className="w-16 text-soft">{name}</span>
      {[0, 8, 16, 24].map((start) => {
        const cut = Math.min(Math.max(prefix - start, 0), 8);
        const part = all.slice(start, start + 8);
        return (
          <span key={start}>
            <span className="text-amber-400">{part.slice(0, cut)}</span>
            {part.slice(cut)}
            {start < 24 && <span className="text-soft">.</span>}
          </span>
        );
      })}
    </p>
  );
}
