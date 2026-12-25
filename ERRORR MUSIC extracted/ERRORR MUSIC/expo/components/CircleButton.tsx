import type { AndroidSymbol, SFSymbol } from "expo-symbols";
import { Pressable } from "react-native";

import { hairline, useThemeColors } from "@/lib/theme";

import { Icon } from "./Icon";

/** A round icon button that sits on a picture. */
export function CircleButton({
  icon,
  android,
  label,
  onPress,
  active = false,
}: {
  icon: SFSymbol;
  android?: AndroidSymbol;
  label: string;
  onPress: () => void;
  active?: boolean;
}) {
  const colors = useThemeColors();
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={label}
      className="items-center justify-center rounded-full border-foreground/15 bg-background/70 active:opacity-60"
      style={{ width: 44, height: 44, borderWidth: hairline }}
    >
      <Icon name={icon} android={android} size={20} color={active ? colors.primary : colors.foreground} />
    </Pressable>
  );
}
