import AsyncStorage from "@react-native-async-storage/async-storage";
import * as DocumentPicker from "expo-document-picker";
import { File, Paths } from "expo-file-system";
import { useSyncExternalStore } from "react";

import { deviceTracks, type Track } from "./catalog";

type Saved = { id: string; title: string; file: string };
const KEY = "errorr.library";
let saved: Saved[] = [];
let list: Track[] = [];
const listeners = new Set<() => void>();

function publish(next: Saved[]) {
  saved = next;
  list = next.map((s) => ({
    id: s.id,
    title: s.title,
    artistId: "device",
    duration: 0,
    art: "amber",
    audio: { uri: new File(Paths.document, s.file).uri },
  }));
  for (const track of list) deviceTracks.set(track.id, track);
  for (const notify of listeners) notify();
}

const ready = AsyncStorage.getItem(KEY)
  .then((raw) => {
    if (raw) publish(JSON.parse(raw) as Saved[]);
  })
  .catch(() => {});

/** Lets the person pick songs and keeps a copy of each inside the app. */
export async function addSongs() {
  await ready;
  const result = await DocumentPicker.getDocumentAsync({ type: "audio/*", multiple: true, copyToCacheDirectory: true });
  if (result.canceled) return;
  const added: Saved[] = [];
  for (const [i, asset] of result.assets.entries()) {
    const id = `device-${Date.now()}-${i}`;
    const file = `${id}${/\.\w+$/.exec(asset.name)?.[0] ?? ".mp3"}`;
    await new File(asset.uri).copy(new File(Paths.document, file));
    added.push({ id, title: asset.name.replace(/\.\w+$/, ""), file });
  }
  publish([...saved, ...added]);
  await AsyncStorage.setItem(KEY, JSON.stringify(saved));
}

export function useLibrary(): Track[] {
  return useSyncExternalStore(
    (notify) => {
      listeners.add(notify);
      return () => {
        listeners.delete(notify);
      };
    },
    () => list,
    () => list,
  );
}
