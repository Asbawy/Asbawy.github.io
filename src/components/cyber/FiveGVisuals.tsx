import { type ReactNode, useId, useState } from "react";
import { Choices, type Message, MessageFlow, Widget } from "./Widget";

const LAYERS: { label: string; attacks: string[]; interfaces: string[] }[] = [
  {
    label: "UE / SIM",
    attacks: ["SIM Clone", "SUCI De-anonymization", "Baseband Exploit", "Downgrade Attack"],
    interfaces: ["NR Uu"],
  },
  {
    label: "RAN (gNodeB / DU / CU)",
    attacks: ["Rogue gNodeB", "IMSI Capture", "BBU Firmware Extraction", "MML Injection"],
    interfaces: ["F1-C/F1-U", "eCPRI", "N2/N3"],
  },
  {
    label: "Transport",
    attacks: ["IPsec PSK Extraction", "GTP-U Probe", "SCTP INIT Flood", "eCPRI Replay"],
    interfaces: ["IPsec", "SCTP", "GTP-U"],
  },
  {
    label: "5G Core (SBA)",
    attacks: [
      "SSRF via SBI Headers",
      "NRF Poisoning",
      "Ghost SMF",
      "OAuth2 Bypass",
      "JWT alg=none",
    ],
    interfaces: ["HTTP/2 REST", "N32/SEPP"],
  },
  {
    label: "Crypto / HSM",
    attacks: ["5G-AKA RAND Bias", "SUCI NULL Scheme", "HSM Session Exhaustion", "PKCS#11 Timing"],
    interfaces: ["PKCS#11", "ECIES"],
  },
  {
    label: "Kubernetes / CNF",
    attacks: [
      "LFI → SA Token",
      "Cluster-admin Escalation",
      "DaemonSet Escape",
      "Istio mTLS Downgrade",
    ],
    interfaces: ["CNI", "Helm", "etcd"],
  },
  {
    label: "IaaS / Cloud",
    attacks: ["Keystone Token Forgery", "Glance Image Poisoning", "QEMU Escape", "Supply Chain"],
    interfaces: ["OpenStack API", "Nova", "Neutron"],
  },
];

export function AttackSurfaceMap() {
  return (
    <Widget
      title="Where 5G can be attacked"
      note="From the phone down to the cloud. Open a layer to see the attacks."
    >
      <div className="border-t border-line">
        {LAYERS.map(({ label, attacks, interfaces }, i) => (
          <details key={label} className="group border-b border-line">
            <summary className="grid cursor-pointer list-none grid-cols-[2.25rem_minmax(0,1fr)_auto] items-baseline py-3 [&::-webkit-details-marker]:hidden">
              <span className="font-display text-xl leading-snug">{i + 1}</span>
              <span className="leading-normal">
                <span className="font-semibold">{label}</span>
                <span className="block text-[0.9375rem] text-soft">{interfaces.join(", ")}</span>
              </span>
              <span className="link">
                <span className="group-open:hidden">{attacks.length} attacks</span>
                <span className="hidden group-open:inline">Close</span>
              </span>
            </summary>
            <ul className="list-disc space-y-1 pb-4 pl-14 marker:text-soft">
              {attacks.map((attack) => (
                <li key={attack}>{attack}</li>
              ))}
            </ul>
          </details>
        ))}
      </div>
    </Widget>
  );
}

const THREAT_ACTORS = [
  {
    name: "Salt Typhoon",
    origin: "PRC-linked APT",
    targets: "U.S. broadband providers, lawful intercept infrastructure",
    ttps: "SBI exploitation, LI system compromise, credential theft from CNF service accounts",
  },
  {
    name: "APT41",
    origin: "China (dual espionage/financial)",
    targets: "Global telecoms, SMS interception for dissident tracking",
    ttps: "SS7/Diameter interworking abuse, SMS lure delivery, supply chain compromise",
  },
  {
    name: "APT43",
    origin: "DPRK-linked",
    targets: "Korean & Southeast Asian carriers",
    ttps: "N32/SEPP roaming exploitation, subscriber metadata harvesting, SMS interception",
  },
];

export function ThreatActorCards() {
  return (
    <Widget title="Groups that attack telecoms">
      <div className="grid gap-x-8 gap-y-6 border-t border-line pt-5 sm:grid-cols-3">
        {THREAT_ACTORS.map(({ name, origin, targets, ttps }) => (
          <div key={name}>
            <p className="font-display text-xl">{name}</p>
            <dl className="mt-2 space-y-2 text-[0.9375rem] leading-normal">
              {[
                ["From", origin],
                ["Targets", targets],
                ["Methods", ttps],
              ].map(([label, value]) => (
                <div key={label}>
                  <dt className="font-semibold text-soft">{label}</dt>
                  <dd>{value}</dd>
                </div>
              ))}
            </dl>
          </div>
        ))}
      </div>
    </Widget>
  );
}

const ROGUE_GNB_STEPS: Message[] = [
  {
    from: "Attacker SDR",
    to: "Target UE",
    text: "Broadcast rogue SSB (stronger RSRP)",
  },
  {
    from: "Target UE",
    to: "Rogue gNodeB",
    text: "Attach with SUCI (NULL scheme → plaintext SUPI)",
  },
  {
    from: "Rogue gNodeB",
    to: "Target UE",
    text: "Force NEA0 (null cipher) in Security Mode Command",
    critical: true,
  },
  {
    from: "Target UE",
    to: "Rogue Core",
    text: "Complete 5G-AKA - all NAS in cleartext",
  },
  {
    from: "Rogue Core",
    to: "Attacker",
    text: "Log RAND/AUTN/XRES*/K_SEAF vectors",
  },
];

export function RogueGnbFlow() {
  return (
    <Widget title="The fake base station attack">
      <MessageFlow
        messages={ROGUE_GNB_STEPS}
        result="the SUPI is exposed, authentication vectors are captured and NAS traffic is in cleartext."
      />
    </Widget>
  );
}

const GHOST_SMF_STEPS: Message[] = [
  {
    from: "Attacker",
    to: "NEF",
    text: "SSRF via Nnef_EventExposure notifUri",
  },
  {
    from: "NEF (SSRF)",
    to: "NRF",
    text: "Reach internal NRF via SSRF",
  },
  {
    from: "Attacker",
    to: "NRF",
    text: "Register rogue SMF via Nnrf_NFRegister",
    critical: true,
  },
  {
    from: "AMF",
    to: "Rogue SMF",
    text: "Sends PDU sessions to rogue SMF",
  },
  {
    from: "Rogue SMF",
    to: "Real SMF",
    text: "Forward traffic (full MITM - zero degradation)",
  },
];

export function GhostSmfFlow() {
  return (
    <Widget title="Ghost SMF: poisoning the NRF">
      <MessageFlow
        messages={GHOST_SMF_STEPS}
        result="full PDU session interception: SUPI, TEID, QFI, SMS and location."
      />
    </Widget>
  );
}

const KILL_CHAIN_DAYS = [
  {
    day: "Day 0",
    title: "Physical Access",
    detail: "UART dump → U-Boot → SPI flash image from cell-site BBU cabinet",
  },
  {
    day: "Day 1",
    title: "Firmware RE",
    detail: "Extract /etc/ipsec.secrets → IPsec PSK for transport network",
  },
  {
    day: "Day 2",
    title: "Transport Pivot",
    detail: "IPsec tunnel into 5G core transport VLAN - bypass all edge firewalls",
  },
  {
    day: "Day 3",
    title: "Core Recon",
    detail: "SCTP scan of AMF pool → find debug port 8080 (Open5GS WebUI)",
  },
  {
    day: "Day 4",
    title: "K8s Initial Access",
    detail: "LFI in AMF WebUI → K8s service account token → cluster-admin",
  },
  {
    day: "Day 5",
    title: "Secret Dump",
    detail: "Dump all 5g-core secrets → mTLS certs + NRF JWT signing key",
  },
  {
    day: "Day 6",
    title: "Ghost SMF",
    detail: "Register rogue SMF via NRF → intercept all new PDU sessions",
  },
  {
    day: "Day 7",
    title: "Data Exfiltration",
    detail: "SUPI, TEID, location, SMS content for 50k subscribers",
  },
  {
    day: "Day 8",
    title: "IaaS Pivot",
    detail: "Keystone token from metadata service → full OpenStack API access",
  },
  {
    day: "Day 9",
    title: "Hypervisor Root",
    detail: "Glance image upload → Nova boot → QEMU escape → host root",
  },
  {
    day: "Day 10",
    title: "HSM Compromise",
    detail: "PKCS#11 → C_WrapKey to attacker HSM → operator master K extracted",
  },
  {
    day: "Day 11+",
    title: "Total Network Pwn",
    detail: "Real-time tracking, SMS interception, unauthorized wiretaps, persistent backdoor",
  },
];

export function KillChainTimeline() {
  return (
    <Widget title="From the cell tower to the cloud, day by day">
      <ol className="border-t border-line">
        {KILL_CHAIN_DAYS.map(({ day, title, detail }) => (
          <li
            key={day}
            className="grid gap-x-6 border-b border-line py-3.5 leading-normal sm:grid-cols-[5rem_minmax(0,1fr)]"
          >
            <span className="font-semibold text-link">{day}</span>
            <div>
              <p className="font-semibold">{title}</p>
              <p className="mt-0.5">{detail}</p>
            </div>
          </li>
        ))}
      </ol>
    </Widget>
  );
}

const SCHEMES = [
  ["normal", "Normal scheme"],
  ["null", "NULL scheme"],
] as const;

export function SuciFlow() {
  const [scheme, setScheme] = useState<"normal" | "null">("normal");
  return (
    <Widget title="How SUCI hides your identity, and when it does not">
      <Choices label="Scheme" options={SCHEMES} value={scheme} onChange={setScheme} />
      <div className="mt-5" aria-live="polite">
        {scheme === "normal" ? (
          <MessageFlow
            messages={[
              { from: "Phone (UE)", to: "AUSF", text: "SUCI, encrypted with ECIES P-256" },
            ]}
            result="the SUPI stays hidden. The IMSI is never sent over the air."
          />
        ) : (
          <MessageFlow
            messages={[
              {
                from: "Phone (UE)",
                to: "Rogue base station",
                text: "SUPI in plain text, NULL scheme 0x0",
                critical: true,
              },
            ]}
            result="the SUPI is exposed. The attacker captures the IMSI in real time."
          />
        )}
      </div>
    </Widget>
  );
}

const KEYS = [
  ["K", "SIM card (USIM) and telecom core (UDM)", "Both hold the same secret master key."],
  [
    "K_AUSF",
    "Home network (AUSF)",
    "Both sides prove who they are with 5G-AKA. This key is the result.",
  ],
  ["K_AMF", "Local core network (AMF)", "The key is passed to the core network of the local city."],
  ["K_NASint, K_NASenc", "Core traffic (NAS layer)", "Encrypts messages from phone to core."],
  ["K_RRC, K_UP", "Radio traffic (gNodeB)", "Encrypts radio signals from phone to tower."],
];

export function FiveGKeyHierarchy() {
  return (
    <Widget
      title="How 5G keys are made"
      note="Key hierarchy from TS 33.501. Each key is derived from the one above. K_AMF gives the last two."
    >
      <ol className="border-t border-line">
        {KEYS.map(([key, where, what], i) => (
          <li
            key={key}
            className="grid gap-x-6 border-b border-line py-3.5 leading-normal sm:grid-cols-[11rem_minmax(0,1fr)]"
          >
            <span className="font-mono text-[0.9375rem] font-semibold leading-6">{key}</span>
            <div style={{ paddingLeft: `${Math.min(i, 3) * 1.25}rem` }}>
              <p className="font-semibold">{where}</p>
              <p className="mt-0.5">{what}</p>
            </div>
          </li>
        ))}
      </ol>
    </Widget>
  );
}

const AKA_STEPS: Message[] = [
  {
    from: "Phone (UE)",
    to: "Local Core (AMF)",
    text: "Request Connection",
    note: "Phone sends its hidden identity (SUCI) to the network.",
  },
  {
    from: "Local Core (AMF)",
    to: "Main Auth Server (AUSF)",
    text: "Verify Identity",
    note: "Local core asks the main security server to check this user.",
  },
  {
    from: "Main Auth Server (AUSF)",
    to: "Database (UDM)",
    text: "Generate Security Puzzle",
    note: "The central database generates a random math challenge (RAND).",
  },
  {
    from: "Local Core (AMF)",
    to: "Phone (UE)",
    text: "Send Math Challenge",
    note: "The network sends the challenge to the phone.",
  },
  {
    from: "Phone (UE)",
    to: "Phone (UE)",
    text: "Solve Challenge inside SIM",
    note: "The SIM card uses its secret Master Key to solve the puzzle.",
  },
  {
    from: "Phone (UE)",
    to: "Local Core (AMF)",
    text: "Return Answer",
    note: "The phone sends its mathematical answer (RES*) back.",
  },
  {
    from: "Local Core (AMF)",
    to: "Main Auth Server (AUSF)",
    text: "Check Answer",
    note: "The server checks if the phone's answer matches the correct one.",
  },
  {
    from: "Main Auth Server (AUSF)",
    to: "Local Core (AMF)",
    text: "Authentication Success",
    note: "Phone is granted access and encryption keys are generated.",
  },
];

export function FiveGAkaSequence() {
  return (
    <Widget title="How a phone logs in to 5G" note="Eight steps, simplified.">
      <MessageFlow messages={AKA_STEPS} />
    </Widget>
  );
}

const CLOUD: [string, [string, string][]][] = [
  [
    "Telecom software, the brain",
    [
      ["AMF pod", "Handles logins"],
      ["SMF pod", "Manages sessions"],
      ["UPF pod", "Routes internet data"],
    ],
  ],
  [
    "Kubernetes, the engine",
    [
      ["Automation", "K8s operators fix crashes"],
      ["Security", "A service mesh encrypts traffic"],
      ["Networking", "CNI plugins route packets"],
    ],
  ],
  [
    "Physical infrastructure, the iron",
    [
      ["Private cloud", "OpenStack, VMware"],
      ["Bare metal", "Servers in telecom data centres"],
      ["Public cloud", "AWS, Azure, GCP"],
    ],
  ],
];

export function K8sNfvArchitecture() {
  return (
    <Widget title="How 5G runs in the cloud" note="Each layer runs on the one below it.">
      <div className="border-t border-line">
        {CLOUD.map(([layer, parts]) => (
          <div key={layer} className="border-b border-line py-4">
            <p className="font-semibold text-link">{layer}</p>
            <div className="mt-2 grid gap-x-8 gap-y-3 leading-normal sm:grid-cols-3">
              {parts.map(([name, job]) => (
                <div key={name}>
                  <p className="font-semibold">{name}</p>
                  <p className="text-[0.9375rem]">{job}</p>
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>
    </Widget>
  );
}

export interface GlossaryEntry {
  term: string;
  fullName: string;
  category: "Core" | "RAN" | "Crypto" | "Cloud" | "Security" | "Standards" | "Hardware";
  desc: string;
}

export const GLOSSARY_DICT: Record<string, GlossaryEntry> = {
  "3GPP": {
    term: "3GPP",
    fullName: "3rd Generation Partnership Project",
    category: "Standards",
    desc: "The international standards body governing 5G, LTE, and 3G cellular specifications.",
  },
  "5G SA": {
    term: "5G SA",
    fullName: "5G Standalone",
    category: "Core",
    desc: "Pure 5G network architecture operating with a native 5G Core (5GC), independent of legacy 4G LTE EPC.",
  },
  "5G-AKA": {
    term: "5G-AKA",
    fullName: "5G Authentication & Key Agreement",
    category: "Crypto",
    desc: "Primary authentication protocol defined in 3GPP TS 33.501 to derive key hierarchy between UE and network.",
  },
  AMF: {
    term: "AMF",
    fullName: "Access & Mobility Management Function",
    category: "Core",
    desc: "Core NF responsible for UE connection, registration management, mobility, and NAS ciphering.",
  },
  AUSF: {
    term: "AUSF",
    fullName: "Authentication Server Function",
    category: "Crypto",
    desc: "Core NF performing 5G-AKA authentication vector verification and key derivation (K_SEAF).",
  },
  BBU: {
    term: "BBU",
    fullName: "Baseband Unit",
    category: "RAN",
    desc: "Cell-site hardware processing digital radio signals, physical layer, and IPsec transport to core.",
  },
  CNF: {
    term: "CNF",
    fullName: "Containerized Network Function",
    category: "Cloud",
    desc: "Cloud-native 5G core function running as Kubernetes pods (replacing traditional physical NFs / VNFs).",
  },
  CU: {
    term: "CU",
    fullName: "Centralized Unit",
    category: "RAN",
    desc: "Upper-layer gNodeB node managing RRC and PDCP protocols in split RAN architectures.",
  },
  DU: {
    term: "DU",
    fullName: "Distributed Unit",
    category: "RAN",
    desc: "Lower-layer gNodeB node managing RLC, MAC, and High-PHY processing connected via F1/eCPRI.",
  },
  RU: {
    term: "RU",
    fullName: "Radio Unit",
    category: "RAN",
    desc: "Cellular antenna hardware processing low-PHY and RF signals over the air interface.",
  },
  ECIES: {
    term: "ECIES",
    fullName: "Elliptic Curve Integrated Encryption Scheme",
    category: "Crypto",
    desc: "Asymmetric encryption scheme used to conceal subscriber identity (SUPI) into SUCI.",
  },
  eCPRI: {
    term: "eCPRI",
    fullName: "Enhanced Common Public Radio Interface",
    category: "RAN",
    desc: "High-speed Ethernet-based packet protocol linking DU to RU over fronthaul networks.",
  },
  gNodeB: {
    term: "gNodeB",
    fullName: "Next Generation Node B (gNB)",
    category: "RAN",
    desc: "5G radio base station serving the air interface (NR Uu) to mobile devices.",
  },
  gNB: {
    term: "gNB",
    fullName: "Next Generation Node B",
    category: "RAN",
    desc: "5G radio base station serving the air interface (NR Uu) to mobile devices.",
  },
  "GTP-U": {
    term: "GTP-U",
    fullName: "GPRS Tunneling Protocol User Plane",
    category: "Core",
    desc: "Protocol tunneling user-plane IP packets between gNodeB, UPF, and external IP networks (N3/N9).",
  },
  HSM: {
    term: "HSM",
    fullName: "Hardware Security Module",
    category: "Crypto",
    desc: "FIPS-compliant hardware appliance securing operator master key K and generating auth vectors.",
  },
  IMSI: {
    term: "IMSI",
    fullName: "International Mobile Subscriber Identity",
    category: "Security",
    desc: "Legacy 3G/4G unique subscriber hardware ID (replaced by SUPI in 5G).",
  },
  LI: {
    term: "LI",
    fullName: "Lawful Interception",
    category: "Security",
    desc: "Architecture for court-authorized wiretapping and traffic mirroring (X1/X2/X3 interfaces).",
  },
  LIPF: {
    term: "LIPF",
    fullName: "Lawful Interception Point of Function",
    category: "Security",
    desc: "Point of interception embedded inside NFs for intercepting target traffic.",
  },
  MML: {
    term: "MML",
    fullName: "Man-Machine Language",
    category: "RAN",
    desc: "Command console protocol used for legacy OSS management of telecom base stations.",
  },
  NEF: {
    term: "NEF",
    fullName: "Network Exposure Function",
    category: "Core",
    desc: "Northbound API gateway exposing 5G core capabilities to external Application Functions (AFs).",
  },
  NF: {
    term: "NF",
    fullName: "Network Function",
    category: "Core",
    desc: "Modular microservice in 5G Service-Based Architecture (e.g., AMF, SMF, UPF, NRF).",
  },
  NFV: {
    term: "NFV",
    fullName: "Network Functions Virtualization",
    category: "Cloud",
    desc: "Paradigm of replacing dedicated telecom hardware with software running on cloud/containers.",
  },
  NRF: {
    term: "NRF",
    fullName: "Network Repository Function",
    category: "Core",
    desc: "Central SBI service registry enabling NFs to discover and authenticate other NFs.",
  },
  OAM: {
    term: "OAM",
    fullName: "Operations, Administration & Maintenance",
    category: "RAN",
    desc: "Management plane VLAN and interfaces (NETCONF, RESTCONF) controlling cell-site nodes.",
  },
  PCF: {
    term: "PCF",
    fullName: "Policy Control Function",
    category: "Core",
    desc: "Core NF managing QoS rules, network slicing policies, and subscriber bandwidth limits.",
  },
  PLMN: {
    term: "PLMN",
    fullName: "Public Land Mobile Network",
    category: "Standards",
    desc: "Unique identifier for a cellular carrier network, composed of MCC (Country) and MNC (Network).",
  },
  RAN: {
    term: "RAN",
    fullName: "Radio Access Network",
    category: "RAN",
    desc: "Radio side of the cellular network consisting of UEs, gNodeBs, antennas, and fronthaul/midhaul.",
  },
  SBA: {
    term: "SBA",
    fullName: "Service-Based Architecture",
    category: "Core",
    desc: "5G core architecture where NFs communicate via RESTful HTTP/2 APIs instead of SS7/Diameter.",
  },
  SBI: {
    term: "SBI",
    fullName: "Service-Based Interface",
    category: "Core",
    desc: "The HTTP/2 REST API control plane interconnecting 5G NFs (3GPP TS 29.500).",
  },
  LFI: {
    term: "LFI",
    fullName: "Local File Inclusion",
    category: "Security",
    desc: "Vulnerability permitting an attacker to read arbitrary files from the target server's filesystem.",
  },
  mTLS: {
    term: "mTLS",
    fullName: "Mutual Transport Layer Security",
    category: "Security",
    desc: "Two-way authentication using X.509 client and server certificates to establish encrypted channels.",
  },
  OAuth2: {
    term: "OAuth2",
    fullName: "Open Authorization 2.0",
    category: "Security",
    desc: "Authorization framework used by NRF to issue access tokens (JWTs) for SBI service authorization.",
  },
  IPsec: {
    term: "IPsec",
    fullName: "Internet Protocol Security",
    category: "Security",
    desc: "Suite of protocols securing IP communications between gNodeB BBUs and 5G core transport network.",
  },
  PSK: {
    term: "PSK",
    fullName: "Pre-Shared Key",
    category: "Security",
    desc: "Shared secret used for authenticating IPsec tunnels or IKE exchanges.",
  },
  JTAG: {
    term: "JTAG",
    fullName: "Joint Test Action Group",
    category: "Hardware",
    desc: "Hardware debugging interface used to access SoC registers, flash memory, and processor execution.",
  },
  UART: {
    term: "UART",
    fullName: "Universal Asynchronous Receiver-Transmitter",
    category: "Hardware",
    desc: "Serial console hardware interface exposing bootloader shells and system diagnostic logs.",
  },
  SPI: {
    term: "SPI",
    fullName: "Serial Peripheral Interface",
    category: "Hardware",
    desc: "High-speed bus used for reading/writing flash memory chips (NOR/NAND) storing BBU firmware.",
  },
  SCTP: {
    term: "SCTP",
    fullName: "Stream Control Transmission Protocol",
    category: "Core",
    desc: "Transport-layer protocol used for 5G N2 signaling (NGAP) and F1-C fronthaul control.",
  },
  RCE: {
    term: "RCE",
    fullName: "Remote Code Execution",
    category: "Security",
    desc: "Vulnerability enabling arbitrary shell command or binary execution on the target host.",
  },
  RBAC: {
    term: "RBAC",
    fullName: "Role-Based Access Control",
    category: "Cloud",
    desc: "Kubernetes authorization system assigning API permissions to Service Accounts and Users.",
  },
  CNI: {
    term: "CNI",
    fullName: "Container Network Interface",
    category: "Cloud",
    desc: "Kubernetes networking plugin framework (e.g. Calico, Cilium, Multus, SR-IOV) routing pod traffic.",
  },
  IaaS: {
    term: "IaaS",
    fullName: "Infrastructure as a Service",
    category: "Cloud",
    desc: "Cloud infrastructure layer (e.g., OpenStack, AWS, vSphere) hosting Kubernetes nodes and NF VMs.",
  },
  QoS: {
    term: "QoS",
    fullName: "Quality of Service",
    category: "Core",
    desc: "Resource allocation policies guaranteeing bandwidth, latency, and priority for specific PDU sessions.",
  },
  TEID: {
    term: "TEID",
    fullName: "Tunnel Endpoint Identifier",
    category: "Core",
    desc: "32-bit ID identifying specific GTP-U tunnels between gNodeB and UPF.",
  },
  DRB: {
    term: "DRB",
    fullName: "Data Radio Bearer",
    category: "RAN",
    desc: "Radio transport channel carrying user data packets over the NR air interface.",
  },
  PRB: {
    term: "PRB",
    fullName: "Physical Resource Block",
    category: "RAN",
    desc: "Minimum allocated radio frequency/time resource unit in 5G NR OFDM air interface.",
  },
  ARFCN: {
    term: "ARFCN",
    fullName: "Absolute Radio Frequency Channel Number",
    category: "RAN",
    desc: "Code structure specifying the exact radio frequency carrier for cellular bands.",
  },
  PCI: {
    term: "PCI",
    fullName: "Physical Cell ID",
    category: "RAN",
    desc: "Physical layer cell identifier (0-1007) used by UEs to distinguish adjacent 5G base stations.",
  },
  RSRP: {
    term: "RSRP",
    fullName: "Reference Signal Received Power",
    category: "RAN",
    desc: "Measure of the power level of cellular reference signals received by a UE.",
  },
  SSB: {
    term: "SSB",
    fullName: "Synchronization Signal Block",
    category: "RAN",
    desc: "Broadcast signal containing PSS, SSS, and PBCH for UE cell search and synchronization.",
  },
  TMSI: {
    term: "TMSI",
    fullName: "Temporary Mobile Subscriber Identity",
    category: "Security",
    desc: "Temporary randomized identifier assigned to UEs to obscure SUPI/IMSI over radio.",
  },
  NAS: {
    term: "NAS",
    fullName: "Non-Access Stratum",
    category: "Core",
    desc: "Control plane protocol between UE and AMF for registration, auth, and session control.",
  },
  AUTN: {
    term: "AUTN",
    fullName: "Authentication Token",
    category: "Crypto",
    desc: "Vector parameter generated by UDM/AUSF to prove network authenticity to the USIM.",
  },
  RAND: {
    term: "RAND",
    fullName: "Random Challenge",
    category: "Crypto",
    desc: "128-bit random value sent in 5G-AKA authentication requests to challenge the USIM.",
  },
  "XRES*": {
    term: "XRES*",
    fullName: "Expected Authentication Response",
    category: "Crypto",
    desc: "Expected response value calculated during 5G-AKA to verify UE authenticity.",
  },
  Kseaf: {
    term: "Kseaf",
    fullName: "Key Security Anchor Function",
    category: "Crypto",
    desc: "Anchor key derived by AUSF during 5G-AKA from which K_AMF is generated.",
  },
  ADMF: {
    term: "ADMF",
    fullName: "Administration Function",
    category: "Security",
    desc: "Central management function in Lawful Interception receiving wiretap targets from law enforcement.",
  },
  F1: {
    term: "F1",
    fullName: "F1 Interface / Protocol",
    category: "RAN",
    desc: "3GPP standard interface connecting Centralized Unit (CU) and Distributed Unit (DU) in split gNodeB base stations.",
  },
  YANG: {
    term: "YANG",
    fullName: "Yet Another Next Generation",
    category: "Standards",
    desc: "Data modeling language used with NETCONF to define configuration and state data of network devices.",
  },
  NETCONF: {
    term: "NETCONF",
    fullName: "Network Configuration Protocol",
    category: "Standards",
    desc: "IETF network management protocol (TCP 830) used to install, manipulate, and delete network device configs.",
  },
  OSS: {
    term: "OSS",
    fullName: "Operations Support System",
    category: "RAN",
    desc: "Management platform used by operators to monitor network performance, configure cell sites, and provision NFs.",
  },
  CT: {
    term: "CT",
    fullName: "Certificate Transparency",
    category: "Security",
    desc: "Public append-only log ecosystem for auditing and monitoring issued TLS/SSL certificates.",
  },
  SEPP: {
    term: "SEPP",
    fullName: "Security Edge Protection Proxy",
    category: "Security",
    desc: "Core network edge gateway that protects and filters roaming signaling traffic between different operators on the N32 interface.",
  },
  N32: {
    term: "N32",
    fullName: "N32 Interface",
    category: "Security",
    desc: "3GPP roaming control-plane interface connecting Security Edge Protection Proxies (SEPPs) across operators.",
  },
  UE: {
    term: "UE",
    fullName: "User Equipment",
    category: "RAN",
    desc: "3GPP term for any device used directly by an end-user to communicate (e.g., smartphone, IoT sensor).",
  },
  "SNOW 3G": {
    term: "SNOW 3G",
    fullName: "SNOW 3G Stream Cipher",
    category: "Crypto",
    desc: "Word-based synchronous stream cipher used for radio interface confidentiality and integrity in 3G/4G/5G.",
  },
  TAC: {
    term: "TAC",
    fullName: "Tracking Area Code",
    category: "Core",
    desc: "Identifier used to locate a mobile device within a specific tracking area of the cellular network.",
  },
  SUPI: {
    term: "SUPI",
    fullName: "Subscription Permanent Identifier",
    category: "Security",
    desc: "Globally unique 5G subscriber identity, replacing the legacy IMSI, and always transmitted in encrypted form (SUCI) over the air.",
  },
  SUCI: {
    term: "SUCI",
    fullName: "Subscription Concealed Identifier",
    category: "Security",
    desc: "Privacy-preserving encrypted form of the SUPI sent over the air interface to prevent IMSI catching.",
  },
  SoC: {
    term: "SoC",
    fullName: "System on a Chip",
    category: "Hardware",
    desc: "Integrated circuit incorporating all components of a computer or electronic system (used heavily in BBUs).",
  },
  "PKCS#11": {
    term: "PKCS#11",
    fullName: "Public-Key Cryptography Standards #11",
    category: "Crypto",
    desc: "Standard API defining an interface to cryptographic tokens and HSMs.",
  },
  VXLAN: {
    term: "VXLAN",
    fullName: "Virtual Extensible LAN",
    category: "Cloud",
    desc: "Network virtualization technology encapsulating Layer 2 ethernet frames within Layer 4 UDP packets.",
  },
  UDM: {
    term: "UDM",
    fullName: "Unified Data Management",
    category: "Core",
    desc: "Core NF storing subscriber profiles, keys, and authentication algorithms (similar to HSS in 4G).",
  },
  UDR: {
    term: "UDR",
    fullName: "Unified Data Repository",
    category: "Core",
    desc: "Backend database storing policy data, subscriber profiles, and structured data for the UDM.",
  },
  "SR-IOV": {
    term: "SR-IOV",
    fullName: "Single Root I/O Virtualization",
    category: "Cloud",
    desc: "PCIe standard enabling a single network adapter to appear as multiple separate physical devices for containerized NFs.",
  },
  QEMU: {
    term: "QEMU",
    fullName: "Quick Emulator",
    category: "Cloud",
    desc: "Open-source hardware emulator and virtualization suite used in NFV environments.",
  },
  KVM: {
    term: "KVM",
    fullName: "Kernel-based Virtual Machine",
    category: "Cloud",
    desc: "Virtualization module in the Linux kernel allowing it to function as a hypervisor.",
  },
  IWF: {
    term: "IWF",
    fullName: "Interworking Function",
    category: "Core",
    desc: "Gateway node translating signaling and protocols between modern 5G SBA and legacy 3G/4G networks.",
  },
  SMF: {
    term: "SMF",
    fullName: "Session Management Function",
    category: "Core",
    desc: "Core NF managing PDU sessions, IP address allocation, and controlling the UPF via PFCP.",
  },
  UPF: {
    term: "UPF",
    fullName: "User Plane Function",
    category: "Core",
    desc: "Core NF acting as the high-speed data router and anchor point for subscriber internet traffic.",
  },
  TTPs: {
    term: "TTPs",
    fullName: "Tactics, Techniques, and Procedures",
    category: "Security",
    desc: "The behavior, methods, and patterns used by threat actors and red teams during an attack lifecycle.",
  },
  SDR: {
    term: "SDR",
    fullName: "Software-Defined Radio",
    category: "Hardware",
    desc: "Radio communication system where physical layer components (mixers, filters, modulators) are implemented in software.",
  },
  SMSF: {
    term: "SMSF",
    fullName: "Short Message Service Function",
    category: "Core",
    desc: "Core NF handling SMS delivery and routing over NAS signaling in 5G Standalone networks.",
  },
  "IP-SM-GW": {
    term: "IP-SM-GW",
    fullName: "IP Short Message Gateway",
    category: "Core",
    desc: "Gateway enabling SMS over IP and interworking between 5G SBI protocols and legacy SS7/MAP.",
  },
  JWT: {
    term: "JWT",
    fullName: "JSON Web Token",
    category: "Security",
    desc: "Compact URL-safe means of representing claims (used heavily by NRF for NF service authorization).",
  },
  SoftHSM: {
    term: "SoftHSM",
    fullName: "Software HSM",
    category: "Crypto",
    desc: "Software implementation of a cryptographic store with a PKCS#11 interface, used when hardware HSMs are unavailable.",
  },
  AF: {
    term: "AF",
    fullName: "Application Function",
    category: "Core",
    desc: "External application or server interacting with the 5G Core through the NEF to request QoS or routing changes.",
  },
  SSRF: {
    term: "SSRF",
    fullName: "Server-Side Request Forgery",
    category: "Security",
    desc: "Vulnerability where an attacker forces a server to make HTTP requests to an arbitrary internal IP or domain.",
  },
  AES: {
    term: "AES",
    fullName: "Advanced Encryption Standard",
    category: "Crypto",
    desc: "Symmetric block cipher used heavily across 5G (NEA2, NIA2, IPsec, TLS) for data confidentiality.",
  },
  SCP: {
    term: "SCP",
    fullName: "Service Communication Proxy",
    category: "Core",
    desc: "Decentralized router and load balancer in the 5G SBA handling request routing between NFs.",
  },
  N2: {
    term: "N2",
    fullName: "N2 Interface",
    category: "Core",
    desc: "3GPP control-plane interface connecting gNodeB base stations to the Access and Mobility Management Function (AMF).",
  },
  N3: {
    term: "N3",
    fullName: "N3 Interface",
    category: "Core",
    desc: "3GPP user-plane interface carrying GTP-U encapsulated traffic between gNodeB and User Plane Function (UPF).",
  },
  N4: {
    term: "N4",
    fullName: "N4 Interface",
    category: "Core",
    desc: "3GPP control-plane interface using PFCP between Session Management Function (SMF) and UPF.",
  },
  N6: {
    term: "N6",
    fullName: "N6 Interface",
    category: "Core",
    desc: "3GPP user-plane interface connecting the User Plane Function (UPF) to external Data Networks (DN / Internet).",
  },
  PFCP: {
    term: "PFCP",
    fullName: "Packet Forwarding Control Protocol",
    category: "Core",
    desc: "3GPP protocol used on N4 interface enabling SMF to control packet processing rules (PDR/FAR) in UPF.",
  },
  NGAP: {
    term: "NGAP",
    fullName: "Next Generation Application Protocol",
    category: "Core",
    desc: "3GPP control plane protocol (TS 38.413) operating on N2 interface between gNodeB and AMF over SCTP.",
  },
  F1AP: {
    term: "F1AP",
    fullName: "F1 Application Protocol",
    category: "RAN",
    desc: "3GPP control plane signaling protocol operating on the F1 interface between CU and DU.",
  },
  WAF: {
    term: "WAF",
    fullName: "Web Application Firewall",
    category: "Security",
    desc: "Security barrier filtering, monitoring, and blocking HTTP/2 traffic to and from SBI microservices.",
  },
  SIEM: {
    term: "SIEM",
    fullName: "Security Information & Event Management",
    category: "Security",
    desc: "Centralized security platform aggregating and analyzing log data from 5G NFs and network appliances.",
  },
  USRP: {
    term: "USRP",
    fullName: "Universal Software Radio Peripheral",
    category: "Hardware",
    desc: "High-performance software-defined radio (SDR) hardware used for RF testing and base station emulation.",
  },
  GPSDO: {
    term: "GPSDO",
    fullName: "GPS-Disciplined Oscillator",
    category: "Hardware",
    desc: "High-precision reference clock module locked to GPS signals for accurate 5G TDD frame synchronization.",
  },
  RF: {
    term: "RF",
    fullName: "Radio Frequency",
    category: "RAN",
    desc: "Electromagnetic wave frequency spectrum used for wireless over-the-air signal transmission.",
  },
  MVNO: {
    term: "MVNO",
    fullName: "Mobile Virtual Network Operator",
    category: "Standards",
    desc: "Cellular provider that offers mobile services without owning physical radio spectrum or cell infrastructure.",
  },
  MNO: {
    term: "MNO",
    fullName: "Mobile Network Operator",
    category: "Standards",
    desc: "Telecommunications carrier that owns and operates licensed radio spectrum and physical cell sites.",
  },
  IKE: {
    term: "IKE",
    fullName: "Internet Key Exchange",
    category: "Security",
    desc: "Protocol used to set up Security Associations (SAs) and negotiate keys for IPsec VPN tunnels.",
  },
  PDR: {
    term: "PDR",
    fullName: "Packet Detection Rule",
    category: "Core",
    desc: "PFCP rule configured by SMF on the UPF specifying packet matching criteria for subscriber traffic.",
  },
  FAR: {
    term: "FAR",
    fullName: "Forwarding Action Rule",
    category: "Core",
    desc: "PFCP rule instructing the UPF whether to forward, drop, duplicate, or buffer matched subscriber packets.",
  },
  KDF: {
    term: "KDF",
    fullName: "Key Derivation Function",
    category: "Crypto",
    desc: "HMAC-SHA-256 based cryptographic function (TS 33.220) deriving session keys from master anchor keys.",
  },
  Helm: {
    term: "Helm",
    fullName: "Helm Package Manager",
    category: "Cloud",
    desc: "The package manager for Kubernetes used to deploy 5G Containerized Network Functions (CNFs).",
  },
  kubectl: {
    term: "kubectl",
    fullName: "Kubernetes Command-Line Tool",
    category: "Cloud",
    desc: "CLI utility for controlling and inspecting Kubernetes clusters hosting 5G core pods.",
  },
  SIM: {
    term: "SIM",
    fullName: "Subscriber Identity Module",
    category: "Hardware",
    desc: "Integrated circuit card storing master key K, IMSI/SUPI, and USIM authentication application.",
  },
  USIM: {
    term: "USIM",
    fullName: "Universal Subscriber Identity Module",
    category: "Security",
    desc: "Application running on SIM card executing 5G-AKA authentication and key calculation.",
  },
  Ki: {
    term: "Ki",
    fullName: "Master Subscriber Key (K)",
    category: "Crypto",
    desc: "128-bit or 256-bit secret master key shared exclusively between the subscriber's USIM and UDM/AUC.",
  },
  OPc: {
    term: "OPc",
    fullName: "Operator Variant Algorithm Configuration Key",
    category: "Crypto",
    desc: "128-bit operator-specific key derived from OP and K used in Milenage authentication algorithm.",
  },
  LEA: {
    term: "LEA",
    fullName: "Law Enforcement Agency",
    category: "Security",
    desc: "Authorized judicial or government agency requesting wiretaps and intercept data via Lawful Interception.",
  },
  WORM: {
    term: "WORM",
    fullName: "Write Once, Read Many",
    category: "Security",
    desc: "Storage architecture preventing modification or deletion of security audit logs.",
  },
  FIPS: {
    term: "FIPS",
    fullName: "Federal Information Processing Standards",
    category: "Security",
    desc: "U.S. government standards (e.g., FIPS 140-3) validating cryptographic security modules and HSMs.",
  },
  DF: {
    term: "DF",
    fullName: "Delivery Function",
    category: "Security",
    desc: "Mediation node in Lawful Interception delivering intercepted content (CC/IRI) to agencies.",
  },
};

/** Finds a word in the glossary, also when it is written in the plural. */
const lookUp = (word: string) =>
  [word, word.replace(/s$/, ""), word.replace(/es$/, "")]
    .map((key) => GLOSSARY_DICT[key])
    .find(Boolean);

/** A technical word with its meaning. Point at it, tap it or move to it with the keyboard. */
export function Term({ name, children }: { name?: string; children?: ReactNode }) {
  const [open, setOpen] = useState(false);
  const id = useId();
  const word = name || (typeof children === "string" ? children.trim() : "");
  const entry = lookUp(word);
  if (!entry) return <>{children ?? word}</>;

  return (
    <span
      className="relative inline-block"
      onMouseEnter={() => setOpen(true)}
      onMouseLeave={() => setOpen(false)}
    >
      <button
        type="button"
        aria-describedby={open ? id : undefined}
        onFocus={() => setOpen(true)}
        onBlur={() => setOpen(false)}
        onKeyDown={(e) => e.key === "Escape" && setOpen(false)}
        className="cursor-help! underline decoration-dotted decoration-2 underline-offset-4"
      >
        {children ?? word}
      </button>
      {open && (
        <span
          id={id}
          role="tooltip"
          className="on-ink pointer-events-none absolute bottom-full left-1/2 z-40 mb-2 block w-64 -translate-x-1/2 px-4 py-3 text-left text-[0.9375rem] font-normal leading-normal"
        >
          <span className="block font-semibold">{entry.fullName}</span>
          <span className="mt-1 block">{entry.desc}</span>
        </span>
      )}
    </span>
  );
}
