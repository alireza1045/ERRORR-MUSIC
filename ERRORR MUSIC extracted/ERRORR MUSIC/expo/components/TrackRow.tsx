import { Pressable, Text, View } from "react-native";

import { artistById, type Track } from "@/lib/catalog";
import { playTrack, togglePlay, usePlayback } from "@/lib/player";
import { clockText } from "@/lib/queue";
import { hairline, mono, useThemeColors } from "@/lib/theme";

import { Icon } from "./Icon";
import { Thumb } from "./Thumb";

/** One song: its dot print, title, artist and length. The whole row plays it. */
export function TrackRow({ track, queue, last = false }: { track: Track; queue: string[]; last?: boolean }) {
  const colors = useThemeColors();
  const { track: current, playing } = usePlayback();
  const isCurrent = current?.id === track.id;
  const artist = artistById(track.artistId);
  return (
    <Pressable
      onPress={() => (isCurrent ? togglePlay() : playTrack(track.id, queue))}
      accessibilityRole="button"
      accessibilityLabel={`${track.title} by ${artist?.name}, ${isCurrent && playing ? "playing" : "play"}`}
      className="flex-row items-center gap-item px-margin active:bg-secondary"
      style={{ minHeight: 68 }}
    >
      <Thumb art={track.art} size={48} />
      <View
        className="flex-1 flex-row items-center gap-item self-stretch border-border"
        style={{ borderBottomWidth: last ? 0 : hairline }}
      >
        <View className="flex-1">
          <Text
            numberOfLines={1}
            className={isCurrent ? "text-[17px] font-semibold text-primary" : "text-[17px] font-semibold text-foreground"}
            style={{ lineHeight: 22 }}
          >
            {track.title}
          </Text>
          <Text numberOfLines={1} className="text-[15px] text-muted-foreground" style={{ lineHeight: 20 }}>
            {artist?.name}
          </Text>
        </View>
        {isCurrent && playing ? (
          <Icon name="waveform" size={20} color={colors.primary} />
        ) : (
          <Text
            className="text-[13px] text-muted-foreground"
            style={{ fontFamily: mono, fontVariant: ["tabular-nums"] }}
          >
            {clockText(track.duration)}
          </Text>
        )}
      </View>
    </Pressable>
  );
}
