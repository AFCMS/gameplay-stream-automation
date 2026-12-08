import type { BroadcastOperation, ManagedPlaylist } from "./types";

export function orderPlaylistsByLastBroadcast(
  playlists: readonly ManagedPlaylist[],
  operations: readonly BroadcastOperation[],
): ManagedPlaylist[] {
  const latestBroadcastAt = new Map<string, string>();

  for (const { broadcastId, playlistId, createdAt } of operations) {
    // An ID confirms creation even if setup is unfinished.
    if (broadcastId && createdAt > (latestBroadcastAt.get(playlistId) ?? "")) {
      latestBroadcastAt.set(playlistId, createdAt);
    }
  }

  return playlists.toSorted((first, second) => {
    const firstCreatedAt = latestBroadcastAt.get(first.playlistId) ?? "";
    const secondCreatedAt = latestBroadcastAt.get(second.playlistId) ?? "";

    return (
      secondCreatedAt.localeCompare(firstCreatedAt) ||
      first.seriesName.localeCompare(second.seriesName)
    );
  });
}
