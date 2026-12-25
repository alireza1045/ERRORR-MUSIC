import { router, useLocalSearchParams } from "expo-router";
import { ScrollView, Text, View } from "react-native";

import { ArtistHero } from "@/components/ArtistHero";
import { CircleButton } from "@/components/CircleButton";
import { useMiniPlayerClearance } from "@/components/MiniPlayer";
import { TrackRow } from "@/components/TrackRow";
import { artistById, tracksByArtist } from "@/lib/catalog";
import { readable } from "@/lib/layout";

export default function ArtistScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const clearance = useMiniPlayerClearance();
  const artist = artistById(id);
  if (!artist) {
    return (
      <View className="flex-1 items-center justify-center bg-background px-margin">
        <Text className="text-[17px] text-muted-foreground">This artist is not in the catalogue.</Text>
      </View>
    );
  }
  const songs = tracksByArtist(artist.id);
  const queue = songs.map((s) => s.id);
  return (
    <ScrollView className="flex-1 bg-background" contentContainerStyle={{ paddingBottom: clearance }}>
      <ArtistHero
        artist={artist}
        top={<CircleButton icon="chevron.left" label="Back" onPress={() => router.back()} />}
      />
      <View style={readable}>
        <Text
          accessibilityRole="header"
          className="px-margin pb-item pt-group text-[22px] font-bold text-foreground"
          style={{ lineHeight: 28 }}
        >
          Songs
        </Text>
        {songs.map((track, i) => (
          <TrackRow key={track.id} track={track} queue={queue} last={i === songs.length - 1} />
        ))}
      </View>
    </ScrollView>
  );
}
