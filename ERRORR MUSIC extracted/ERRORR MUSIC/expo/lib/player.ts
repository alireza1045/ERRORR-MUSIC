import AsyncStorage from "@react-native-async-storage/async-storage";
import { createAudioPlaylist, requestNotificationPermissionsAsync, setAudioModeAsync, type AudioPlaylist, type AudioPlaylistStatus } from "expo-audio";
import { useSyncExternalStore } from "react";
import { Platform } from "react-native";
import { makeMutable, useFrameCallback } from "react-native-reanimated";

import { resolveAudio } from "./audio-source";
import { artistById, trackById, tracks, type Track } from "./catalog";
import { levelAt, levelsFor, silence, type Levels } from "./envelope";
import { previousTarget } from "./queue";

/** How hard the low end hits right now, 0–1, on the UI thread; every visual reads this one value. */
export const bass = makeMutable(0);
/** The melody and voice band, 0–1: slower and rounder than the bass. */
export const mid = makeMutable(0);
/** Hats and air, 0–1: short and sharp. */
export const treble = makeMutable(0);
const clock = makeMutable(0);
const running = makeMutable(false);
const levels = makeMutable<Levels>(silence);

type Playback = { queue: string[]; index: number; playing: boolean; volume: number };
type Position = { time: number; duration: number };

function createStore<T>(initial: T) {
  let value = initial;
  const listeners = new Set<() => void>();
  return {
    get: () => value,
    set(next: T) {
      value = next;
      for (const notify of listeners) notify();
    },
    subscribe(notify: () => void) {
      listeners.add(notify);
      return () => {
        listeners.delete(notify);
      };
    },
  };
}

const playback = createStore<Playback>({ queue: [], index: -1, playing: false, volume: 1 });
const position = createStore<Position>({ time: 0, duration: 0 });
const liked = createStore<readonly string[]>([]);
const LIKED_KEY = "errorr.liked";

AsyncStorage.getItem(LIKED_KEY)
  .then((raw) => {
    if (raw) liked.set(JSON.parse(raw) as string[]);
  })
  .catch(() => {});

export type Repeat = "all" | "single" | "none";
const repeat = createStore<Repeat>("all");
let player: AudioPlaylist | null = null;
let loads = 0;
let touched = 0;

function currentTrack(): Track | undefined {
  const { queue, index } = playback.get();
  return trackById(queue[index]);
}

function metadata() {
  const track = currentTrack();
  return { title: track?.title, artist: artistById(track?.artistId)?.name };
}

function showTrack(index: number) {
  playback.set({ ...playback.get(), index });
  const track = currentTrack();
  if (!track) return;
  levels.value = levelsFor(track.id);
  clock.value = 0;
  position.set({ time: 0, duration: track.duration });
  player?.updateLockScreenMetadata(metadata());
}

function onStatus(status: AudioPlaylistStatus) {
  if (status.currentIndex !== playback.get().index) showTrack(status.currentIndex);
  const track = currentTrack();
  if (!track) return;
  running.value = status.playing;
  if (Math.abs(clock.value - status.currentTime) > 0.15) clock.value = status.currentTime;
  position.set({ time: status.currentTime, duration: status.duration > 0 ? status.duration : track.duration });
  // Keep the screen in step with the notification's play and pause buttons.
  const state = playback.get();
  if (status.isLoaded && !status.isBuffering && Date.now() - touched > 800 && state.playing !== status.playing) {
    playback.set({ ...state, playing: status.playing });
  }
}

/** A new playlist per queue: every song is added before the lock screen controls are turned on. */
function load() {
  const request = ++loads;
  const { queue, index } = playback.get();
  touched = Date.now();
  player?.destroy();
  player = null;
  const audio = queue.map((id) => resolveAudio(trackById(id)!.audio));
  Promise.all([
    Promise.all(audio),
    setAudioModeAsync({ playsInSilentMode: true, shouldPlayInBackground: true, interruptionMode: "doNotMix" }).catch(() => {}),
    Platform.OS === "android" ? requestNotificationPermissionsAsync().catch(() => {}) : null,
  ]).then(([sources]) => {
    if (request !== loads) return;
    player = createAudioPlaylist({ sources, loop: repeat.get(), updateInterval: 250 });
    player.volume = playback.get().volume;
    player.addListener("playlistStatusUpdate", onStatus);
    if (index > 0) player.skipTo(index);
    showTrack(index);
    player.setActiveForLockScreen(true, metadata(), { showNextTrack: true, showPreviousTrack: true });
    if (playback.get().playing) player.play();
  });
}

/** Starts `trackId`, with `queue` as what plays after it. */
export function playTrack(trackId: string, queue: string[] = tracks.map((t) => t.id)) {
  const known = queue.filter((id) => trackById(id));
  const index = Math.max(0, known.indexOf(trackId));
  playback.set({ ...playback.get(), queue: known, index, playing: true });
  load();
}

export function togglePlay() {
  const state = playback.get();
  if (state.index < 0) {
    playTrack(tracks[0].id);
    return;
  }
  touched = Date.now();
  if (state.playing) player?.pause();
  else player?.play();
  playback.set({ ...state, playing: !state.playing });
}

function jump(index: number) {
  if (!player) return;
  touched = Date.now();
  playback.set({ ...playback.get(), playing: true });
  player.skipTo(index);
  player.play();
  showTrack(index);
}

export function skipNext() {
  const { index, queue } = playback.get();
  if (index >= 0) jump((index + 1) % queue.length);
}

export function skipPrevious() {
  const { index } = playback.get();
  if (index < 0) return;
  const target = previousTarget(index, position.get().time);
  if (target.restart) seek(0);
  else jump(target.index);
}

export function seek(seconds: number) {
  if (!player) return;
  player.seekTo(seconds).catch(() => {});
  clock.value = seconds;
  position.set({ ...position.get(), time: seconds });
}

export function cycleRepeat() {
  const next: Repeat = repeat.get() === "all" ? "single" : repeat.get() === "single" ? "none" : "all";
  repeat.set(next);
  if (player) player.loop = next;
}

export function useRepeat(): Repeat {
  return useSyncExternalStore(repeat.subscribe, repeat.get, repeat.get);
}

export function setVolume(volume: number) {
  const v = Math.min(1, Math.max(0, volume));
  if (player) player.volume = v;
  playback.set({ ...playback.get(), volume: v });
}

export function toggleLiked(trackId: string) {
  const now = liked.get();
  const next = now.includes(trackId) ? now.filter((id) => id !== trackId) : [trackId, ...now];
  liked.set(next);
  AsyncStorage.setItem(LIKED_KEY, JSON.stringify(next)).catch(() => {});
}

/** What is playing: the song, whether it is running, and the volume. */
export function usePlayback() {
  const state = useSyncExternalStore(playback.subscribe, playback.get, playback.get);
  return { ...state, track: trackById(state.queue[state.index]) };
}

/** Seconds played and the song's length; changes four times a second. */
export function usePosition(): Position {
  return useSyncExternalStore(position.subscribe, position.get, position.get);
}

export function useLiked(): readonly string[] {
  return useSyncExternalStore(liked.subscribe, liked.get, liked.get);
}

/** Mounted once at the root: keeps `bass`, `mid` and `treble` following the song on the UI thread. */
export function PlayerEngine() {
  useFrameCallback((frame) => {
    "worklet";
    let low = 0;
    let middle = 0;
    let top = 0;
    if (running.value) {
      clock.value += Math.min(frame.timeSincePreviousFrame ?? 16, 50) / 1000;
      const now = levels.value;
      low = levelAt(now.bass, clock.value);
      middle = levelAt(now.mid, clock.value);
      top = levelAt(now.high, clock.value);
    }
    // Hits land at once and fall away slowly, as a speaker cone does; the melody swells, the hats flick.
    bass.value += (low - bass.value) * (low > bass.value ? 0.65 : 0.12);
    mid.value += (middle - mid.value) * (middle > mid.value ? 0.3 : 0.08);
    treble.value += (top - treble.value) * (top > treble.value ? 0.8 : 0.25);
  });
  return null;
}
