import type { AudioSource } from "expo-audio";

/** What the player should load for a bundled song. On a phone the bundled file plays as it is. */
export function resolveAudio(source: AudioSource): Promise<AudioSource> {
  return Promise.resolve(source);
}
