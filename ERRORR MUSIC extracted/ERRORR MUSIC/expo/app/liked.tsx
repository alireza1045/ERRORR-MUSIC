import { FlatList, View } from "react-native";

import { useMiniPlayerClearance } from "@/components/MiniPlayer";
import { EmptyState } from "@/components/native";
import { TrackRow } from "@/components/TrackRow";
import { trackById, tracks, type Track } from "@/lib/catalog";
import { readable } from "@/lib/layout";
import { playTrack, useLiked } from "@/lib/player";

export default function LikedScreen() {
  const clearance = useMiniPlayerClearance();
  const liked = useLiked();
  const songs = liked.map((id) => trackById(id)).filter((t): t is Track => !!t);
  const queue = songs.map((s) => s.id);
  return (
    <View className="flex-1 bg-background">
      <FlatList
        data={songs}
        keyExtractor={(t) => t.id}
        contentInsetAdjustmentBehavior="automatic"
        contentContainerStyle={[readable, { flexGrow: 1, paddingBottom: clearance }]}
        renderItem={({ item, index }) => <TrackRow track={item} queue={queue} last={index === songs.length - 1} />}
        ListEmptyComponent={
          <EmptyState
            title="No liked songs yet"
            description="Tap the heart in the player and the song is kept here."
            action={{ label: `Play ${tracks[0].title}`, onPress: () => playTrack(tracks[0].id) }}
          />
        }
      />
    </View>
  );
}
