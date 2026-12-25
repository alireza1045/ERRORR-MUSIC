import type { AudioSource } from "expo-audio";

import type { ArtId } from "./art";

export type Artist = { id: string; name: string; style: string; art: ArtId };
export type Track = {
  id: string;
  title: string;
  artistId: string;
  /** Seconds. */
  duration: number;
  art: ArtId;
  audio: AudioSource;
};

// Sample catalogue: the artists are invented and the music was made for this app.
export const artists: Artist[] = [
  { id: "kernel", name: "KERNEL PANIC", style: "Techno and trip-hop", art: "kernel" },
  { id: "mira", name: "Mira Vasht", style: "Synthwave pop", art: "mira" },
  { id: "saints", name: "Static Saints", style: "Drum and bass", art: "saints" },
];

export const tracks: Track[] = [
  { id: "null_pointer", title: "Null Pointer", artistId: "kernel", duration: 114, art: "null", audio: require("../assets/audio/null_pointer.mp3") },
  { id: "amber_phosphor", title: "Amber Spark", artistId: "mira", duration: 150, art: "amber", audio: require("../assets/audio/amber_phosphor.mp3") },
  { id: "heartbeats_404", title: "404 Heartbeats", artistId: "saints", duration: 120, art: "e404", audio: require("../assets/audio/heartbeats_404.mp3") },
  { id: "segfault_lullaby", title: "Segfault Lullaby", artistId: "kernel", duration: 119, art: "lullaby", audio: require("../assets/audio/segfault_lullaby.mp3") },
];

export const featuredArtistId = "kernel";

/** Songs the person added from the phone; filled by lib/library. */
export const deviceTracks = new Map<string, Track>();
const deviceArtist: Artist = { id: "device", name: "My phone", style: "", art: "amber" };

export function trackById(id: string | undefined): Track | undefined {
  return tracks.find((t) => t.id === id) ?? deviceTracks.get(id ?? "");
}

export function artistById(id: string | undefined): Artist | undefined {
  return id === deviceArtist.id ? deviceArtist : artists.find((a) => a.id === id);
}

export function tracksByArtist(artistId: string): Track[] {
  return tracks.filter((t) => t.artistId === artistId);
}

/** Dot-printed stills of each picture: `s` for rows, `l` for cards. */
export const thumbs: Record<ArtId, { s: number; l: number }> = {
  kernel: { s: require("../assets/thumbs/kernel_s.png"), l: require("../assets/thumbs/kernel_l.png") },
  mira: { s: require("../assets/thumbs/mira_s.png"), l: require("../assets/thumbs/mira_l.png") },
  saints: { s: require("../assets/thumbs/saints_s.png"), l: require("../assets/thumbs/saints_l.png") },
  null: { s: require("../assets/thumbs/null_s.png"), l: require("../assets/thumbs/null_l.png") },
  lullaby: { s: require("../assets/thumbs/lullaby_s.png"), l: require("../assets/thumbs/lullaby_l.png") },
  amber: { s: require("../assets/thumbs/amber_s.png"), l: require("../assets/thumbs/amber_l.png") },
  e404: { s: require("../assets/thumbs/e404_s.png"), l: require("../assets/thumbs/e404_l.png") },
};
