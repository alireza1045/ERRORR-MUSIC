import { Asset } from "expo-asset";
import type { AudioSource } from "expo-audio";

const cache = new Map<string, Promise<AudioSource>>();

function uriOf(source: AudioSource): string | undefined {
  if (typeof source === "number") return Asset.fromModule(source).uri;
  if (typeof source === "string") return source;
  return source?.uri;
}

/**
 * In a browser a song can only be scrubbed when the server answers byte-range requests, and the preview's does not,
 * so the file is read into memory once and played from there.
 */
export function resolveAudio(source: AudioSource): Promise<AudioSource> {
  const uri = uriOf(source);
  if (!uri || uri.startsWith("blob:")) return Promise.resolve(source);
  let ready = cache.get(uri);
  if (!ready) {
    ready = fetch(uri)
      .then((response) => response.blob())
      .then((blob): AudioSource => ({ uri: URL.createObjectURL(blob) }))
      .catch((): AudioSource => source);
    cache.set(uri, ready);
  }
  return ready;
}
