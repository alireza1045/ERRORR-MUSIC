/** Pure rules for moving through the queue; no audio here so they can be tested. */

/** Index to play after the current one, or -1 when the queue has ended. */
export function nextIndex(index: number, length: number): number {
  return index + 1 < length ? index + 1 : -1;
}

/** Previous restarts the song once it is more than 3 seconds in; earlier, it goes back one song. */
export function previousTarget(index: number, seconds: number): { index: number; restart: boolean } {
  if (seconds > 3 || index <= 0) return { index: Math.max(index, 0), restart: true };
  return { index: index - 1, restart: false };
}

/** Index of the lyric line being sung at `seconds`, or -1 before the first line. */
export function activeLine(lines: readonly { t: number }[], seconds: number): number {
  let active = -1;
  for (let i = 0; i < lines.length; i++) {
    if (lines[i].t <= seconds) active = i;
    else break;
  }
  return active;
}

/** 75 → "1:15". */
export function clockText(seconds: number): string {
  const s = Math.max(0, Math.floor(seconds));
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`;
}
