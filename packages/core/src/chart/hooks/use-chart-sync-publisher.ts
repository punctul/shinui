"use client";

import { useEffect } from "react";
import { publishSyncPosition } from "../utils/chart-sync";

export interface UseChartSyncPublisherOptions {
  syncId: string | undefined;
  ownerId: string;
  hoverIndex: number | null;
  pointCount: number;
}

export function useChartSyncPublisher({
  syncId,
  ownerId,
  hoverIndex,
  pointCount,
}: UseChartSyncPublisherOptions): void {
  // Publish a normalized position so peers with different point counts align.
  useEffect(() => {
    if (!syncId) return;
    const position =
      hoverIndex === null ? null : pointCount > 1 ? hoverIndex / (pointCount - 1) : 0;
    publishSyncPosition(syncId, ownerId, position);
  }, [syncId, ownerId, hoverIndex, pointCount]);

  // Clear only on unmount / syncId change, and only when this chart is the owner.
  useEffect(() => {
    if (!syncId) return;
    return () => publishSyncPosition(syncId, ownerId, null);
  }, [syncId, ownerId]);
}
