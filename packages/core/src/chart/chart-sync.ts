"use client";

import { useCallback, useSyncExternalStore } from "react";

interface SyncEntry {
  owner: string;
  /** Normalized hover position in the 0..1 data domain. */
  position: number;
}

type Listener = () => void;

/**
 * Module-level crosshair sync store. Charts sharing a `syncId` publish their
 * hover position (normalized 0..1, so charts with different point counts align
 * correctly) and subscribe to the position owned by their peers.
 */
const syncStore = new Map<string, SyncEntry>();
const syncListeners = new Map<string, Set<Listener>>();

function emit(syncId: string): void {
  const listeners = syncListeners.get(syncId);
  if (listeners) {
    for (const listener of listeners) {
      listener();
    }
  }
}

/**
 * Publishes a normalized hover position for a sync group. `null` clears the
 * group, but only when the caller is the current owner, so one chart leaving
 * cannot wipe another chart that is still hovering.
 */
export function publishSyncPosition(syncId: string, owner: string, position: number | null): void {
  const current = syncStore.get(syncId);

  if (position === null) {
    if (current?.owner !== owner) return;
    syncStore.delete(syncId);
    emit(syncId);
    return;
  }

  if (current && current.owner === owner && current.position === position) return;
  syncStore.set(syncId, { owner, position });
  emit(syncId);
}

export function getSyncPosition(syncId: string): SyncEntry | null {
  return syncStore.get(syncId) ?? null;
}

/**
 * Subscribes to the hover position of other charts in the same `syncId` group
 * and converts it into a local data index. Returns null while the local chart
 * owns the hover or nobody in the group is hovering.
 */
export function useSyncChartIndex(
  syncId: string | undefined,
  owner: string,
  pointCount: number,
): number | null {
  const subscribe = useCallback(
    (onStoreChange: Listener) => {
      if (!syncId) return () => {};
      const listeners = syncListeners.get(syncId) ?? new Set<Listener>();
      listeners.add(onStoreChange);
      syncListeners.set(syncId, listeners);

      return () => {
        listeners.delete(onStoreChange);
        if (listeners.size === 0) {
          syncListeners.delete(syncId);
        }
      };
    },
    [syncId],
  );

  const getSnapshot = useCallback(() => {
    if (!syncId) return null;
    const entry = syncStore.get(syncId);
    if (!entry || entry.owner === owner) return null;
    return entry.position;
  }, [syncId, owner]);

  const position = useSyncExternalStore(subscribe, getSnapshot, () => null);

  if (position === null || pointCount <= 1) return null;
  return Math.round(position * (pointCount - 1));
}
