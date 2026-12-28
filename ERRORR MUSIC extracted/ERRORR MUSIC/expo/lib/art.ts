import { artData, type ArtId } from "./art-data";
import { decodeBase64 } from "./b64";

export { ART_SIZE, type ArtId } from "./art-data";

const cache = new Map<ArtId, Uint8Array>();

/** Brightness of a picture, one byte per cell, row by row. */
export function artBytes(id: ArtId): Uint8Array {
  let bytes = cache.get(id);
  if (!bytes) {
    bytes = decodeBase64(artData[id]);
    cache.set(id, bytes);
  }
  return bytes;
}
