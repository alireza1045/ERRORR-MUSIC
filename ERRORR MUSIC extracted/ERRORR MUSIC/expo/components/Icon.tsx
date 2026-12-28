import { SymbolView, type AndroidSymbol, type SFSymbol } from "expo-symbols";
import type { ColorValue } from "react-native";

import { symbolProps } from "@/lib/symbols";

/** One system symbol, drawn on iPhone, Android and in the preview alike. */
export function Icon({
  name,
  android,
  size = 22,
  color,
}: {
  name: SFSymbol;
  android?: AndroidSymbol;
  size?: number;
  color: ColorValue;
}) {
  return <SymbolView {...symbolProps(name, { android })} size={size} tintColor={color} />;
}
