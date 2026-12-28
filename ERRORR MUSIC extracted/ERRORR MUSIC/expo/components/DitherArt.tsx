import {
  AlphaType,
  Canvas,
  ColorType,
  Fill,
  FilterMode,
  ImageShader,
  MipmapMode,
  Shader,
  Skia,
  type SkImage,
} from "@shopify/react-native-skia";
import { useState } from "react";
import { View, type StyleProp, type ViewStyle } from "react-native";
import { useDerivedValue } from "react-native-reanimated";

import { useSceneClock } from "@/components/ui/scene";
import { compileShader } from "@/components/ui/skia";
import { ART_SIZE, artBytes, type ArtId } from "@/lib/art";
import { useReduceMotion } from "@/lib/motion";
import { bass, mid, treble } from "@/lib/player";
import { useThemeColors } from "@/lib/theme";

// Ordered dithering: each cell is a dot that is on when the picture is brighter than the cell's threshold.
// The bass lifts the brightness (more and fatter dots), pulls the picture closer and tears rows sideways in amber;
// the melody sends rings out from the middle and deepens the waves; the hats light single dots in amber.
const dither = compileShader(
  "dither",
  `uniform shader art;
uniform float2 size;
uniform float n;
uniform float t;
uniform float bass;
uniform float mid;
uniform float high;
uniform float cell;
uniform float3 ink;
uniform float3 ground;
uniform float3 hot;

float b2(float2 a) { a = floor(a); return fract(a.x / 2.0 + a.y * a.y * 0.75); }
float b4(float2 a) { return b2(0.5 * a) * 0.25 + b2(a); }
float b8(float2 a) { return b4(0.5 * a) * 0.25 + b2(a); }
float hash(float x) { return fract(sin(x * 127.1) * 43758.5453); }

half4 main(float2 xy) {
  float2 c = floor(xy / cell);
  float2 p = (c + 0.5) * cell;
  float s = max(size.x, size.y);
  float2 uv = (p - 0.5 * size) / s + 0.5;
  float2 out2 = uv - 0.5;
  float r = max(length(out2), 0.001);
  uv += out2 / r * sin(r * 34.0 - t * 5.0) * 0.014 * mid;
  float row = floor(uv.y * 30.0);
  float tick = floor(t * 14.0);
  float torn = step(1.0 - 0.3 * bass * bass, hash(row * 3.7 + tick * 1.3));
  float tear = torn * (hash(row + tick * 0.7) - 0.5) * 0.18 * bass;
  uv.x += tear;
  uv = (uv - 0.5) * (1.0 - 0.06 * bass) + 0.5;
  float l = art.eval(uv * n).r;
  float wave = 0.06 * sin(uv.y * 26.0 - t * 1.7) + 0.04 * sin(uv.x * 17.0 + t * 1.1);
  l = l * (0.74 + 0.8 * bass) + wave * (0.45 + bass + 1.2 * mid);
  float on = step(b8(c) * 0.94 + 0.04, l);
  float spark = step(1.0 - 0.09 * high * (0.2 + l), fract(sin(dot(c, float2(12.9898, 78.233)) + tick * 1.7) * 43758.5453));
  on = max(on, spark);
  float fat = 0.40 + 0.07 * bass;
  float d = 1.0 - smoothstep(fat - 0.13, fat, length(fract(xy / cell) - 0.5));
  float3 col = mix(ink, hot, max(step(0.012, abs(tear)), spark));
  return half4(mix(ground, col, on * d), 1.0);
}`,
);

const images = new Map<ArtId, SkImage | null>();

function artImage(id: ArtId): SkImage | null {
  if (!images.has(id)) {
    const grey = artBytes(id);
    const rgba = new Uint8Array(ART_SIZE * ART_SIZE * 4);
    for (let i = 0; i < grey.length; i++) {
      rgba[i * 4] = grey[i];
      rgba[i * 4 + 1] = grey[i];
      rgba[i * 4 + 2] = grey[i];
      rgba[i * 4 + 3] = 255;
    }
    images.set(
      id,
      Skia.Image.MakeImage(
        { width: ART_SIZE, height: ART_SIZE, alphaType: AlphaType.Opaque, colorType: ColorType.RGBA_8888 },
        Skia.Data.fromBytes(rgba),
        ART_SIZE * 4,
      ),
    );
  }
  return images.get(id) ?? null;
}

function rgb(hex: string): [number, number, number] {
  const v = parseInt(hex.slice(1), 16);
  return [((v >> 16) & 255) / 255, ((v >> 8) & 255) / 255, (v & 255) / 255];
}

const sampling = { filter: FilterMode.Linear, mipmap: MipmapMode.None };

/** A picture printed live in dots that swell and tear with the bass, ripple with the melody and spark with the hats. */
export function DitherArt({ art, label, style }: { art: ArtId; label: string; style?: StyleProp<ViewStyle> }) {
  const colors = useThemeColors();
  const reduce = useReduceMotion();
  const [size, setSize] = useState({ width: 0, height: 0 });
  const t = useSceneClock(3);
  const image = artImage(art);
  const ink = rgb(colors.foreground);
  const ground = rgb(colors.background);
  const hot = rgb(colors.primary);
  const gain = reduce ? 0.25 : 1;
  const uniforms = useDerivedValue(() => ({
    size: [size.width, size.height],
    n: ART_SIZE,
    t: t.value,
    bass: bass.value * gain,
    mid: mid.value * gain,
    high: treble.value * gain,
    cell: 3.5,
    ink,
    ground,
    hot,
  }));
  return (
    <View
      style={style}
      onLayout={(e) => setSize({ width: e.nativeEvent.layout.width, height: e.nativeEvent.layout.height })}
    >
      {size.width > 0 && image ? (
        <Canvas style={{ flex: 1 }} accessible accessibilityLabel={label}>
          <Fill>
            <Shader source={dither} uniforms={uniforms}>
              <ImageShader image={image} sampling={sampling} />
            </Shader>
          </Fill>
        </Canvas>
      ) : null}
    </View>
  );
}
