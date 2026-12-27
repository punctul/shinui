"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import type { TreeLoadStatus, TreeNode } from "./types";

interface UseTreeLazyOptions<TData> {
  items: readonly TreeNode<TData>[];
  loadChildren?: ((node: TreeNode<TData>) => Promise<readonly TreeNode<TData>[]>) | undefined;
  onLoadError?: ((node: TreeNode<TData>, error: unknown) => void) | undefined;
}

function collectItemKeys<TData>(
  nodes: readonly TreeNode<TData>[],
  loadedChildren: ReadonlyMap<string, readonly TreeNode<TData>[]>,
  keys: Set<string>,
): void {
  for (const node of nodes) {
    if (keys.has(node.key)) continue;
    keys.add(node.key);
    if (node.children && node.children.length > 0) {
      collectItemKeys(node.children, loadedChildren, keys);
    }
    const loaded = loadedChildren.get(node.key);
    if (loaded && loaded.length > 0) {
      collectItemKeys(loaded, loadedChildren, keys);
    }
  }
}

export function useTreeLazy<TData>({
  items,
  loadChildren,
  onLoadError,
}: UseTreeLazyOptions<TData>) {
  const [loadedChildren, setLoadedChildren] = useState<
    ReadonlyMap<string, readonly TreeNode<TData>[]>
  >(() => new Map());
  const [statusByKey, setStatusByKey] = useState<ReadonlyMap<string, TreeLoadStatus>>(
    () => new Map(),
  );

  const loadedRef = useRef<Map<string, readonly TreeNode<TData>[]>>(new Map());
  const statusRef = useRef<Map<string, TreeLoadStatus>>(new Map());
  const tokenRef = useRef<Map<string, number>>(new Map());
  const requestSeqRef = useRef(0);
  const mountedRef = useRef(true);
  const loadChildrenRef = useRef(loadChildren);
  loadChildrenRef.current = loadChildren;
  const onLoadErrorRef = useRef(onLoadError);
  onLoadErrorRef.current = onLoadError;

  const itemKeys = useMemo(() => {
    const keys = new Set<string>();
    collectItemKeys(items, loadedChildren, keys);
    return keys;
  }, [items, loadedChildren]);
  const itemKeysRef = useRef(itemKeys);
  itemKeysRef.current = itemKeys;

  const updateStatus = useCallback((key: string, status: TreeLoadStatus | null) => {
    const next = new Map(statusRef.current);
    if (status === null) {
      next.delete(key);
    } else {
      next.set(key, status);
    }
    statusRef.current = next;
    setStatusByKey(next);
  }, []);

  const startLoad = useCallback(
    (node: TreeNode<TData>) => {
      const loader = loadChildrenRef.current;
      if (!loader) return;
      const key = node.key;
      const token = ++requestSeqRef.current;
      tokenRef.current.set(key, token);
      updateStatus(key, "loading");

      const isCurrent = () => mountedRef.current && tokenRef.current.get(key) === token;
      const fail = (error: unknown) => {
        if (!isCurrent()) return;
        updateStatus(key, "error");
        onLoadErrorRef.current?.(node, error);
      };

      let result: Promise<readonly TreeNode<TData>[]>;
      try {
        result = loader(node);
      } catch (error) {
        fail(error);
        return;
      }

      result.then((children) => {
        if (!isCurrent()) return;
        if (!itemKeysRef.current.has(key)) {
          updateStatus(key, null);
          return;
        }
        const nextLoaded = new Map(loadedRef.current);
        nextLoaded.set(key, children);
        loadedRef.current = nextLoaded;
        const nextKeys = new Set(itemKeysRef.current);
        collectItemKeys(children, nextLoaded, nextKeys);
        itemKeysRef.current = nextKeys;
        setLoadedChildren(nextLoaded);
        updateStatus(key, null);
      }, fail);
    },
    [updateStatus],
  );

  // One request per expanded lazy node; status/load refs guard StrictMode and
  // repeated renders synchronously.
  const ensureLoaded = useCallback(
    (node: TreeNode<TData>) => {
      if (!loadChildrenRef.current) return;
      if (loadedRef.current.has(node.key) || statusRef.current.has(node.key)) return;
      startLoad(node);
    },
    [startLoad],
  );

  useEffect(() => {
    mountedRef.current = true;
    return () => {
      mountedRef.current = false;
    };
  }, []);

  // Drop cached/status entries whose node left `items`; bump tokens so pending
  // resolutions for removed nodes are ignored.
  useEffect(() => {
    let loadedChanged = false;
    for (const key of loadedRef.current.keys()) {
      if (!itemKeys.has(key)) {
        loadedChanged = true;
        break;
      }
    }
    if (loadedChanged) {
      const next = new Map<string, readonly TreeNode<TData>[]>();
      for (const [key, value] of loadedRef.current) {
        if (itemKeys.has(key)) next.set(key, value);
      }
      loadedRef.current = next;
      setLoadedChildren(next);
    }

    let statusChanged = false;
    for (const key of statusRef.current.keys()) {
      if (!itemKeys.has(key)) {
        statusChanged = true;
        break;
      }
    }
    if (statusChanged) {
      const next = new Map<string, TreeLoadStatus>();
      for (const [key, value] of statusRef.current) {
        if (itemKeys.has(key)) next.set(key, value);
      }
      statusRef.current = next;
      setStatusByKey(next);
    }

    for (const key of tokenRef.current.keys()) {
      if (!itemKeys.has(key)) tokenRef.current.delete(key);
    }
  }, [itemKeys]);

  return {
    loadedChildren,
    statusByKey,
    ensureLoaded,
    retry: startLoad,
  };
}
