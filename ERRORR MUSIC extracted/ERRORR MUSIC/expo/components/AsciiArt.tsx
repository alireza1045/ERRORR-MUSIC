import { useIsFocused } from "expo-router";
import { useEffect, useState } from "react";
import { Text, View, type StyleProp, type ViewStyle } from "react-native";

import { ART_SIZE, artBytes, type ArtId } from "@/lib/art";
import { useReduceMotion } from "@/lib/motion";
import { bass, mid, treble } from "@/lib/player";
import { mono, useThemeColors } from "@/lib/theme";

const RAMP = " .,:;i1tfLCG08@";
const FONT = 8;
const LINE = 10;
const CHAR = FONT * 0.6;
const GLITCH = "01<>/\\#%$";

type Sound = { bass: number; mid: number; high: number };

function hash(x: number): number {
  const s = Math.sin(x * 127.1) * 43758.5453;
  return s - Math.floor(s);
}

type Row = { text: string; torn: boolean };

function draw(grey: Uint8Array, cols: number, rows: number, sound: Sound, tick: number): Row[] {
  const level = sound.bass;
  const width = cols * CHAR;
  const height = rows * LINE;
  const s = Math.max(width, height);
  const zoom = 1 - 0.06 * level;
  const out: Row[] = [];
  for (let r = 0; r < rows; r++) {
    const torn = hash(r * 3.7 + tick * 1.3) > 1 - 0.3 * level * level;
    const tear = torn ? (hash(r + tick * 0.7) - 0.5) * 0.18 * level : 0;
    // The melody sways the rows; the hats swap single characters for code.
    const sway = Math.sin(r * 0.33 - tick * 0.45) * 0.022 * sound.mid;
    const noise = 0.07 * sound.high;
    const v = (((r + 0.5) * LINE - height / 2) / s) * zoom + 0.5;
    const y = Math.min(ART_SIZE - 1, Math.max(0, Math.floor(v * ART_SIZE)));
    let text = "";
    for (let c = 0; c < cols; c++) {
      const u = ((((c + 0.5) * CHAR - width / 2) / s + tear + sway) * zoom + 0.5) * ART_SIZE;
      const x = Math.min(ART_SIZE - 1, Math.max(0, Math.floor(u)));
      const l = (grey[y * ART_SIZE + x] / 255) * (0.74 + 0.8 * level);
      const h = noise > 0.004 ? hash(c * 1.9 + r * 57.3 + tick * 3.1) : 1;
      text +=
        h < noise
          ? GLITCH[Math.floor((h / noise) * GLITCH.length) % GLITCH.length]
          : RAMP[Math.min(RAMP.length - 1, Math.floor(l * RAMP.length))];
    }
    out.push({ text, torn: Math.abs(tear) > 0.012 });
  }
  return out;
}

/** A picture typed live in characters that brighten and tear with the bass, sway with the melody and glitch with the hats. */
export function AsciiArt({ art, label, style }: { art: ArtId; label: string; style?: StyleProp<ViewStyle> }) {
  const colors = useThemeColors();
  const focused = useIsFocused();
  const reduce = useReduceMotion();
  const [size, setSize] = useState({ width: 0, height: 0 });
  const [frame, setFrame] = useState(0);
  const cols = Math.floor(size.width / CHAR);
  const rows = Math.floor(size.height / LINE);

  useEffect(() => {
    if (!focused) return;
    const id = setInterval(() => setFrame((f) => f + 1), 80);
    return () => clearInterval(id);
  }, [focused]);

  const gain = reduce ? 0.25 : 1;
  const sound = { bass: bass.value * gain, mid: mid.value * gain, high: treble.value * gain };
  const lines = cols > 0 && rows > 0 ? draw(artBytes(art), cols, rows, sound, frame) : [];
  return (
    <View
      style={[{ alignItems: "center", justifyContent: "center", overflow: "hidden" }, style]}
      onLayout={(e) => setSize({ width: e.nativeEvent.layout.width, height: e.nativeEvent.layout.height })}
      accessible
      accessibilityRole="image"
      accessibilityLabel={label}
    >
      <Text
        allowFontScaling={false}
        style={{ fontFamily: mono, fontSize: FONT, lineHeight: LINE, color: colors.foreground }}
      >
        {lines.map((row, i) => (
          <Text key={i} style={row.torn ? { color: colors.primary } : undefined}>
            {row.text + "\n"}
          </Text>
        ))}
      </Text>
    </View>
  );
}
