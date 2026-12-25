import { router, usePathname } from "expo-router";
import { Pressable, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { artistById } from "@/lib/catalog";
import { skipNext, togglePlay, usePlayback } from "@/lib/player";
import { hairline, innerRadius, radius, useThemeColors } from "@/lib/theme";
import { useToastClearance } from "@/lib/toast-clearance";

import { Icon } from "./Icon";
import { Thumb } from "./Thumb";
import { GlassSurface } from "./ui/GlassSurface";

export const MINI_PLAYER_HEIGHT = 64;

/** Space a screen keeps free at its bottom so its last row clears the playing bar. */
export function useMiniPlayerClearance(): number {
  const insets = useSafeAreaInsets();
  const { track } = usePlayback();
  return insets.bottom + (track ? MINI_PLAYER_HEIGHT + 32 : 16);
}

/** The song that is playing, kept in reach on every screen; tapping it opens the full player. */
export function MiniPlayer() {
  const colors = useThemeColors();
  const insets = useSafeAreaInsets();
  const pathname = usePathname();
  const { track, playing } = usePlayback();
  const visible = !!track && pathname !== "/player";
  useToastClearance(visible ? MINI_PLAYER_HEIGHT + 12 : 0);
  if (!track || !visible) return null;
  const artist = artistById(track.artistId);
  return (
    <View
      pointerEvents="box-none"
      style={{ position: "absolute", left: 12, right: 12, bottom: insets.bottom + 12 }}
    >
      <GlassSurface
        style={{
          alignSelf: "stretch",
          flexDirection: "row",
          alignItems: "center",
          gap: 4,
          padding: 8,
          borderRadius: radius.card,
          borderWidth: hairline,
          borderColor: "rgba(255,255,255,0.14)",
          minHeight: MINI_PLAYER_HEIGHT,
        }}
      >
        <Pressable
          onPress={() => router.push("/player")}
          accessibilityRole="button"
          accessibilityLabel={`Now playing ${track.title} by ${artist?.name}. Open player`}
          className="flex-1 flex-row items-center gap-item active:opacity-70"
        >
          <Thumb art={track.art} size={48} radius={innerRadius(radius.card, 8)} />
          <View className="flex-1">
            <Text numberOfLines={1} className="text-[15px] font-semibold text-foreground" style={{ lineHeight: 20 }}>
              {track.title}
            </Text>
            <Text numberOfLines={1} className="text-[13px] text-muted-foreground" style={{ lineHeight: 18 }}>
              {artist?.name}
            </Text>
          </View>
        </Pressable>
        <Pressable
          onPress={togglePlay}
          accessibilityRole="button"
          accessibilityLabel={playing ? "Pause" : "Play"}
          className="items-center justify-center rounded-full active:opacity-60"
          style={{ width: 44, height: 44 }}
        >
          <Icon name={playing ? "pause.fill" : "play.fill"} size={24} color={colors.foreground} />
        </Pressable>
        <Pressable
          onPress={skipNext}
          accessibilityRole="button"
          accessibilityLabel="Next song"
          className="items-center justify-center rounded-full active:opacity-60"
          style={{ width: 44, height: 44 }}
        >
          <Icon name="forward.end.fill" size={22} color={colors.foreground} />
        </Pressable>
      </GlassSurface>
    </View>
  );
}
