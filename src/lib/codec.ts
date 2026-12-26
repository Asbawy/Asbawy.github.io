/** Turns text into bytes and back, always as UTF-8, so accents and emoji survive. */
export const toBytes = (text: string) => new TextEncoder().encode(text);

/** Null when the bytes are not text. */
export function toText(bytes: Uint8Array): string | null {
  try {
    return new TextDecoder("utf-8", { fatal: true }).decode(bytes);
  } catch {
    return null;
  }
}

export const bytesToBase64 = (bytes: Uint8Array) =>
  btoa(Array.from(bytes, (b) => String.fromCharCode(b)).join(""));

/** Reads normal and URL-safe Base64, with or without padding. Null when it is neither. */
export function base64ToBytes(text: string): Uint8Array | null {
  const clean = text.replace(/\s/g, "").replace(/-/g, "+").replace(/_/g, "/");
  if (!clean) return null;
  try {
    return Uint8Array.from(atob(clean), (c) => c.charCodeAt(0));
  } catch {
    return null;
  }
}

export const bytesToHex = (bytes: Uint8Array) =>
  Array.from(bytes, (b) => b.toString(16).padStart(2, "0")).join(" ");

/** Reads "41 42", "4142", "0x41 0x42" and "\x41\x42". */
export function hexToBytes(text: string): Uint8Array | null {
  const clean = text.replace(/0x|\\x|[\s,:]/gi, "");
  if (!clean || clean.length % 2 || /[^0-9a-f]/i.test(clean)) return null;
  return Uint8Array.from(clean.match(/../g) ?? [], (pair) => parseInt(pair, 16));
}

export const bytesToBinary = (bytes: Uint8Array) =>
  Array.from(bytes, (b) => b.toString(2).padStart(8, "0")).join(" ");

export const rot13 = (text: string) =>
  text.replace(/[a-z]/gi, (c) => {
    const start = c <= "Z" ? 65 : 97;
    return String.fromCharCode(((c.charCodeAt(0) - start + 13) % 26) + start);
  });

/** The form that `powershell -EncodedCommand` reads: Base64 over UTF-16LE. */
export function powershellEncode(script: string): string {
  const bytes = new Uint8Array(script.length * 2);
  for (let i = 0; i < script.length; i++) {
    const unit = script.charCodeAt(i);
    bytes[i * 2] = unit & 255;
    bytes[i * 2 + 1] = unit >> 8;
  }
  return bytesToBase64(bytes);
}
