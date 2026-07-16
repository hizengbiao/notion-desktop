import { describe, expect, it } from "vitest";
import { createLocalSyncState, enableConvexSync, markDirty, transitionSync } from "./syncState";

describe("sync state", () => {
  it("keeps local editing available before and after enabling Convex", () => {
    const local = markDirty(createLocalSyncState());
    expect(local.status).toBe("local-only");
    const enabled = enableConvexSync(local, "https://example.convex.cloud");
    expect(enabled.status).toBe("paused");
    expect(transitionSync(enabled, "synced").dirtyCount).toBe(0);
    expect(transitionSync(enabled, "error", "No network").error).toBe("No network");
  });
});
