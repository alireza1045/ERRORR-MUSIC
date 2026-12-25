import { expect, test } from "bun:test";

import { activeLine, clockText, nextIndex, previousTarget } from "./queue";

test("next moves on and stops after the last song", () => {
  expect(nextIndex(0, 4)).toBe(1);
  expect(nextIndex(3, 4)).toBe(-1);
});

test("previous restarts after 3 seconds, otherwise goes back one song", () => {
  expect(previousTarget(2, 10)).toEqual({ index: 2, restart: true });
  expect(previousTarget(2, 1)).toEqual({ index: 1, restart: false });
  expect(previousTarget(0, 1)).toEqual({ index: 0, restart: true });
});

test("the live lyric line is the last one already started", () => {
  const lines = [{ t: 12.4 }, { t: 24.4 }, { t: 36.5 }];
  expect(activeLine(lines, 5)).toBe(-1);
  expect(activeLine(lines, 24.4)).toBe(1);
  expect(activeLine(lines, 100)).toBe(2);
});

test("time reads as minutes and seconds", () => {
  expect(clockText(75)).toBe("1:15");
  expect(clockText(0)).toBe("0:00");
});
