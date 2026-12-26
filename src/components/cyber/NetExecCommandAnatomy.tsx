import { useState } from "react";
import { CopyButton } from "@/components/museum/tools/CopyButton";
import { Choices, Widget } from "./Widget";

interface Token {
  id: string;
  label: string;
  category: "engine" | "protocol" | "target" | "auth" | "action" | "module";
  tag: string;
  description: string;
  details: string;
  examples: string[];
}

interface CommandPreset {
  id: string;
  title: string;
  protocol: string;
  tokens: Token[];
}

const PRESETS: CommandPreset[] = [
  {
    id: "smb-spider",
    title: "SMB Share Spidering & Analysis",
    protocol: "SMB",
    tokens: [
      {
        id: "engine",
        label: "nxc",
        category: "engine",
        tag: "CLI Binary",
        description: "The primary NetExec binary executing the asynchronous task loop.",
        details:
          "Loads local SQLite cache from ~/.nxc, manages socket thread pools, and handles module dispatching.",
        examples: ["nxc --version", "nxc --help", "nxc db"],
      },
      {
        id: "proto",
        label: "smb",
        category: "protocol",
        tag: "Protocol Engine",
        description: "Target network protocol module (TCP 445 / 139).",
        details:
          "Directs communication through Impacket's SMB stack, supporting SMBv1, SMBv2, and SMBv3.",
        examples: ["smb", "ldap", "winrm", "mssql", "rdp", "wmi", "ssh"],
      },
      {
        id: "target",
        label: "10.10.10.0/24",
        category: "target",
        tag: "Scope / Target",
        description: "Target address range, individual host, or target list.",
        details:
          "Supports CIDR blocks (/24), IP ranges (10.10.10.1-50), hostnames, and multi-line targets.txt files.",
        examples: ["10.10.10.100", "dc01.corp.local", "10.10.10.0/24", "targets.txt"],
      },
      {
        id: "auth",
        label: "-u 'Administrator' -H '8846f7eaee...'",
        category: "auth",
        tag: "Identity & Credentials",
        description: "User authentication via NTLM Pass-the-Hash (PtH).",
        details:
          "Accepts 32-character NT hashes, LM:NT pairs, plaintext passwords (-p), or Kerberos ticket caches (-k).",
        examples: [
          "-u 'Admin' -p 'Pass123'",
          "-u 'Admin' -H '8846...'",
          "-u 'jdoe' -k --use-kcache",
        ],
      },
      {
        id: "action",
        label: "--shares",
        category: "action",
        tag: "Assessment Action",
        description: "Enumerates all SMB shares and validates READ/WRITE permissions.",
        details:
          "Checks accessibility of administrative shares (C$, ADMIN$, IPC$) and public file repositories.",
        examples: ["--shares", "--sam", "--lsa", "--ntds", "--pass-pol", "--sessions"],
      },
      {
        id: "module",
        label: "-M spider_plus",
        category: "module",
        tag: "Extended Module",
        description: "Executes the high-speed spider_plus community module.",
        details:
          "Generates a structured JSON file index of all readable files while ignoring designated directory noise.",
        examples: ["-M spider_plus", "-M nanodump", "-M lsassy", "-M slinky", "-M adcs"],
      },
    ],
  },
  {
    id: "ldap-bh",
    title: "LDAP BloodHound CE Ingestion",
    protocol: "LDAP",
    tokens: [
      {
        id: "engine",
        label: "nxc",
        category: "engine",
        tag: "CLI Binary",
        description: "The primary NetExec binary executing the asynchronous task loop.",
        details:
          "Coordinates the LDAP query pipeline without invoking external PowerShell binaries.",
        examples: ["nxc --version", "nxc db"],
      },
      {
        id: "proto",
        label: "ldap",
        category: "protocol",
        tag: "Protocol Engine",
        description: "Active Directory LDAP directory service (TCP 389 / 636).",
        details:
          "Connects to LDAP/LDAPS to inspect Active Directory schemas, objects, ACLs, and trust paths.",
        examples: ["ldap", "smb", "winrm"],
      },
      {
        id: "target",
        label: "dc01.corp.local",
        category: "target",
        tag: "Scope / Target",
        description: "Domain Controller FQDN hostname.",
        details: "FQDNs are required for Kerberos SPN construction and DNS TCP resolution.",
        examples: ["dc01.corp.local", "10.10.10.10"],
      },
      {
        id: "auth",
        label: "-u 'jdoe' -p 'Welcome2026!'",
        category: "auth",
        tag: "Identity & Credentials",
        description: "Standard domain user credentials.",
        details:
          "Any valid domain user account possesses baseline query rights across Active Directory objects.",
        examples: ["-u 'jdoe' -p 'Welcome2026!'", "-u 'jdoe' -k --use-kcache"],
      },
      {
        id: "action",
        label: "--bloodhound",
        category: "action",
        tag: "Assessment Action",
        description: "Triggers native BloodHound CE graph data collection.",
        details:
          "Collects users, groups, sessions, trusts, and ACLs directly into BloodHound-compatible JSON archives.",
        examples: ["--bloodhound", "--kerberoasting", "--asreproast", "--find-delegation"],
      },
      {
        id: "module",
        label: "--collection All --dns-tcp",
        category: "module",
        tag: "Collection Options",
        description: "Configures complete graph scope and forces TCP DNS queries.",
        details: "Ensures large DNS response packets aren't truncated by UDP packet limits.",
        examples: ["--collection All", "--collection DCOnly", "--dns-server 10.10.10.1"],
      },
    ],
  },
  {
    id: "winrm-exec",
    title: "WinRM Remote Execution",
    protocol: "WinRM",
    tokens: [
      {
        id: "engine",
        label: "nxc",
        category: "engine",
        tag: "CLI Binary",
        description: "The primary NetExec binary executing the asynchronous task loop.",
        details: "Invokes the WinRM client layer to connect to the remote WS-Management listener.",
        examples: ["nxc"],
      },
      {
        id: "proto",
        label: "winrm",
        category: "protocol",
        tag: "Protocol Engine",
        description: "Windows Remote Management interface (TCP 5985 / 5986).",
        details:
          "Executes administrative commands without touching SMB port 445 or creating Windows services.",
        examples: ["winrm", "wmi", "smb"],
      },
      {
        id: "target",
        label: "10.10.10.100",
        category: "target",
        tag: "Scope / Target",
        description: "Target Windows workstation or server IP address.",
        details: "Target must have WinRM service enabled and port 5985/5986 open.",
        examples: ["10.10.10.100", "server01.corp.local"],
      },
      {
        id: "auth",
        label: "-u 'Administrator' -p 'P@ssw0rd123'",
        category: "auth",
        tag: "Identity & Credentials",
        description: "Local or Domain administrative credentials.",
        details: "User must be a member of Remote Management Users or local Administrators.",
        examples: ["-u 'Administrator' -p 'P@ssw0rd123'", "-u 'Admin' -H 'hash...'"],
      },
      {
        id: "action",
        label: "-X 'Get-Process'",
        category: "action",
        tag: "Assessment Action",
        description: "Executes a native PowerShell command string remotely.",
        details: "Uses -X for PowerShell syntax or -x for standard cmd.exe execution.",
        examples: ["-X 'Get-Process'", "-x 'whoami /all'", "-X 'Get-Service'"],
      },
      {
        id: "module",
        label: "--no-output",
        category: "module",
        tag: "Execution Flags",
        description: "Optional flag to suppress output or stream logs to file.",
        details: "Ensures stealth when executing persistent scripts or blind triggers.",
        examples: ["--no-output", "--timeout 10"],
      },
    ],
  },
];

const CHOICES = PRESETS.map((p) => [p.id, p.title] as const);

export function NetExecCommandAnatomy() {
  const [presetId, setPresetId] = useState(PRESETS[0].id);
  const [tokenId, setTokenId] = useState("auth");
  const { tokens } = PRESETS.find((p) => p.id === presetId) ?? PRESETS[0];
  const token = tokens.find((t) => t.id === tokenId) ?? tokens[0];

  return (
    <Widget title="A NetExec command, part by part" note="Choose a part to see what it does.">
      <Choices label="Example" options={CHOICES} value={presetId} onChange={setPresetId} />
      <div className="on-ink mt-5 px-5 py-5 md:px-6">
        <div className="flex flex-wrap gap-x-3 gap-y-2 font-mono">
          {tokens.map((t) => (
            <button
              key={t.id}
              type="button"
              aria-pressed={t.id === token.id}
              onClick={() => setTokenId(t.id)}
              className="border-b-2 border-current px-1 py-0.5 text-left text-amber-400 [overflow-wrap:anywhere] hover:bg-chip aria-pressed:border-foreground aria-pressed:bg-foreground aria-pressed:text-background"
            >
              {t.label}
            </button>
          ))}
        </div>
        <CopyButton
          text={tokens.map((t) => t.label).join(" ")}
          what="the command"
          className="mt-4 text-[0.9375rem] font-semibold underline decoration-1 underline-offset-4"
        />
      </div>
      <div className="mt-5">
        <p className="font-display text-xl">{token.tag}</p>
        <p className="mt-2 leading-normal">
          {token.description} {token.details}
        </p>
        <p className="mt-3 leading-normal text-soft">You can also write:</p>
        <ul className="mt-1.5 flex flex-wrap gap-2">
          {token.examples.map((example) => (
            <li key={example}>
              <code className="bg-chip px-1.5 py-0.5 text-[0.875em]">{example}</code>
            </li>
          ))}
        </ul>
      </div>
    </Widget>
  );
}
