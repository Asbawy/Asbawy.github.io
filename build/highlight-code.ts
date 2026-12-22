import hljs from "highlight.js";

/**
 * Colours every fenced code block while the site is built, so the browser gets
 * finished HTML and does not have to download or run a highlighter.
 */

const SHELL_LANGUAGES = new Set(["bash", "powershell", "cmd", "shell", "sh", "zsh", "pwsh", "ps1"]);

const ALIASES: Record<string, string> = {
  vba: "vbnet",
  vb: "vbnet",
  nasm: "x86asm",
  asm: "x86asm",
};

// Text inside these is already coloured correctly.
const SKIP_CLASSES = ["hljs-comment", "hljs-string", "hljs-meta"];

const VERBS =
  "Get|Set|New|Add|Remove|Clear|Import|Export|Start|Stop|Restart|Enable|Disable|Invoke|Register|Unregister|Test|Update|Find|Install|Uninstall|Save|Publish|Write|Read|Out|Enter|Exit|Connect|Disconnect|Move|Copy|Rename|Select|Where|ForEach|Sort|Group|Measure|Compare|Join|Split|Format|ConvertTo|ConvertFrom|Convert|Assert|Wait|Use|Show|Hide|Protect|Unprotect|Grant|Revoke|Block|Unblock|Send|Receive|Approve|Deny|Debug|Trace|Confirm|Submit|Undo|Redo|Open|Close|Lock|Unlock|Watch|Resolve|Expand|Compress|Push|Pop|Suspend|Resume|Reset|Checkpoint|Restore|Repair|Optimize|Mount|Dismount|Merge|Limit|Initialize|Request|Sync";

const COMMANDS =
  "msfvenom|grep|awk|sed|find|xargs|bloodyAD|Rubeus\\.exe|getTGT\\.py|gets4uTicket\\.py|impacket-psexec|impacket-secretsdump|impacket-getTGT|impacket-getST|impacket-ticketer|impacket-ntlmrelayx|dsacls|secretsdump|ticketer|SharpGPOAbuse|Certify|Certipy|ntlmrelayx|PetitPotam|bloodyad|crackmapexec|evil-winrm|bloodhound-python|kerbrute|mimikatz|hashcat|john|python3?|bash|sh|sudo|cmd|powershell|pwsh|curl|wget|scp|rsync|nc|ncat|socat|ssh|net|copy|move|del|type|certutil(?:\\.exe)?|bitsadmin|impacket-smbserver|ruby|php|perl|xxd|base64|openssl|chisel|nmap|proxychains|smbclient|rpcclient|ldapsearch|winrs|wmic|cat|ls|cd|echo|chmod|chown|tar|mkdir|rm|mv|cp|ping|ifconfig|ip|whoami|id|hostname|uname|iwr|iex|IEX|IWR";

// Order matters: the group number picks the class below.
const SHELL_PATTERN = new RegExp(
  [
    `([a-zA-Z0-9_.-]+@[a-zA-Z0-9_.-]+:[~/a-zA-Z0-9_.-]*[$#])`,
    `((?:^|\\s+)#.*)`,
    `((?:https?|ftp)://[^\\s'"<>&]+)`,
    `(\\b\\d{1,3}\\.\\d{1,3}\\.\\d{1,3}\\.\\d{1,3}(?:/\\d{1,2})?\\b)`,
    `(\\b(?:${VERBS})-[A-Z][a-zA-Z]+\\b)`,
    `(\\b(?:${COMMANDS})\\b)`,
    `(\\$(?:[a-zA-Z_]\\w*(?::[a-zA-Z_]\\w*)?|_))`,
    `(\\B-{1,2}[a-zA-Z][a-zA-Z0-9_]*)`,
    `(\\|)`,
  ].join("|"),
  "g",
);
const SHELL_CLASSES = [
  "prompt",
  "comment",
  "url",
  "ip",
  "cmdlet",
  "command",
  "psvar",
  "option",
  "pipe",
];

const escapeHtml = (s: string) =>
  s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

const unescapeHtml = (s: string) =>
  s
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/&#x27;/g, "'")
    .replace(/&amp;/g, "&");

function colourShellText(text: string): string {
  let out = "";
  let last = 0;
  for (const match of text.matchAll(SHELL_PATTERN)) {
    const group = match.slice(1).findIndex((g) => g !== undefined);
    out += escapeHtml(text.slice(last, match.index));
    out += `<span class="tc-${SHELL_CLASSES[group]}">${escapeHtml(match[0])}</span>`;
    last = match.index + match[0].length;
  }
  return out + escapeHtml(text.slice(last));
}

/** Adds shell colours to the text between the tags that highlight.js wrote. */
function colourShell(html: string): string {
  const open: boolean[] = [];
  return html
    .split(/(<[^>]+>)/)
    .map((part) => {
      if (part.startsWith("</")) {
        open.pop();
        return part;
      }
      if (part.startsWith("<")) {
        open.push(SKIP_CLASSES.some((c) => part.includes(c)));
        return part;
      }
      return !part.trim() || open.includes(true) ? part : colourShellText(unescapeHtml(part));
    })
    .join("");
}

/** Splits HTML on newlines and closes and reopens tags, so each line is valid alone. */
export function splitHtmlLines(html: string): string[] {
  const open: string[] = [];
  return html.split(/\r?\n/).map((line) => {
    const start = open.join("");
    for (const [tag] of line.matchAll(/<\/?[a-z][^>]*>/gi)) {
      if (tag.startsWith("</")) open.pop();
      else open.push(tag);
    }
    return start + line + "</span>".repeat(open.length);
  });
}

export function highlightCode(code: string, lang: string): string[] {
  const name = lang.toLowerCase();
  const language = ALIASES[name] ?? name;
  let html = hljs.getLanguage(language)
    ? hljs.highlight(code, { language, ignoreIllegals: true }).value
    : escapeHtml(code);
  if (SHELL_LANGUAGES.has(name)) html = colourShell(html);
  return splitHtmlLines(html.replace(/\s+$/, ""));
}
