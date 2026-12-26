import { useState } from "react";
import {
  base64ToBytes,
  bytesToBase64,
  bytesToBinary,
  bytesToHex,
  hexToBytes,
  rot13,
  toBytes,
  toText,
} from "@/lib/codec";
import { Results } from "./Results";
import { Samples, ToolSplit } from "./ToolSplit";

const SAMPLES = [
  { name: "SQL injection", value: "admin' OR '1'='1" },
  { name: "XSS", value: "<script>alert('XSS')</script>" },
  {
    name: "JWT",
    value:
      "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJzdWIiOiIxMzM3IiwibmFtZSI6IkFzYmF3eSIsInJvbGUiOiJhZG1pbiIsImV4cCI6MTc5ODc2MTYwMH0.signature_sample",
  },
];

/** Base64 or hex that decodes to readable text. Null for anything else. */
function readable(bytes: Uint8Array | null): string | null {
  const text = bytes && toText(bytes);
  // eslint-disable-next-line no-control-regex
  return text && !/[\u0000-\u0008\u000e-\u001f]/.test(text) ? text : null;
}

function urlDecode(text: string): string | null {
  try {
    const plain = decodeURIComponent(text);
    return plain === text ? null : plain;
  } catch {
    return null;
  }
}

type Token = { header: string; payload: string; algorithm: string; expires: Date | null };

function readToken(text: string): Token | null {
  const parts = text.trim().split(".");
  if (parts.length !== 3) return null;
  try {
    const [header, payload] = parts
      .slice(0, 2)
      .map((part) => JSON.parse(readable(base64ToBytes(part)) ?? "null"));
    if (typeof header?.alg !== "string" || !payload) return null;
    return {
      header: JSON.stringify(header, null, 2),
      payload: JSON.stringify(payload, null, 2),
      algorithm: header.alg,
      expires: typeof payload.exp === "number" ? new Date(payload.exp * 1000) : null,
    };
  } catch {
    return null;
  }
}

export function Encoder() {
  const [text, setText] = useState(SAMPLES[0].value);
  const bytes = toBytes(text);
  const token = readToken(text);
  const decoded = [
    { name: "From Base64", value: readable(base64ToBytes(text)) },
    { name: "From URL encoding", value: urlDecode(text) },
    { name: "From hex", value: readable(hexToBytes(text)) },
  ].filter((row): row is { name: string; value: string } => row.value !== null);

  return (
    <ToolSplit
      title="Encode and JWT"
      input={
        <>
          <label className="grid gap-2 font-semibold">
            Your text or token
            <textarea
              className="field resize-y [overflow-wrap:anywhere]"
              rows={6}
              value={text}
              onChange={(e) => setText(e.target.value)}
              autoComplete="off"
              spellCheck={false}
            />
          </label>
          <Samples samples={SAMPLES} onPick={setText} />
        </>
      }
    >
      {token && <TokenView token={token} />}
      {decoded.length > 0 && (
        <div className="mb-14">
          <h3 className="title-section mb-5">Decoded</h3>
          <Results rows={decoded} />
        </div>
      )}
      <h3 className="title-section mb-5">Encoded</h3>
      <Results
        rows={[
          { name: "Base64", value: bytesToBase64(bytes) },
          { name: "URL", value: encodeURIComponent(toText(bytes) ?? "") },
          { name: "Hex", value: bytesToHex(bytes) },
          { name: "Binary", value: bytesToBinary(bytes) },
          { name: "ROT13", value: rot13(text) },
        ]}
      />
    </ToolSplit>
  );
}

function TokenView({ token }: { token: Token }) {
  const none = token.algorithm.toLowerCase() === "none";
  const facts = [
    none
      ? "Not signed. A server that accepts it lets anyone in."
      : `Signed with ${token.algorithm}.`,
    token.expires && !Number.isNaN(token.expires.getTime())
      ? `Expires ${token.expires.toISOString().replace("T", " ").slice(0, 16)} UTC.`
      : "It never expires.",
  ];
  return (
    <div className="mb-14">
      <h3 className="title-section">This is a JSON Web Token</h3>
      <p className={`mt-3 ${none ? "font-semibold text-link" : "text-soft"}`}>{facts.join(" ")}</p>
      <div className="mt-5 grid gap-5 sm:grid-cols-2">
        {(["header", "payload"] as const).map((part) => (
          <div key={part} className="min-w-0">
            <h4 className="font-semibold">{part === "header" ? "Header" : "Payload"}</h4>
            <pre
              tabIndex={0}
              aria-label={part}
              className="on-ink mt-2 max-h-72 overflow-auto p-5 text-sm leading-relaxed"
            >
              <code>{token[part]}</code>
            </pre>
          </div>
        ))}
      </div>
    </div>
  );
}
