import { useEffect, useState } from "react";
import { Choices, Widget } from "./Widget";

interface StackSlot {
  address: string;
  offset: string;
  name: string;
  role: "buffer" | "local" | "ebp" | "eip" | "shellcode";
  originalHex: string;
  originalAscii: string;
  currentHex: string;
  currentAscii: string;
  isOverwritten: boolean;
  isHijacked?: boolean;
  isShellcode?: boolean;
}

interface StepData {
  id: number;
  title: string;
  subtitle: string;
  summary: string;
  instruction: string;
  registers: {
    eip: string;
    esp: string;
    ebp: string;
    eax: string;
  };
  payloadBytes: string;
  status: "safe" | "warning" | "danger" | "pwned";
  slots: StackSlot[];
}

const STAGES: StepData[] = [
  {
    id: 1,
    title: "Stage 1: Normal Stack Frame (auth entry)",
    subtitle: "Clean memory layout inside auth() before password input",
    summary:
      "When auth() is called, the CPU allocates a 16-byte userpass buffer and pushes the saved frame pointer (EBP) and saved return address (EIP) onto the stack. Saved EIP points back to handle() at 0x080489b0.",
    instruction: 'auth("admin", password) initialized. Stack pointer ESP = 0xffffd610.',
    registers: {
      eip: "0x080488f2 (auth+0)",
      esp: "0xffffd610",
      ebp: "0xffffd628",
      eax: "0x00000000",
    },
    payloadBytes: "[ No Input Sent Yet ]",
    status: "safe",
    slots: [
      {
        address: "0xffffd630",
        offset: "+0x20 (32)",
        name: "Caller Stack (handle memory)",
        role: "local",
        originalHex: "0x00000000",
        originalAscii: "....",
        currentHex: "0x00000000",
        currentAscii: "....",
        isOverwritten: false,
      },
      {
        address: "0xffffd62c",
        offset: "+0x1c (28)",
        name: "Saved EIP (Return Address)",
        role: "eip",
        originalHex: "0x080489b0",
        originalAscii: "..^.",
        currentHex: "0x080489b0",
        currentAscii: "..^.",
        isOverwritten: false,
      },
      {
        address: "0xffffd628",
        offset: "+0x18 (24)",
        name: "Saved EBP (Frame Pointer)",
        role: "ebp",
        originalHex: "0xffffd648",
        originalAscii: "..H.",
        currentHex: "0xffffd648",
        currentAscii: "..H.",
        isOverwritten: false,
      },
      {
        address: "0xffffd624",
        offset: "+0x14 (20)",
        name: "char *response (Local Pointer)",
        role: "local",
        originalHex: "0x00000000",
        originalAscii: "....",
        currentHex: "0x00000000",
        currentAscii: "....",
        isOverwritten: false,
      },
      {
        address: "0xffffd620",
        offset: "+0x10 (16)",
        name: "userpass[12..15] (Buffer Tail)",
        role: "buffer",
        originalHex: "0x00000000",
        originalAscii: "....",
        currentHex: "0x00000000",
        currentAscii: "....",
        isOverwritten: false,
      },
      {
        address: "0xffffd61c",
        offset: "+0x0c (12)",
        name: "userpass[8..11]",
        role: "buffer",
        originalHex: "0x00000000",
        originalAscii: "....",
        currentHex: "0x00000000",
        currentAscii: "....",
        isOverwritten: false,
      },
      {
        address: "0xffffd618",
        offset: "+0x08 (8)",
        name: "userpass[4..7]",
        role: "buffer",
        originalHex: "0x00000000",
        originalAscii: "....",
        currentHex: "0x00000000",
        currentAscii: "....",
        isOverwritten: false,
      },
      {
        address: "0xffffd610",
        offset: "+0x00 (0)",
        name: "userpass[0..3] (Buffer Start - Leaked)",
        role: "buffer",
        originalHex: "0x00000000",
        originalAscii: "....",
        currentHex: "0x00000000",
        currentAscii: "....",
        isOverwritten: false,
      },
    ],
  },
  {
    id: 2,
    title: "Stage 2: Safe Password Input (15 bytes)",
    subtitle: "Sending valid length password '1974jailbreak!'",
    summary:
      "When a normal password is provided, strcpy() copies exactly 15 ASCII bytes plus a null terminator '\\0'. The input stays completely inside userpass[16]. Saved EBP and Saved EIP remain untouched, and the function returns normally.",
    instruction: 'strcpy(userpass, "1974jailbreak!") -> Stays within 16-byte boundary.',
    registers: {
      eip: "0x08048924 (auth+50)",
      esp: "0xffffd610",
      ebp: "0xffffd628",
      eax: "0x00000001",
    },
    payloadBytes: "PASS 1974jailbreak!\\0  (16 bytes total)",
    status: "safe",
    slots: [
      {
        address: "0xffffd630",
        offset: "+0x20 (32)",
        name: "Caller Stack (handle memory)",
        role: "local",
        originalHex: "0x00000000",
        originalAscii: "....",
        currentHex: "0x00000000",
        currentAscii: "....",
        isOverwritten: false,
      },
      {
        address: "0xffffd62c",
        offset: "+0x1c (28)",
        name: "Saved EIP (Return Address - SAFE)",
        role: "eip",
        originalHex: "0x080489b0",
        originalAscii: "..^.",
        currentHex: "0x080489b0",
        currentAscii: "..^.",
        isOverwritten: false,
      },
      {
        address: "0xffffd628",
        offset: "+0x18 (24)",
        name: "Saved EBP (Frame Pointer - SAFE)",
        role: "ebp",
        originalHex: "0xffffd648",
        originalAscii: "..H.",
        currentHex: "0xffffd648",
        currentAscii: "..H.",
        isOverwritten: false,
      },
      {
        address: "0xffffd624",
        offset: "+0x14 (20)",
        name: "char *response (Local Pointer)",
        role: "local",
        originalHex: "0x00000000",
        originalAscii: "....",
        currentHex: "0x00000000",
        currentAscii: "....",
        isOverwritten: false,
      },
      {
        address: "0xffffd620",
        offset: "+0x10 (16)",
        name: "userpass[12..15] (Tail)",
        role: "buffer",
        originalHex: "0x00000000",
        originalAscii: "....",
        currentHex: "0x00216b61",
        currentAscii: "ak!\\0",
        isOverwritten: true,
      },
      {
        address: "0xffffd61c",
        offset: "+0x0c (12)",
        name: "userpass[8..11]",
        role: "buffer",
        originalHex: "0x00000000",
        originalAscii: "....",
        currentHex: "0x6572626c",
        currentAscii: "lbre",
        isOverwritten: true,
      },
      {
        address: "0xffffd618",
        offset: "+0x08 (8)",
        name: "userpass[4..7]",
        role: "buffer",
        originalHex: "0x00000000",
        originalAscii: "....",
        currentHex: "0x69616a34",
        currentAscii: "4jai",
        isOverwritten: true,
      },
      {
        address: "0xffffd610",
        offset: "+0x00 (0)",
        name: "userpass[0..3] (Buffer Start)",
        role: "buffer",
        originalHex: "0x00000000",
        originalAscii: "....",
        currentHex: "0x34373931",
        currentAscii: "1974",
        isOverwritten: true,
      },
    ],
  },
  {
    id: 3,
    title: "Stage 3: 28-Byte Buffer Overflow (Padding)",
    subtitle: "Sending 28 bytes of 'A' (0x41) to smash through Saved EBP",
    summary:
      "Because strcpy() has no bounds check, sending 28 bytes overflows past userpass[16], smashes the response pointer (4 bytes), and completely overwrites Saved EBP (4 bytes). The next 4 bytes will overwrite Saved EIP.",
    instruction: "strcpy() writes 28 bytes of 0x41. Memory up to Saved EIP is flooded.",
    registers: {
      eip: "0x0804891a (strcpy finished)",
      esp: "0xffffd610",
      ebp: "0x41414141 (SMASHED)",
      eax: "0x00000000",
    },
    payloadBytes: "b'A' * 28  (28 bytes of padding: 16 buffer + 4 ptr + 4 EBP + 4 reach)",
    status: "warning",
    slots: [
      {
        address: "0xffffd630",
        offset: "+0x20 (32)",
        name: "Caller Stack (handle memory)",
        role: "local",
        originalHex: "0x00000000",
        originalAscii: "....",
        currentHex: "0x00000000",
        currentAscii: "....",
        isOverwritten: false,
      },
      {
        address: "0xffffd62c",
        offset: "+0x1c (28)",
        name: "Saved EIP (Targeted for Hijack!)",
        role: "eip",
        originalHex: "0x080489b0",
        originalAscii: "..^.",
        currentHex: "0x080489b0",
        currentAscii: "..^.",
        isOverwritten: false,
      },
      {
        address: "0xffffd628",
        offset: "+0x18 (24)",
        name: "Saved EBP (SMASHED)",
        role: "ebp",
        originalHex: "0xffffd648",
        originalAscii: "..H.",
        currentHex: "0x41414141",
        currentAscii: "AAAA",
        isOverwritten: true,
      },
      {
        address: "0xffffd624",
        offset: "+0x14 (20)",
        name: "char *response (SMASHED)",
        role: "local",
        originalHex: "0x00000000",
        originalAscii: "....",
        currentHex: "0x41414141",
        currentAscii: "AAAA",
        isOverwritten: true,
      },
      {
        address: "0xffffd620",
        offset: "+0x10 (16)",
        name: "userpass[12..15] (Overflowed)",
        role: "buffer",
        originalHex: "0x00000000",
        originalAscii: "....",
        currentHex: "0x41414141",
        currentAscii: "AAAA",
        isOverwritten: true,
      },
      {
        address: "0xffffd61c",
        offset: "+0x0c (12)",
        name: "userpass[8..11] (Overflowed)",
        role: "buffer",
        originalHex: "0x00000000",
        originalAscii: "....",
        currentHex: "0x41414141",
        currentAscii: "AAAA",
        isOverwritten: true,
      },
      {
        address: "0xffffd618",
        offset: "+0x08 (8)",
        name: "userpass[4..7] (Overflowed)",
        role: "buffer",
        originalHex: "0x00000000",
        originalAscii: "....",
        currentHex: "0x41414141",
        currentAscii: "AAAA",
        isOverwritten: true,
      },
      {
        address: "0xffffd610",
        offset: "+0x00 (0)",
        name: "userpass[0..3] (Buffer Start)",
        role: "buffer",
        originalHex: "0x00000000",
        originalAscii: "....",
        currentHex: "0x41414141",
        currentAscii: "AAAA",
        isOverwritten: true,
      },
    ],
  },
  {
    id: 4,
    title: "Stage 4: Hijacking Saved EIP (+4 bytes address)",
    subtitle: "Overwriting Saved EIP with 0xffffd630 (buffer_addr + 32)",
    summary:
      "We append p32(0xffffd630) directly at offset 28. The CPU now holds 0xffffd630 in Saved EIP. When auth() executes the 'ret' instruction, it will NOT return to handle() - it will jump directly to the stack address 0xffffd630!",
    instruction: "Saved EIP overwritten with 0xffffd630. ret instruction will jump to stack.",
    registers: {
      eip: "0xffffd630 (HIJACKED -> STACK)",
      esp: "0xffffd630",
      ebp: "0x41414141",
      eax: "0x00000000",
    },
    payloadBytes: "b'A' * 28 + p32(0xffffd630)  (32 bytes total)",
    status: "danger",
    slots: [
      {
        address: "0xffffd630",
        offset: "+0x20 (32)",
        name: "Jump Target on Stack (0xffffd630)",
        role: "shellcode",
        originalHex: "0x00000000",
        originalAscii: "....",
        currentHex: "0x00000000",
        currentAscii: "....",
        isOverwritten: false,
        isShellcode: true,
      },
      {
        address: "0xffffd62c",
        offset: "+0x1c (28)",
        name: "Saved EIP (HIJACKED -> 0xffffd630)",
        role: "eip",
        originalHex: "0x080489b0",
        originalAscii: "..^.",
        currentHex: "0xffffd630",
        currentAscii: "0...\\xd6\\xff",
        isOverwritten: true,
        isHijacked: true,
      },
      {
        address: "0xffffd628",
        offset: "+0x18 (24)",
        name: "Saved EBP (SMASHED)",
        role: "ebp",
        originalHex: "0xffffd648",
        originalAscii: "..H.",
        currentHex: "0x41414141",
        currentAscii: "AAAA",
        isOverwritten: true,
      },
      {
        address: "0xffffd624",
        offset: "+0x14 (20)",
        name: "char *response (SMASHED)",
        role: "local",
        originalHex: "0x00000000",
        originalAscii: "....",
        currentHex: "0x41414141",
        currentAscii: "AAAA",
        isOverwritten: true,
      },
      {
        address: "0xffffd620",
        offset: "+0x10 (16)",
        name: "userpass[12..15] (Overflowed)",
        role: "buffer",
        originalHex: "0x00000000",
        originalAscii: "....",
        currentHex: "0x41414141",
        currentAscii: "AAAA",
        isOverwritten: true,
      },
      {
        address: "0xffffd61c",
        offset: "+0x0c (12)",
        name: "userpass[8..11] (Overflowed)",
        role: "buffer",
        originalHex: "0x00000000",
        originalAscii: "....",
        currentHex: "0x41414141",
        currentAscii: "AAAA",
        isOverwritten: true,
      },
      {
        address: "0xffffd618",
        offset: "+0x08 (8)",
        name: "userpass[4..7] (Overflowed)",
        role: "buffer",
        originalHex: "0x00000000",
        originalAscii: "....",
        currentHex: "0x41414141",
        currentAscii: "AAAA",
        isOverwritten: true,
      },
      {
        address: "0xffffd610",
        offset: "+0x00 (0)",
        name: "userpass[0..3] (Buffer Start)",
        role: "buffer",
        originalHex: "0x00000000",
        originalAscii: "....",
        currentHex: "0x41414141",
        currentAscii: "AAAA",
        isOverwritten: true,
      },
    ],
  },
  {
    id: 5,
    title: "Stage 5: Shellcode Execution via -z execstack",
    subtitle: "CPU lands on 0xffffd630 and executes dup2(1,0) + execve('/bin//sh')",
    summary:
      "Because the binary was compiled with -z execstack, the stack is marked RWX (Executable). The CPU executes our 27-byte shellcode directly from memory, binds stdin to the network socket, spawns /bin/sh, and hands us a remote shell as nobody (UID 99)!",
    instruction: "EIP = 0xffffd630. Shellcode executes -> Interactive shell granted.",
    registers: {
      eip: "0xffffd630 (RUNNING SHELLCODE)",
      esp: "0xffffd620",
      ebp: "0x41414141",
      eax: "0x0000000b (sys_execve)",
    },
    payloadBytes: "b'A'*28 + p32(0xffffd630) + SHELLCODE  (59 bytes total)",
    status: "pwned",
    slots: [
      {
        address: "0xffffd630",
        offset: "+0x20 (32)",
        name: "Shellcode (dup2 + execve('/bin//sh'))",
        role: "shellcode",
        originalHex: "0x00000000",
        originalAscii: "....",
        currentHex: "0x583f6a (push 0x3f; pop eax...)",
        currentAscii: "j?Xj",
        isOverwritten: true,
        isShellcode: true,
      },
      {
        address: "0xffffd62c",
        offset: "+0x1c (28)",
        name: "Saved EIP (JUMPED -> 0xffffd630)",
        role: "eip",
        originalHex: "0x080489b0",
        originalAscii: "..^.",
        currentHex: "0xffffd630",
        currentAscii: "0...\\xd6\\xff",
        isOverwritten: true,
        isHijacked: true,
      },
      {
        address: "0xffffd628",
        offset: "+0x18 (24)",
        name: "Saved EBP (SMASHED)",
        role: "ebp",
        originalHex: "0xffffd648",
        originalAscii: "..H.",
        currentHex: "0x41414141",
        currentAscii: "AAAA",
        isOverwritten: true,
      },
      {
        address: "0xffffd624",
        offset: "+0x14 (20)",
        name: "char *response (SMASHED)",
        role: "local",
        originalHex: "0x00000000",
        originalAscii: "....",
        currentHex: "0x41414141",
        currentAscii: "AAAA",
        isOverwritten: true,
      },
      {
        address: "0xffffd620",
        offset: "+0x10 (16)",
        name: "userpass[12..15] (Overflowed)",
        role: "buffer",
        originalHex: "0x00000000",
        originalAscii: "....",
        currentHex: "0x41414141",
        currentAscii: "AAAA",
        isOverwritten: true,
      },
      {
        address: "0xffffd61c",
        offset: "+0x0c (12)",
        name: "userpass[8..11] (Overflowed)",
        role: "buffer",
        originalHex: "0x00000000",
        originalAscii: "....",
        currentHex: "0x41414141",
        currentAscii: "AAAA",
        isOverwritten: true,
      },
      {
        address: "0xffffd618",
        offset: "+0x08 (8)",
        name: "userpass[4..7] (Overflowed)",
        role: "buffer",
        originalHex: "0x00000000",
        originalAscii: "....",
        currentHex: "0x41414141",
        currentAscii: "AAAA",
        isOverwritten: true,
      },
      {
        address: "0xffffd610",
        offset: "+0x00 (0)",
        name: "userpass[0..3] (Buffer Start)",
        role: "buffer",
        originalHex: "0x00000000",
        originalAscii: "....",
        currentHex: "0x41414141",
        currentAscii: "AAAA",
        isOverwritten: true,
      },
    ],
  },
];

const CHOICES = STAGES.map((s, i) => [i, `Stage ${s.id}`] as const);

/** What happened to a part of the stack, in words as well as in colour. */
function change(slot: StackSlot): [string, string] {
  if (slot.isShellcode) return ["Shellcode", "bg-cyan-500/20"];
  if (slot.isHijacked) return ["Hijacked", "bg-red-500/30"];
  if (slot.isOverwritten) return ["Overwritten", "bg-red-500/15"];
  return ["", ""];
}

export function BufferOverflowVisualizer() {
  const [index, setIndex] = useState(0);
  const [playing, setPlaying] = useState(false);
  const stage = STAGES[index];
  const isLast = index === STAGES.length - 1;

  useEffect(() => {
    if (!playing) return;
    if (isLast) return setPlaying(false);
    const timer = setTimeout(() => setIndex(index + 1), 3000);
    return () => clearTimeout(timer);
  }, [playing, index, isLast]);

  const go = (to: number) => {
    setPlaying(false);
    setIndex(to);
  };

  return (
    <Widget
      title="The stack, before and after"
      note="auth() in jail.c, 32-bit x86, with a stack that can run code. Go through the five stages."
    >
      <div className="flex flex-wrap items-center gap-x-5 gap-y-3">
        <Choices label="Stage" options={CHOICES} value={index} onChange={go} />
        <button
          type="button"
          className="link"
          onClick={() => {
            if (isLast) setIndex(0);
            setPlaying(!playing);
          }}
        >
          {playing ? "Stop" : "Play all"}
        </button>
      </div>

      <div className="mt-6" aria-live="polite">
        <p className="font-display text-xl leading-snug">
          {stage.title.replace(/^Stage \d: /, "")}
        </p>
        <p className="mt-2 font-semibold leading-normal">{stage.subtitle}</p>
        <p className="mt-2 leading-normal">{stage.summary}</p>
      </div>

      <div className="mt-6 overflow-x-auto">
        <table className="w-full min-w-[34rem] text-left text-[0.9375rem]">
          <thead className="text-soft">
            <tr className="border-b border-line">
              {["Address", "What is there", "Value", "As text"].map((head) => (
                <th key={head} className="px-2 py-2 font-semibold">
                  {head}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {stage.slots.map((slot) => {
              const [word, colour] = change(slot);
              return (
                <tr key={slot.address} className={`border-b border-line align-top ${colour}`}>
                  <td className="px-2 py-2.5 font-mono text-sm leading-6">{slot.address}</td>
                  <td className="px-2 py-2.5 leading-6">
                    {slot.name}
                    {word && <span className="block text-sm font-semibold">{word}</span>}
                  </td>
                  <td className="px-2 py-2.5 font-mono text-sm font-semibold leading-6">
                    {slot.currentHex}
                  </td>
                  <td className="px-2 py-2.5 font-mono text-sm leading-6">{slot.currentAscii}</td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
      <p className="mt-2 text-[0.9375rem] text-soft">
        High addresses are at the top. The stack grows down.
      </p>

      <div className="on-ink mt-6 space-y-1.5 px-5 py-5 font-mono text-sm leading-6 [overflow-wrap:anywhere] md:px-6">
        {Object.entries(stage.registers).map(([name, value]) => (
          <p key={name}>
            <span className="text-soft">{name.toUpperCase()} </span>
            {value}
          </p>
        ))}
        <p className="pt-3">
          <span className="text-soft">PASS </span>
          <span className="text-amber-400">{stage.payloadBytes}</span>
        </p>
      </div>

      <div className="mt-5 flex flex-wrap gap-2">
        <button
          type="button"
          disabled={index === 0}
          onClick={() => go(index - 1)}
          className="pill pill-line disabled:opacity-40"
        >
          Back
        </button>
        <button
          type="button"
          disabled={isLast}
          onClick={() => go(index + 1)}
          className="pill pill-solid disabled:opacity-40"
        >
          Next stage
        </button>
      </div>
    </Widget>
  );
}
