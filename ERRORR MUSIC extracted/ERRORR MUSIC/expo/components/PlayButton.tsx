import { Pressable } from "react-native";

import { impact } from "@/lib/haptics";
import { useThemeColors } from "@/lib/theme";

import { Icon } from "./Icon";

/** The one amber control: starts or pauses the music. */
export function PlayButton({
  playing,
  onPress,
  size = 64,
  label,
}: {
  playing: boolean;
  onPress: () => void;
  size?: number;
  label: string;
}) {
  const colors = useThemeColors();
  return (
    <Pressable
      onPress={() => {
        impact();
        onPress();
      }}
      accessibilityRole="button"
      accessibilityLabel={label}
      className="items-center justify-center rounded-full bg-primary active:opacity-80"
      style={{ width: size, height: size }}
    >
      <Icon name={playing ? "pause.fill" : "play.fill"} size={size * 0.44} color={colors.primaryForeground} />
    </Pressable>
  );
}
