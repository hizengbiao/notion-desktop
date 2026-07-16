import type { SyncSettings, SyncStatus } from "../../lib/domain";

export function createLocalSyncState(): SyncSettings {
  return { enabled: false, convexUrl: "", status: "local-only", dirtyCount: 0 };
}

export function enableConvexSync(state: SyncSettings, convexUrl: string): SyncSettings {
  return { ...state, enabled: true, convexUrl, status: "paused", error: undefined };
}

export function markDirty(state: SyncSettings, count = 1): SyncSettings {
  if (!state.enabled) return { ...state, dirtyCount: state.dirtyCount + count, status: "local-only" };
  return { ...state, dirtyCount: state.dirtyCount + count, status: "paused" };
}

export function transitionSync(state: SyncSettings, status: SyncStatus, error?: string): SyncSettings {
  return {
    ...state,
    status,
    error,
    dirtyCount: status === "synced" ? 0 : state.dirtyCount,
    lastSyncedAt: status === "synced" ? new Date().toISOString() : state.lastSyncedAt,
  };
}
