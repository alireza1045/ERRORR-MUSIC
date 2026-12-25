import { Image } from "expo-image";
import { View } from "react-native";

import type { ArtId } from "@/lib/art";
import { thumbs } from "@/lib/catalog";
import { hairline } from "@/lib/theme";

/** A still dot print of a picture, for rows and cards. */
export function Thumb({
  art,
  size,
  radius = 10,
  large = false,
}: {
  art: ArtId;
  size: number;
  radius?: number;
  large?: boolean;
}) {
  return (
    <View
      style={{ width: size, height: size, borderRadius: radius, borderWidth: hairline, overflow: "hidden" }}
      className="border-foreground/15 bg-background"
    >
      <Image source={large ? thumbs[art].l : thumbs[art].s} style={{ flex: 1 }} contentFit="cover" transition={200} />
    </View>
  );
}
