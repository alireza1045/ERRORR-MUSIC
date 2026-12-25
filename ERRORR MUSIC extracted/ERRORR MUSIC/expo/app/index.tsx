import { router } from "expo-router";
import { Pressable, ScrollView, Text, View } from "react-native";

import { ArtistHero } from "@/components/ArtistHero";
import { CircleButton } from "@/components/CircleButton";
import { useMiniPlayerClearance } from "@/components/MiniPlayer";
import { Thumb } from "@/components/Thumb";
import { TrackRow } from "@/components/TrackRow";
import { Shelf } from "@/components/ui/Shelf";
import { artistById, artists, featuredArtistId, tracks, type Artist, type Track } from "@/lib/catalog";
import { readable } from "@/lib/layout";
import { playTrack } from "@/lib/player";
import { mono } from "@/lib/theme";

const queue = tracks.map((t) => t.id);
const recommended = [tracks[3], tracks[1], tracks[2], tracks[0]];

function SectionTitle({ children }: { children: string }) {
  return (
    <Text
      accessibilityRole="header"
      className="px-margin pb-item pt-group text-[22px] font-bold text-foreground"
      style={{ lineHeight: 28 }}
    >
      {children}
    </Text>
  );
}

export default function ListenScreen() {
  const clearance = useMiniPlayerClearance();
  const featured = artistById(featuredArtistId) ?? artists[0];
  return (
    <ScrollView className="flex-1 bg-background" contentContainerStyle={{ paddingBottom: clearance }}>
      <ArtistHero
        artist={featured}
        follow
        top={
          <>
            <Text
              accessibilityRole="header"
              className="text-[15px] font-bold text-foreground"
              style={{ fontFamily: mono, letterSpacing: 3 }}
            >
              ERRORR<Text className="text-primary">_</Text>
            </Text>
            <View className="flex-row gap-item">
              <CircleButton icon="music.note" label="My library" onPress={() => router.push("/library")} />
              <CircleButton icon="heart.fill" label="Liked songs" onPress={() => router.push("/liked")} />
            </View>
          </>
        }
      />
      <View style={readable}>
        <SectionTitle>Top songs</SectionTitle>
        {tracks.map((track, i) => (
          <TrackRow key={track.id} track={track} queue={queue} last={i === tracks.length - 1} />
        ))}

        <SectionTitle>Recommended</SectionTitle>
        <Shelf<Track>
          data={recommended}
          keyExtractor={(t) => t.id}
          itemWidth={148}
          accessibilityLabel="Recommended songs"
          renderItem={(track) => (
            <Pressable
              onPress={() => playTrack(track.id, recommended.map((t) => t.id))}
              accessibilityRole="button"
              accessibilityLabel={`Play ${track.title} by ${artistById(track.artistId)?.name}`}
              className="gap-stack active:opacity-70"
            >
              <Thumb art={track.art} size={148} radius={22} large />
              <View>
                <Text numberOfLines={1} className="text-[15px] font-semibold text-foreground" style={{ lineHeight: 20 }}>
                  {track.title}
                </Text>
                <Text numberOfLines={1} className="text-[13px] text-muted-foreground" style={{ lineHeight: 18 }}>
                  {artistById(track.artistId)?.name}
                </Text>
              </View>
            </Pressable>
          )}
        />

        <SectionTitle>Top artists</SectionTitle>
        <Shelf<Artist>
          data={artists}
          keyExtractor={(a) => a.id}
          itemWidth={104}
          accessibilityLabel="Top artists"
          renderItem={(artist) => (
            <Pressable
              onPress={() => router.push({ pathname: "/artist/[id]", params: { id: artist.id } })}
              accessibilityRole="button"
              accessibilityLabel={`Open ${artist.name}`}
              className="items-center gap-stack active:opacity-70"
            >
              <Thumb art={artist.art} size={104} radius={52} large />
              <Text numberOfLines={1} className="text-[13px] font-semibold text-foreground" style={{ lineHeight: 18 }}>
                {artist.name}
              </Text>
            </Pressable>
          )}
        />

        <Text className="px-margin pt-group text-[13px] text-muted-foreground" style={{ lineHeight: 18 }}>
          Sample catalogue: these artists and songs were made for this app.
        </Text>
      </View>
    </ScrollView>
  );
}
