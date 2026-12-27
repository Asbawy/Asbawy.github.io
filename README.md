<div align="center">

# 𓁹 ASBAWY'S SECURITY RESEARCH & KNOWLEDGE VAULT

**Vulnerability research, CTF writeups and red team cheatsheets by a cybersecurity engineer and penetration tester in Dubai.**

### [asbawy.com](https://asbawy.com)

[![TanStack Start](https://img.shields.io/badge/TanStack%20Start-Static%20site-059669?style=for-the-badge&logo=react&logoColor=white)](https://tanstack.com/start)
[![React 19](https://img.shields.io/badge/React-19-61DAFB?style=for-the-badge&logo=react&logoColor=black)](https://react.dev)
[![Vite](https://img.shields.io/badge/Vite-8-646CFF?style=for-the-badge&logo=vite&logoColor=white)](https://vite.dev)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-4-38BDF8?style=for-the-badge&logo=tailwind-css&logoColor=white)](https://tailwindcss.com)

<picture>
  <source media="(prefers-color-scheme: dark)" srcset=".github/preview-night.jpg" />
  <img src=".github/preview-day.jpg" alt="The blog: painted museum walls with a 3D sculpture on a pedestal for every article" />
</picture>

---

_"Take time to learn. Take more time to practice. Open your mind and your imagination - this is true power."_

</div>

---

## The Site

The blog is a small museum. Every article has its own painted wall and its own sculpture, and the lights go down in night mode.

| Page                                         | What is there                                                                          |
| :------------------------------------------- | :------------------------------------------------------------------------------------- |
| [Research](https://asbawy.com/logs)          | 13 posts about vulnerabilities, exploits, forensics and threat intel                   |
| [Writeups](https://asbawy.com/writeups)      | 25 Hack The Box and TryHackMe labs, each with a short summary of the attack at the top |
| [Cheatsheets](https://asbawy.com/cheatsheet) | 7 lists of commands, ready to copy                                                     |
| [Tools](https://asbawy.com/tools)            | Reverse shells, encoding and JWT, hash identifier and subnets, all in your browser     |
| [Stats](https://asbawy.com/stats)            | The blog in numbers                                                                    |
| [About](https://asbawy.com/about)            | Who writes this                                                                        |

Press `Ctrl K` (or `⌘ K`) on any page to search. There is also an [RSS feed](https://asbawy.com/feed.xml).

---

## The Hacker's Manifesto: Beyond Copy-Pasting Flags

In the world of offensive security, HackTheBox, and TryHackMe, it is dangerously easy to fall into the **"CTF Fast-Food Trap."** Many beginners race through platforms, copying and pasting commands from writeups or automated tools just to grab `user.txt` and `root.txt` as fast as possible.

**That is not hacking. That is clerical work.**

Real security research, red teaming, and exploit development do not have predefined flags, hints, or step-by-step walkthroughs. Here is the mindset and discipline required to master the craft:

```
  ┌────────────────────────────────────────────────────────────────────────┐
  │                   THE CYCLE OF REAL MASTERY                            │
  │                                                                        │
  │  [01. OBSERVE] ──► [02. DECONSTRUCT] ──► [03. IMAGINE] ──► [04. BUILD] │
  │        ▲                                                         │     │
  │        └─────────────────────────────────────────────────────────┘     │
  └────────────────────────────────────────────────────────────────────────┘
```

### 1. Stop Copy-Pasting Flags - Own the Root Cause

- **A flag is just a string; understanding is permanent.** When you compromise a machine or solve a challenge, do not immediately move on.
- Ask yourself:
  - _Why did this vulnerability exist in the first place?_
  - _How would a developer or systems engineer patch this flaw?_
  - _How would a Blue Team / SOC analyst detect my attack in memory, logs, or network PCAPs?_
  - _Can I replicate this attack using manual requests or custom code instead of automated scripts?_

### 2. Take Time to Learn, Take More Time to Practice

- **Theory without execution is fragile.** Reading about Active Directory Kerberos delegation or heap overflows will only take you so far.
- Spend **20% of your time studying concepts** and **80% of your time in the trenches**: debugging binaries in GDB/WinDbg, inspecting raw network packets in Wireshark, reading source code, and configuring vulnerable environments from scratch.
- Treat every lab machine as an enterprise infrastructure. Enumerate thoroughly, map relationships, and understand the ecosystem.

### 3. Open Your Mind & Your Imagination - This is True Power

- Top-tier security researchers and red teamers do not just run scanners - they **imagine possibilities**.
- **Imagination** allows you to see how a seemingly benign feature (such as an unvalidated redirect, an exposed LDAP attribute, or an orphan COM object) can be chained with a secondary misconfiguration to achieve domain dominance.
- Never stop questioning assumptions: _"What happens if I send negative integers? What if this certificate template is requested by a machine account? What if I replace this DLL during service startup?"_

### 4. Build Tools, Don't Just Consume Them

- When you encounter a complex exploitation path, automate it yourself.
- Writing your own tools in **Go, Python, Rust, or C/Assembly** forces you to understand protocols, headers, memory layouts, and data structures at the byte level.
- **You control the code, or the code controls you.**

---

## All Articles

### Security Research

In-depth technical deep-dives into vulnerability research, exploit development, Active Directory abuse, and forensics.

| Post / Article Title                                                                                                               | Category       | Description                                                                                                                                                             |
| :--------------------------------------------------------------------------------------------------------------------------------- | :------------- | :---------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **[The Twenty-Minute Billionaire: Inside the $6.36 Billion Binance Heist](https://asbawy.com/logs/october-2026-binance-heist)**    | `Threat Intel` | Threat intelligence reconstruction of the Oct 29, 2026 Binance breach: signing-service abuse, 50-nonce EIP-7702 hijack, TraderTraitor attribution, and the freeze race. |
| **[NGINX Rift (CVE-2026-42945): The 18-Year-Old RCE Hiding in Plain Sight](https://asbawy.com/logs/cve-2026-42945-nginx-rift)**    | `Web`          | Critical heap buffer overflow in `ngx_http_rewrite_module` (CVSS 9.2) - unauthenticated RCE via a single crafted request.                                               |
| **[CertiGhost (CVE-2026-54121): AD CS Low-Priv to DC Impersonation](https://asbawy.com/logs/certighost-cve-2026-54121)**           | `Windows`      | AD CS chase fallback flaw enabling low-privileged Domain Users to forge Domain Controller certificates and escalate to DCSync.                                          |
| **[BadSuccessor: dMSA Privilege Escalation in Windows Server 2025](https://asbawy.com/logs/badsuccessor)**                         | `Windows`      | Technical breakdown of dMSA migration mechanics in Windows Server 2025 and vectors for full domain compromise.                                                          |
| **[Hijacking Grammarly Desktop: Silent Code Execution via Missing DLL](https://asbawy.com/logs/grammarly-dll-hijacking-blog)**     | `Windows`      | Exploiting user-writable application folder DLL loading in Grammarly Desktop for silent code execution and persistence.                                                 |
| **[Battlefield Forensics: Anatomy of the IDF's Captured "Olar" Secure Smartphone](https://asbawy.com/logs/olar-device-forensics)** | `Forensics`    | What a captured military phone shows: its hardware, the MDM kiosk lockdown, the ORION C4I software, and what losing it means for OPSEC.                                 |
| **[Source Code Review: Unearthing Critical Flaws in PHP](https://asbawy.com/logs/php-code-review)**                                | `Web`          | Practical guide to auditing PHP codebases - identifying type juggling, deserialization, and logic bugs to construct functional exploits.                                |
| **[The Art of Data Exfiltration: DNS, ICMP, and HTTPS Tunneling](https://asbawy.com/logs/data-exfiltration-guide)**                | `Network`      | Red-team exfiltration playbook covering Iodine IP-over-DNS, Neo-reGeorg HTTP tunneling, ICMP payloads, OPSEC, and detection.                                            |
| **[Practical Wireless Exploitation for Red Teams](https://asbawy.com/logs/practical-wireless-exploitation-for-red-teams)**         | `Network`      | Advanced wireless ops covering enterprise Wi-Fi infiltration, BLE MITM, RFID cloning, and IoT device vulnerabilities.                                                   |
| **[A Technical Dive into 5G Hacking](https://asbawy.com/logs/5G-hacking)**                                                         | `Telecom`      | A complete technical breakdown of 5G Standalone (SA) vulnerabilities, covering RAN hardware exploitation, SBI web vulnerability chains, and Kubernetes CNF compromise.  |
| **[Shellcode 101: From Assembly to AV Evasion](https://asbawy.com/logs/shellcode101)**                                             | `Windows`      | Custom x64 assembly shellcode construction, PEB resolution, API hashing, null byte elimination, and EDR bypass techniques.                                              |
| **[Legacy Lethality: Weaponizing OLE & VBA Macros in the GenAI Era](https://asbawy.com/logs/weaponizing-ole-vba-macros)**          | `Windows`      | Modern VBA macro weaponization, AMSI bypasses, direct syscalls from VBA, XLM abuse, and CVE-2026-21509 kill-bit bypass.                                                 |
| **[CVE-2021-43798 Grafana Directory Traversal Deep Dive](https://asbawy.com/logs/cve-2021-43798-grafana-directory-traversal)**     | `Web`          | Deep dive into unauthenticated Grafana 8.x plugin directory traversal, URL normalization pitfalls, loot targets, and GrafTraverse automation.                           |

---

### CTF & Machine Writeups

Structured, analytical writeups focusing on methodology, enumeration, vulnerability identification, and custom exploitation scripts.

#### Hack The Box

| Machine / Challenge                                                      | Difficulty  |   Type    | Key Topics & Vectors                                                                                                                                                                                                                                               |
| :----------------------------------------------------------------------- | :---------: | :-------: | :----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **[Active](https://asbawy.com/writeups/htb-active)**                     |   `Easy`    |  Machine  | Anonymous SMB Replication share access, GPP MS14-025 cpassword decryption, pharaohound AD graph analysis, Administrator Kerberoasting & hashcat cracking, and SYSTEM shell via impacket-psexec.                                                                    |
| **[Busqueda](https://asbawy.com/writeups/htb-busqueda)**                 |   `Easy`    |  Machine  | Searchor 2.4.0 eval() injection RCE, .git/config credential harvesting, SSH password reuse, and sudo relative-path script hijacking. [[Auto-Solve Script]](./autosolve/htb_busqueda_solve.py)                                                                      |
| **[Curveware](https://asbawy.com/writeups/htb-curveware)**               |   `Hard`    | Challenge | Reverse engineering Windows ransomware, ECDSA partial nonce leakage (40-bit LSB), and LLL lattice reduction on HNP for AES key recovery.                                                                                                                           |
| **[Forest](https://asbawy.com/writeups/htb-forest)**                     |   `Easy`    |  Machine  | AS-REP Roasting, nested group ACL abuse (Account Operators → Exchange Windows Permissions), WriteDacl on domain object, and DCSync.                                                                                                                                |
| **[Ghostlink](https://asbawy.com/writeups/htb-ghostlink)**               |   `Hard`    |  Machine  | Anonymous MQTT leak, healthcheck NTLM coercion & custom relay bridge, double URL-encoded traversal, KeePass extraction, Gogs CVE-2025-8110 symlink RCE, and ADCS ESC11. [[Exploit Toolkit]](./autosolve/Ghostlink_scripts/)                                        |
| **[Headless](https://asbawy.com/writeups/htb-headless)**                 |   `Easy`    |  Machine  | Blind XSS in User-Agent header, cookie exfiltration, reporting feature command injection, and PAM backdoor via relative PATH hijack in sudo script.                                                                                                                |
| **[Hexecution](https://asbawy.com/writeups/htb-hexecution)**             |   `Hard`    | Challenge | Reversing kitchen-themed custom VM ('cook') on Linux, custom assembly opcodes ('recipe.asm'), and 2-stage permutation algebraic inversion. [[Auto-Solve Script]](./autosolve/htb_hexecution_solve.py)                                                              |
| **[Jail](https://asbawy.com/writeups/htb-jail)**                         |  `Insane`   |  Machine  | 32-bit stack buffer overflow with DEBUG pointer leak & custom 27-byte dup2+execve shellcode, NFS `no_all_squash` SUID binary, sudo rvim Python sandbox escape, Atbash cipher, and RSA Wiener attack on 512-bit key. [[Exploit Toolkit]](./autosolve/Jail_scripts/) |
| **[Neural Detonator](https://asbawy.com/writeups/htb-neural-detonator)** |   `Hard`    | Challenge | Reversing malicious Keras model ('mlcious.keras'), extracting embedded Lambda Python bytecode, SHA-1 weight seed XOR key derivation, and Dense bias steganography. [[Auto-Solve Script]](./autosolve/htb_neural_detonator_solve.py)                                |
| **[Nexus](https://asbawy.com/writeups/htb-nexus)**                       |   `Easy`    |  Machine  | Git history DB credential leak, Krayin CRM TinyMCE file upload RCE, .env password harvest, SSH reuse, and root gitea-template-sync timer traversal via git '..' tree objects. [[Auto-Solve Script]](./autosolve/htb_nexus_solve.py)                                |
| **[Sauna](https://asbawy.com/writeups/htb-sauna)**                       |   `Easy`    |  Machine  | AS-REP Roasting, WinRM registry enumeration, AutoLogon credentials, and DCSync via overprivileged service account.                                                                                                                                                 |
| **[SpookyPass](https://asbawy.com/writeups/htb-spooky-pass)**            | `Very Easy` | Challenge | Static binary analysis, hardcoded password string extraction, and C decompiler tracing using Ghidra.                                                                                                                                                               |
| **[WhiteRabbit](https://asbawy.com/writeups/htb-whiterabbit)**           |  `Insane`   |  Machine  | Uptime Kuma subdomain leak, WikiJS n8n workflow HMAC secret & SQLi, error-based SQLi command log dump, 7z hashcat cracking, sudo-restic host SSH key extraction, and glibc PRNG millisecond timestamp seed recovery.                                               |

#### TryHackMe

| Machine / Challenge                                                       | Difficulty |   Type    | Key Topics & Vectors                                                                                                                                                                                                                                                        |
| :------------------------------------------------------------------------ | :--------: | :-------: | :-------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **[Clocky](https://asbawy.com/writeups/thm-clocky)**                      |  `Medium`  |  Machine  | Exposed zip source code recovery, predictable SHA-1 timestamp password-reset token forgery, SSRF open redirect bypass, and MySQL hash cracking to root.                                                                                                                     |
| **[Complimentary](https://asbawy.com/writeups/thm-complimentary)**        |   `Easy`   |  Machine  | AWS Cognito Identity Pools, overprivileged unauthenticated IAM roles, and guest credential DynamoDB data exfiltration. [[Auto-Exploit Script]](./autosolve/thm_complimentary_exploit.sh)                                                                                    |
| **[Contrabando](https://asbawy.com/writeups/thm-contrabando)**            |   `Hard`   |  Machine  | Apache mod_proxy HTTP Request Smuggling (CVE-2023-25690), PHP backend command injection, Docker bridge pivot, Flask SSRF to SSTI, bash glob oracle (/usr/bin/vault), and Python 2 input() eval RCE.                                                                         |
| **[El Bandito](https://asbawy.com/writeups/thm-elbandito)**               |   `Hard`   |  Machine  | WebSocket Request Smuggling via SSRF to access restricted Spring Boot Actuators and chat application manipulation.                                                                                                                                                          |
| **[Extract](https://asbawy.com/writeups/thm-extract)**                    |   `Hard`   |  Machine  | SSRF escalated to internal service interaction via Gopher, Next.js middleware authentication bypass, and PHP object serialization for 2FA bypass.                                                                                                                           |
| **[Hammer](https://asbawy.com/writeups/thm-hammer)**                      |  `Medium`  |  Machine  | Open log email leak, 4-digit recovery-code brute forcing, and HS256 JWT forgery for remote command execution on custom port-1337 web app.                                                                                                                                   |
| **[Include](https://asbawy.com/writeups/thm-include)**                    |  `Medium`  |  Machine  | BOPLA admin privilege escalation on Node.js, SSRF via admin settings to leak internal credentials, LFI on System Monitoring Portal, and SSH brute-forcing.                                                                                                                  |
| **[Ledger](https://asbawy.com/writeups/thm-ledger)**                      |  `Medium`  |  Machine  | Anonymous LDAP leak, AD forest mapping & ESC1 analysis via pharaohound, PKINIT KDC error navigation, and RBCD Domain Admin compromise.                                                                                                                                      |
| **[Packed Light](https://asbawy.com/writeups/thm-packed-light)**          |   `Easy`   | Challenge | HTTP C2 traffic PCAP analysis, Python keylogger staging extraction, XOR cryptanalysis, and exfiltrated cookie decryption. [[Auto-Solve Script]](./autosolve/thm_packed_light_solve.py)                                                                                      |
| **[Python Playground](https://asbawy.com/writeups/thm-pythonplayground)** |   `Hard`   |  Machine  | Client-side double base-26 backdoor decoding, `__import__` substring blacklist bypass, Docker container root RCE, SSH password reuse, and pure-Python Baron Samedit (CVE-2021-3156) heap overflow to root. [[Auto-Solve Script]](./autosolve/thm_pythonplayground_solve.py) |
| **[Temple](https://asbawy.com/writeups/thm-temple)**                      |  `Medium`  |  Machine  | Recursive directory enumeration, character-filtered Jinja2 SSTI bypass via cycler globals for bill RCE, and root privilege escalation via world-writable auto-reloading Logstash pipeline.                                                                                  |
| **[Uranium](https://asbawy.com/writeups/thm-uranium)**                    |   `Hard`   |  Machine  | OSINT phishing payload delivered via SMTP to a per-minute `ripmime` cron job, PCAP chat credential recovery, chatbot social engineering pivot to `kral4`, SUID `dd` as `web`, and abusing a root integrity watcher for SUID `nano`.                                        |

---

### Automated Solve Scripts

Scripts that solve a lab from start to finish. [`autosolve/README.md`](./autosolve/README.md) explains what each one does and how to run it.

| Lab                            | Script                                                                       |
| :----------------------------- | :--------------------------------------------------------------------------- |
| Hack The Box, Busqueda         | [`htb_busqueda_solve.py`](./autosolve/htb_busqueda_solve.py)                 |
| Hack The Box, Ghostlink        | [`Ghostlink_scripts/`](./autosolve/Ghostlink_scripts/)                       |
| Hack The Box, Hexecution       | [`htb_hexecution_solve.py`](./autosolve/htb_hexecution_solve.py)             |
| Hack The Box, Jail             | [`Jail_scripts/`](./autosolve/Jail_scripts/)                                 |
| Hack The Box, Neural Detonator | [`htb_neural_detonator_solve.py`](./autosolve/htb_neural_detonator_solve.py) |
| Hack The Box, Nexus            | [`htb_nexus_solve.py`](./autosolve/htb_nexus_solve.py)                       |
| TryHackMe, Complimentary       | [`thm_complimentary_exploit.sh`](./autosolve/thm_complimentary_exploit.sh)   |
| TryHackMe, Packed Light        | [`thm_packed_light_solve.py`](./autosolve/thm_packed_light_solve.py)         |
| TryHackMe, Python Playground   | [`thm_pythonplayground_solve.py`](./autosolve/thm_pythonplayground_solve.py) |

---

### Red Team & Offensive Cheatsheets

High-signal, actionable references structured for rapid deployment during engagements.

- **[Active Directory Comprehensive Cheatsheet](https://asbawy.com/cheatsheet/active-directory)**
  - Full attack lifecycle: External/internal recon, password spraying, network poisoning, BloodHound/Pharaohound mapping, Kerberoasting, AS-REP Roasting, NTLM Relaying, AD CS (Certified Pre-Owned), DCSync, GPO exploitation, and domain persistence.
- **[Linux Privilege Escalation - Enumeration](https://asbawy.com/cheatsheet/linux/privesc-enumeration)**
  - Copy-paste-ready enumeration commands covering SUID/SGID binaries, cron jobs, writable system paths, kernel exploits, capabilities, and NFS root squashing.
- **[Linux Privilege Escalation - Exploitation](https://asbawy.com/cheatsheet/linux/privesc-exploitation)**
  - Step-by-step kill chains for sudo abuse, SUID/capabilities, PATH hijacking, cron exploitation, NFS `no_root_squash`, and runtime process hunting with `pspy`.
- **[Linux Shell Upgrades](https://asbawy.com/cheatsheet/linux/Shell_Upgrades)**
  - Upgrading basic reverse shells to fully interactive TTYs using Penelope, `python/pty`, `socat`, `stty raw -echo`, and SSH tunneling.
- **[MSFvenom Payload Cheat Sheet](https://asbawy.com/cheatsheet/Tools/MSFvenom)**
  - Payload generation across Windows, Linux, macOS, Web, and Mobile - staged vs. stageless selection, encoding, encryption, bad-character handling, template injection, and handlers.
- **[NetExec Cheat Sheet](https://asbawy.com/cheatsheet/Tools/NetExec)**
  - Commands for SMB, LDAP, WinRM, MSSQL, RDP and SSH: safe password spraying, credential dumping, BloodHound collection, and what defenders see.
- **[File Transfer Techniques](https://asbawy.com/cheatsheet/Tools/file-transfer-techniques)**
  - Living-off-the-land techniques for moving tools and exfiltrating loot across Linux & Windows using HTTP/S, SMB, FTP, SCP, Netcat, PowerShell, `certutil`, and `bitsadmin`.

---

### Custom Open-Source Tools

Locally built offensive tooling designed for speed, accuracy, and operational security.

| Tool Name                                                                                                    | Language | Description & GitHub Repository                                                                                                                                      |
| :----------------------------------------------------------------------------------------------------------- | :------: | :------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **[pharaohound](https://github.com/Asbawy/pharaohound)**                                                     | `Python` | Lightweight, CLI-first Active Directory & Azure analysis engine that stream-parses raw BloodHound JSON data to map attack paths and generate exploitation commands.  |
| **[dedjs](https://github.com/Asbawy/dedjs)**                                                                 | `Python` | Context-aware JavaScript static analysis tool for bug bounty and pentesting - correlating user-controlled sources with dangerous sinks to eliminate false positives. |
| **[dedjwt](https://github.com/Asbawy/dedjwt)**                                                               | `Python` | High-performance Python tool designed for rapid JWT token secret brute-forcing and token tampering.                                                                  |
| **[NFR](https://github.com/Asbawy/NFR)**                                                                     | `Python` | Multithreaded race condition testing automation for identifying concurrency vulnerabilities in web APIs.                                                             |
| **[GrafTraverse-CVE-2021-43798](https://github.com/Asbawy/GrafTraverse-CVE-2021-43798)**                     | `Python` | Automated exploitation framework for Grafana directory traversal (CVE-2021-43798) with custom file extraction payloads.                                              |
| **[Automation-for-Juniper-cve-2023-36845](https://github.com/Asbawy/Automation-for-Juniper-cve-2023-36845)** | `Shell`  | Streamlined Bash automation script for detecting and exploiting Juniper Junos OS CVE-2023-36845.                                                                     |

---

## Run It on Your Computer

This project uses [Bun](https://bun.sh/). The exact package versions are in `bun.lock`.

```bash
git clone https://github.com/Asbawy/Asbawy.github.io.git
cd Asbawy.github.io
bun install
bun run dev
```

Then open `http://localhost:5173`. The page updates by itself when you save a file. `npm install` and `npm run dev` work too, but do not commit the `package-lock.json` they make.

### Build and Check

```bash
bun run lint      # code style and common mistakes
bun run types     # TypeScript
bun run build     # sitemap, RSS feed, share images, then every page as HTML
bun run check     # dead links, missing pictures, crashed parts and bad page heads
bun run preview   # opens the finished site on your computer
```

GitHub runs the same checks before each deploy of the `main` branch. If one fails, the live site stays as it is.

### Where Things Are

| Folder                  | What is inside                                                           |
| :---------------------- | :----------------------------------------------------------------------- |
| `src/data`              | The articles, in `posts`, `writeups` and `cheatsheets`                   |
| `src/routes`            | One file per kind of page                                                |
| `src/components/museum` | The theme: walls, header, search, article layout and browser tools       |
| `src/components/cyber`  | Interactive parts inside articles, such as terminals and simulators      |
| `src/styles.css`        | Colours for day and night, type sizes and shared styles                  |
| `build`                 | Reads the top block of an article, counts reading time, colours code     |
| `scripts`               | Share images, sitemap, RSS feed, the site check and the sculpture studio |
| `public/images`         | Article images, and the wall pictures in `museum`                        |
| `autosolve`             | The scripts that solve labs                                              |

---

## Add an Article

1. Create an `.mdx` file in `src/data/posts`, `src/data/writeups` or `src/data/cheatsheets`. Copy the top block from another article in the same folder.
2. Fill in the top block:

   | Field                   | What it is for                                                                       |
   | :---------------------- | :----------------------------------------------------------------------------------- |
   | `title`, `date`, `tags` | The basics. Set `updated` when you change an old article                             |
   | `description`           | For Google and link previews, 120 to 155 characters                                  |
   | `shortTitle`            | One to four words, for the big title on the wall. A writeup uses the name of the lab |
   | `summary`               | One or two plain sentences, for the wall, the lists and the share image              |
   | `art`                   | The sculpture. All names are in `scripts/sculptures/scenes.js`                       |
   | `paint`                 | The wall colour in that picture: `red`, `green`, `blue`, `ochre`, `pink` or `teal`   |
   | `steps`                 | Writeups only: the attack in three or four short steps                               |
   | `label`                 | Research only: the lines on the white wall label                                     |

3. Save images as `.webp` in `public/images/<article-name>/`, at most 200 KB each.
4. For a lab writeup, check that the lab is retired and put each flag in `<SpoilerFlag label="User flag" flag="..." />`. It stays closed until the reader opens it.
5. Run `bun run build` and `bun run check`.

Reading time, the sitemap, the RSS feed and the share image are made for you.

## Add a Sculpture

The sculptures are 3D models written in code. You need Google Chrome and `ffmpeg` to draw them.

1. Add the model to `scripts/sculptures/labs.js` (writeups and cheatsheets) or `sculptures.js` (everything else).
2. Give it a wall colour in `scenes.js`. A new one for an article goes in `LABS`.
3. Look at a quick draft until you like it, then draw the real pictures. This example uses the hammer:

   ```bash
   node scripts/sculptures/render.mjs --check
   node scripts/sculptures/render.mjs --draft --out drafts hammerwide hammertall
   node scripts/sculptures/render.mjs hammerwide hammertall
   ```

`--check` tests that no model is cut off. The last command saves the day and night pictures in `public/images/museum`, and a copy for the share image in `scripts/share-walls`.

---

## License

The code and scripts are free to use under the [MIT License](./LICENSE). The articles and images are © Mohammed Elkasabi. You may quote them with a link to the source.
