import { LinearGradient } from "expo-linear-gradient";
import type { ReactNode } from "react";
import { Text, View, useWindowDimensions } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { artistById, tracksByArtist, type Artist } from "@/lib/catalog";
import { playTrack, togglePlay, usePlayback } from "@/lib/player";
import { mono, useThemeColors } from "@/lib/theme";

import { DitherArt } from "./DitherArt";
import { PlayButton } from "./PlayButton";

/**
 * A picture printed live in dots edge to edge, with a name and the play button on it. It shows the artist until one of
 * their songs is chosen, then that song's cover; with `follow` it shows whichever song is chosen, by any artist.
 */
export function ArtistHero({ artist, top, follow = false }: { artist: Artist; top: ReactNode; follow?: boolean }) {
  const colors = useThemeColors();
  const insets = useSafeAreaInsets();
  const { width } = useWindowDimensions();
  const { track, playing } = usePlayback();
  const songs = tracksByArtist(artist.id);
  const theirs = track?.artistId === artist.id;
  const shown = track && (follow || theirs) ? track : undefined;
  const now = follow ? shown : undefined;
  const active = now ? true : theirs;
  const name = now ? now.title : artist.name;
  const height = Math.min(width * 1.12, 560);
  return (
    <View style={{ height }}>
      <DitherArt
        art={shown ? shown.art : artist.art}
        label={
          shown
            ? `${shown.title} cover, printed in dots that move with the music`
            : `Portrait of ${artist.name}, printed in dots that move with the music`
        }
        style={{ position: "absolute", top: 0, left: 0, right: 0, bottom: 0 }}
      />
      <LinearGradient
        pointerEvents="none"
        colors={[`${colors.background}00`, `${colors.background}cc`, colors.background]}
        locations={[0, 0.6, 1]}
        style={{ position: "absolute", left: 0, right: 0, bottom: 0, height: height * 0.5 }}
      />
      <View style={{ paddingTop: insets.top + 8 }} className="flex-row items-center justify-between px-margin">
        {top}
      </View>
      <View className="flex-1" />
      <View className="flex-row items-end gap-item px-margin pb-inset">
        <View className="flex-1">
          {now ? (
            <Text className="text-[13px] font-bold text-primary" style={{ fontFamily: mono, letterSpacing: 2, lineHeight: 18 }}>
              NOW PLAYING
            </Text>
          ) : null}
          <Text
            numberOfLines={2}
            className="font-extrabold text-foreground"
            style={{ fontSize: 34, lineHeight: 40, letterSpacing: -1 }}
          >
            {name}
          </Text>
          <Text className="text-[15px] text-muted-foreground" style={{ lineHeight: 20 }}>
            {now ? artistById(now.artistId)?.name : artist.style}
          </Text>
        </View>
        <PlayButton
          playing={active && playing}
          label={active && playing ? `Pause ${name}` : `Play ${name}`}
          onPress={() => (active ? togglePlay() : playTrack(songs[0].id, songs.map((s) => s.id)))}
        />
      </View>
    </View>
  );
}
