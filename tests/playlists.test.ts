import { describe, expect, it } from "vitest";

import { orderPlaylistsByLastBroadcast } from "../src/domain/playlists";
import type { BroadcastOperation, ManagedPlaylist } from "../src/domain/types";
import { draft, playlist } from "./fixtures";

function operation(
  target: ManagedPlaylist,
  createdAt: string,
  overrides: Partial<BroadcastOperation> = {},
): BroadcastOperation {
  const id = `${target.playlistId}:${createdAt}`;

  return {
    id,
    channelId: target.channelId,
    playlistId: target.playlistId,
    playlistName: target.name,
    createdAt,
    draft: draft(),
    broadcastId: id,
    status: "complete",
    completedSteps: [],
    ...overrides,
  };
}

describe("playlist order", () => {
  it("uses the latest confirmed creation for each playlist, even if setup failed", () => {
    const alpha = playlist({ playlistId: "PL0000000001", seriesName: "Alpha" });
    const zulu = playlist({ playlistId: "PL0000000002", seriesName: "Zulu" });
    const playlists = [alpha, zulu];
    const operations = [
      operation(zulu, "2026-12-03T00:00:00.000Z", { status: "failed" }),
      operation(alpha, "2026-12-02T00:00:00.000Z"),
      operation(zulu, "2026-12-01T00:00:00.000Z"),
    ];

    expect(orderPlaylistsByLastBroadcast(playlists, operations)).toEqual([zulu, alpha]);
    expect(playlists).toEqual([alpha, zulu]);
  });

  it("places playlists without confirmed broadcasts last and breaks ties by series name", () => {
    const alpha = playlist({ playlistId: "PL0000000001", seriesName: "Alpha" });
    const bravo = playlist({ playlistId: "PL0000000002", seriesName: "Bravo" });
    const tango = playlist({ playlistId: "PL0000000003", seriesName: "Tango" });
    const zulu = playlist({ playlistId: "PL0000000004", seriesName: "Zulu" });
    const operations = [
      operation(alpha, "2026-12-03T00:00:00.000Z", { broadcastId: undefined, status: "uncertain" }),
      operation(tango, "2026-12-02T00:00:00.000Z"),
      operation(zulu, "2026-12-02T00:00:00.000Z"),
    ];

    expect(orderPlaylistsByLastBroadcast([zulu, bravo, alpha, tango], operations)).toEqual([
      tango,
      zulu,
      alpha,
      bravo,
    ]);
  });
});
