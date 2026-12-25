import { decodeBase64 } from "./b64";
import { ENVELOPE_FPS, envelopeData } from "./envelopes";

export { ENVELOPE_FPS };

/** Energy of a track over time (0–255 each, `ENVELOPE_FPS` values per second): kick and bass, melody and voice, hats and air. */
export type Levels = { bass: number[]; mid: number[]; high: number[] };

export const silence: Levels = { bass: [], mid: [], high: [] };
const cache = new Map<string, Levels>();

export function levelsFor(trackId: string): Levels {
  let levels = cache.get(trackId);
  if (!levels) {
    const data = envelopeData[trackId];
    levels = data
      ? {
          bass: Array.from(decodeBase64(data.bass)),
          mid: Array.from(decodeBase64(data.mid)),
          high: Array.from(decodeBase64(data.high)),
        }
      : silence;
    cache.set(trackId, levels);
  }
  return levels;
}

/** Level (0–1) of one band at `seconds`. */
export function levelAt(env: readonly number[], seconds: number): number {
  "worklet";
  const i = Math.floor(seconds * ENVELOPE_FPS);
  if (i < 0 || i >= env.length) return 0;
  return env[i] / 255;
}
