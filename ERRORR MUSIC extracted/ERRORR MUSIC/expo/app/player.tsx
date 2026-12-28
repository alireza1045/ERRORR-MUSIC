import { router } from "expo-router";
import { StatusBar } from "expo-status-bar";
import { useState } from "react";
import { Pressable, ScrollView, Text, View, useWindowDimensions } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { AsciiArt } from "@/components/AsciiArt";
import { CircleButton } from "@/components/CircleButton";
import { DitherArt } from "@/components/DitherArt";
import { Icon } from "@/components/Icon";
import { PlayButton } from "@/components/PlayButton";
import { Scrubber } from "@/components/Scrubber";
import { GlassSurface } from "@/components/ui/GlassSurface";
import { artistById, tracks } from "@/lib/catalog";
import { tick } from "@/lib/haptics";
import { readable } from "@/lib/layout";
import { lyrics } from "@/lib/lyrics";
import {
  cycleRepeat,
  playTrack,
  seek,
  setVolume,
  skipNext,
  skipPrevious,
  toggleLiked,
  togglePlay,
  useLiked,
  usePlayback,
  usePosition,
  useRepeat,
} from "@/lib/player";
import { activeLine, clockText } from "@/lib/queue";
import { hairline, mono, radius, useThemeColors } from "@/lib/theme";

type Mode = "dither" | "ascii";

function ModeSwitch({ mode, onChange }: { mode: Mode; onChange: (mode: Mode) => void }) {
  return (
    <View
      accessibilityRole="tablist"
      className="flex-row rounded-full border-foreground/15 bg-background/70"
      style={{ borderWidth: hairline, padding: 3 }}
    >
      {(["dither", "ascii"] as const).map((m) => (
        <Pressable
          key={m}
          onPress={() => {
            tick();
            onChange(m);
          }}
          accessibilityRole="tab"
          accessibilityState={{ selected: mode === m }}
          accessibilityLabel={m === "dither" ? "Dots" : "Characters"}
          className={mode === m ? "items-center justify-center rounded-full bg-foreground" : "items-center justify-center rounded-full"}
          style={{ minHeight: 38, minWidth: 76, paddingHorizontal: 12 }}
        >
          <Text
            className={mode === m ? "text-[13px] font-bold text-background" : "text-[13px] font-bold text-foreground"}
            style={{ fontFamily: mono, letterSpacing: 1 }}
          >
            {m === "dither" ? "DITHER" : "ASCII"}
          </Text>
        </Pressable>
      ))}
    </View>
  );
}

function Timeline({ fallback }: { fallback: number }) {
  const { time, duration } = usePosition();
  const length = duration > 0 ? duration : fallback;
  return (
    <View>
      <Scrubber
        value={length > 0 ? time / length : 0}
        onCommit={(v) => seek(v * length)}
        label="Position in song"
        valueText={`${clockText(time)} of ${clockText(length)}`}
      />
      <View className="flex-row justify-between">
        <Text className="text-[13px] text-muted-foreground" style={{ fontFamily: mono, fontVariant: ["tabular-nums"] }}>
          {clockText(time)}
        </Text>
        <Text className="text-[13px] text-muted-foreground" style={{ fontFamily: mono, fontVariant: ["tabular-nums"] }}>
          {clockText(length)}
        </Text>
      </View>
    </View>
  );
}

function Lyrics({ trackId }: { trackId: string }) {
  const { time } = usePosition();
  const lines = lyrics[trackId];
  if (!lines) {
    return (
      <Text className="text-[17px] text-muted-foreground" style={{ lineHeight: 22 }}>
        This one is instrumental. Watch the picture instead.
      </Text>
    );
  }
  const active = activeLine(lines, time);
  return (
    <View className="gap-stack">
      {lines.map((line, i) => (
        <Pressable
          key={`${line.t}`}
          onPress={() => seek(line.t)}
          accessibilityRole="button"
          accessibilityLabel={`${line.text}. Jump to this line`}
          accessibilityState={{ selected: i === active }}
          className="justify-center active:opacity-60"
          style={{ minHeight: 44 }}
        >
          <Text
            className={i === active ? "text-[22px] font-bold text-foreground" : "text-[22px] font-bold text-foreground/35"}
            style={{ lineHeight: 28 }}
          >
            {line.text}
          </Text>
        </Pressable>
      ))}
    </View>
  );
}

export default function PlayerScreen() {
  const colors = useThemeColors();
  const insets = useSafeAreaInsets();
  const { width } = useWindowDimensions();
  const [mode, setMode] = useState<Mode>("dither");
  const { track: current, playing, volume } = usePlayback();
  const liked = useLiked();
  const repeat = useRepeat();
  // Opened with nothing chosen (a reload on this screen): show the first song, ready to play.
  const track = current ?? tracks[0];
  const artist = artistById(track.artistId);
  const isLiked = liked.includes(track.id);
  const artHeight = Math.min(width, 520) * 1.08;
  const label = `${track.title} cover, drawn live from the music`;

  return (
    <View className="flex-1 bg-background">
      <StatusBar style="light" />
      <ScrollView contentContainerStyle={{ paddingBottom: insets.bottom + 32 }}>
        <View style={{ height: artHeight }}>
          {mode === "dither" ? (
            <DitherArt art={track.art} label={label} style={{ flex: 1 }} />
          ) : (
            <AsciiArt art={track.art} label={label} style={{ flex: 1 }} />
          )}
          <View
            style={{ position: "absolute", top: insets.top + 8, left: 0, right: 0 }}
            className="flex-row items-center justify-between px-margin"
          >
            <CircleButton icon="chevron.down" label="Close player" onPress={() => router.back()} />
            <ModeSwitch mode={mode} onChange={setMode} />
          </View>
        </View>

        <View style={[readable, { marginTop: -56 }]} className="px-inset">
          <GlassSurface
            style={{
              alignSelf: "stretch",
              padding: 16,
              gap: 12,
              borderRadius: radius.hero,
              borderWidth: hairline,
              borderColor: "rgba(255,255,255,0.14)",
            }}
          >
            <View className="flex-row items-center gap-item">
              <View className="flex-1">
                <Text
                  numberOfLines={1}
                  adjustsFontSizeToFit
                  accessibilityRole="header"
                  className="text-[28px] font-extrabold text-foreground"
                  style={{ lineHeight: 34, letterSpacing: -0.5 }}
                >
                  {track.title}
                </Text>
                <Text numberOfLines={1} className="text-[17px] text-muted-foreground" style={{ lineHeight: 22 }}>
                  {artist?.name}
                </Text>
              </View>
              <Pressable
                onPress={() => {
                  tick();
                  toggleLiked(track.id);
                }}
                accessibilityRole="button"
                accessibilityLabel={isLiked ? "Remove from liked songs" : "Add to liked songs"}
                accessibilityState={{ selected: isLiked }}
                className="items-center justify-center rounded-full active:opacity-60"
                style={{ width: 44, height: 44 }}
              >
                <Icon name={isLiked ? "heart.fill" : "heart"} size={26} color={isLiked ? colors.primary : colors.foreground} />
              </Pressable>
            </View>

            <Timeline fallback={track.duration} />

            <Pressable onPress={cycleRepeat} accessibilityRole="button" className="items-center justify-center" style={{ minHeight: 32 }}>
              <Text className="text-[13px] font-bold text-muted-foreground" style={{ fontFamily: mono }}>
                {repeat === "single" ? "REPEAT ONE" : repeat === "all" ? "REPEAT ALL" : "REPEAT OFF"}
              </Text>
            </Pressable>

            <View className="flex-row items-center justify-center" style={{ gap: 28 }}>
              <Pressable
                onPress={skipPrevious}
                disabled={!current}
                accessibilityRole="button"
                accessibilityLabel="Previous song"
                className="items-center justify-center rounded-full active:opacity-60"
                style={{ width: 56, height: 56, opacity: current ? 1 : 0.35 }}
              >
                <Icon name="backward.end.fill" size={30} color={colors.foreground} />
              </Pressable>
              <PlayButton
                size={76}
                playing={!!current && playing}
                label={current && playing ? "Pause" : "Play"}
                onPress={() => (current ? togglePlay() : playTrack(track.id))}
              />
              <Pressable
                onPress={skipNext}
                disabled={!current}
                accessibilityRole="button"
                accessibilityLabel="Next song"
                className="items-center justify-center rounded-full active:opacity-60"
                style={{ width: 56, height: 56, opacity: current ? 1 : 0.35 }}
              >
                <Icon name="forward.end.fill" size={30} color={colors.foreground} />
              </Pressable>
            </View>

            <View className="flex-row items-center gap-item">
              <Icon name="speaker.fill" android="volume_mute" size={18} color={colors.mutedForeground} />
              <View className="flex-1">
                <Scrubber value={volume} onChange={setVolume} label="Volume" />
              </View>
              <Icon name="speaker.wave.2.fill" size={18} color={colors.mutedForeground} />
            </View>
          </GlassSurface>
        </View>

        <View style={readable} className="px-margin pt-group">
          <Text
            accessibilityRole="header"
            className="pb-item text-[13px] font-bold text-muted-foreground"
            style={{ fontFamily: mono, letterSpacing: 2 }}
          >
            LIVE LYRICS
          </Text>
          <Lyrics trackId={track.id} />
        </View>
      </ScrollView>
    </View>
  );
}
