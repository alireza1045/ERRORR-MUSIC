import { Alert, Pressable, ScrollView, Text } from "react-native";

import { useMiniPlayerClearance } from "@/components/MiniPlayer";
import { TrackRow } from "@/components/TrackRow";
import { readable } from "@/lib/layout";
import { addSongs, useLibrary } from "@/lib/library";

export default function LibraryScreen() {
  const clearance = useMiniPlayerClearance();
  const songs = useLibrary();
  const queue = songs.map((t) => t.id);
  return (
    <ScrollView
      className="flex-1 bg-background"
      contentInsetAdjustmentBehavior="automatic"
      contentContainerStyle={[readable, { paddingBottom: clearance }]}
    >
      <Pressable
        onPress={() => addSongs().catch(() => Alert.alert("Could not add these songs."))}
        accessibilityRole="button"
        className="px-margin justify-center active:opacity-60"
        style={{ minHeight: 56 }}
      >
        <Text className="text-[17px] font-semibold text-primary">+ Add songs from phone</Text>
      </Pressable>
      {songs.map((track, i) => (
        <TrackRow key={track.id} track={track} queue={queue} last={i === songs.length - 1} />
      ))}
    </ScrollView>
  );
}
