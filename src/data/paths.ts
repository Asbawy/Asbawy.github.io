export type PathStep = {
  /** Address of the article. A wrong address fails the build. */
  path: string;
  /** What the reader can do after this step. */
  goal: string;
  /** Cheatsheet to keep open while reading. */
  cheatsheet?: string;
};

export type LearningPath = {
  id: string;
  title: string;
  tagline: string;
  description: string;
  startWith: string;
  steps: PathStep[];
};

const AD = "/cheatsheet/active-directory";
const NXC = "/cheatsheet/Tools/NetExec";
const FILES = "/cheatsheet/Tools/file-transfer-techniques";
const SHELLS = "/cheatsheet/linux/Shell_Upgrades";
const ENUM = "/cheatsheet/linux/privesc-enumeration";
const PRIVESC = "/cheatsheet/linux/privesc-exploitation";
const VENOM = "/cheatsheet/Tools/MSFvenom";

export const learningPaths: LearningPath[] = [
  {
    id: "active-directory",
    title: "Active Directory",
    tagline: "From the first login to full domain control",
    description:
      "Learn Active Directory attacks in order: seven steps from a leaked password to full domain control, each with a goal and a matching cheatsheet to use.",
    startWith:
      "You know basic Windows and Linux commands. No Active Directory experience is needed.",
    steps: [
      {
        path: "/writeups/htb-active",
        goal: "Find a password in a shared folder, then use Kerberoasting to reach Administrator.",
        cheatsheet: AD,
      },
      {
        path: "/writeups/htb-sauna",
        goal: "Turn names on a website into a login with AS-REP roasting, then run DCSync.",
        cheatsheet: AD,
      },
      {
        path: "/writeups/htb-forest",
        goal: "Follow group permissions step by step until they give you the whole domain.",
        cheatsheet: NXC,
      },
      {
        path: "/writeups/thm-ledger",
        goal: "Find weak certificate templates and abuse delegation (RBCD) when the easy way fails.",
        cheatsheet: AD,
      },
      {
        path: "/writeups/htb-ghostlink",
        goal: "Chain relay attacks and ESC11 to get a certificate for a domain controller.",
        cheatsheet: FILES,
      },
      {
        path: "/logs/certighost-cve-2026-54121",
        goal: "Understand why a normal user could get a domain controller certificate, and how to detect it.",
        cheatsheet: AD,
      },
      {
        path: "/logs/badsuccessor",
        goal: "See how a new Windows Server 2025 feature became a path to every account.",
        cheatsheet: AD,
      },
    ],
  },
  {
    id: "web-attacks",
    title: "Web attacks",
    tagline: "From leaked logs to request smuggling",
    description:
      "Learn web attacks in order: seven labs from a leaked log file to HTTP request smuggling, with one clear goal per step and a cheatsheet for each lab.",
    startWith: "You know what an HTTP request looks like and have opened Burp Suite at least once.",
    steps: [
      {
        path: "/writeups/thm-hammer",
        goal: "Use a leaked log, break a short reset code and forge a JWT.",
        cheatsheet: SHELLS,
      },
      {
        path: "/writeups/thm-include",
        goal: "Make the server send requests for you (SSRF) and read files with LFI.",
        cheatsheet: ENUM,
      },
      {
        path: "/writeups/thm-clocky",
        goal: "Predict a password-reset token and get around an SSRF filter.",
        cheatsheet: ENUM,
      },
      {
        path: "/writeups/thm-temple",
        goal: "Run code through a template (SSTI) even when characters are blocked.",
        cheatsheet: PRIVESC,
      },
      {
        path: "/writeups/thm-extract",
        goal: "Reach internal services with Gopher and skip a login check in Next.js.",
        cheatsheet: FILES,
      },
      {
        path: "/writeups/thm-elbandito",
        goal: "Hide one request inside another and steal a user's cookie.",
        cheatsheet: SHELLS,
      },
      {
        path: "/writeups/thm-contrabando",
        goal: "Combine smuggling, SSRF and SSTI to go from the proxy to root.",
        cheatsheet: PRIVESC,
      },
    ],
  },
  {
    id: "reversing",
    title: "Reversing and exploits",
    tagline: "From reading strings to writing shellcode",
    description:
      "Learn reverse engineering in order: seven steps from reading strings in a file to buffer overflows, custom virtual machines and broken cryptography.",
    startWith: "You can read simple Python or C. Install Ghidra before step one.",
    steps: [
      {
        path: "/writeups/htb-spooky-pass",
        goal: "Find a hidden password with strings and read your first program in Ghidra.",
      },
      {
        path: "/writeups/thm-packed-light",
        goal: "Pull a script out of network traffic and undo its XOR encryption.",
      },
      {
        path: "/logs/shellcode101",
        goal: "Write shellcode, avoid null bytes and see why buffer overflows work.",
        cheatsheet: VENOM,
      },
      {
        path: "/writeups/htb-neural-detonator",
        goal: "Take apart a machine learning model that hides code in its layers.",
      },
      {
        path: "/writeups/htb-hexecution",
        goal: "Understand a custom virtual machine and write a small emulator for it.",
      },
      {
        path: "/writeups/htb-curveware",
        goal: "Reverse ransomware and use weak random numbers to recover its key.",
      },
      {
        path: "/writeups/htb-jail",
        goal: "Use a real overflow to enter a server, then climb to root in five stages.",
        cheatsheet: PRIVESC,
      },
    ],
  },
];

export function getLearningPath(id: string): LearningPath | undefined {
  return learningPaths.find((p) => p.id === id);
}
