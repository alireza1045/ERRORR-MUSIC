const ALPHABET = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/";
const TABLE = new Uint8Array(128);
for (let i = 0; i < ALPHABET.length; i++) TABLE[ALPHABET.charCodeAt(i)] = i;

/** Base64 to bytes; the phone has no dependable `atob`. */
export function decodeBase64(s: string): Uint8Array {
  const pad = s.endsWith("==") ? 2 : s.endsWith("=") ? 1 : 0;
  const out = new Uint8Array((s.length * 3) / 4 - pad);
  let o = 0;
  for (let i = 0; i < s.length; i += 4) {
    const n =
      (TABLE[s.charCodeAt(i)] << 18) |
      (TABLE[s.charCodeAt(i + 1)] << 12) |
      (TABLE[s.charCodeAt(i + 2)] << 6) |
      TABLE[s.charCodeAt(i + 3)];
    if (o < out.length) out[o++] = (n >> 16) & 255;
    if (o < out.length) out[o++] = (n >> 8) & 255;
    if (o < out.length) out[o++] = n & 255;
  }
  return out;
}
