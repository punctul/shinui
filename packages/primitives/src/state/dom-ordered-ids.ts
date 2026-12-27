import { compareDocumentOrder } from "@punctul/shared/dom";
import { useCallback, useRef, useState } from "react";

function isSameOrder(a: readonly string[], b: readonly string[]): boolean {
  if (a.length !== b.length) return false;
  return a.every((entry, index) => entry === b[index]);
}

interface DomOrderedIds {
  order: string[];
  nodesRef: { current: Map<string, HTMLElement | null> };
  register: (id: string, node?: HTMLElement | null) => void;
  registerNode: (id: string, node: HTMLElement | null) => void;
  unregister: (id: string) => void;
}

/**
 * Id order maintenance for DOM-backed collections: first-seen order without a
 * node, document order when nodes are supplied, and batched single-snapshot
 * state updates so mounting/unmounting N items stays O(N) without duplicates.
 */
export function useDomOrderedIds(): DomOrderedIds {
  const [order, setOrder] = useState<string[]>([]);
  const nodesRef = useRef<Map<string, HTMLElement | null>>(new Map());

  const activeIdsRef = useRef<Map<string, number>>(new Map());
  const seqRef = useRef(0);
  const commitQueuedRef = useRef(false);

  const scheduleCommit = useCallback(() => {
    if (commitQueuedRef.current) return;
    commitQueuedRef.current = true;
    setOrder((prev) => {
      commitQueuedRef.current = false;
      const next = Array.from(activeIdsRef.current.keys());
      if (next.length > 1) {
        next.sort((a, b) => {
          const nodeA = nodesRef.current.get(a);
          const nodeB = nodesRef.current.get(b);
          if (nodeA && nodeB) {
            return compareDocumentOrder(nodeA, nodeB);
          }
          if (nodeA) return -1;
          if (nodeB) return 1;
          return (activeIdsRef.current.get(a) ?? 0) - (activeIdsRef.current.get(b) ?? 0);
        });
      }
      return isSameOrder(prev, next) ? prev : next;
    });
  }, []);

  const register = useCallback(
    (id: string, node?: HTMLElement | null) => {
      if (node) {
        nodesRef.current.set(id, node);
      }
      if (!activeIdsRef.current.has(id)) {
        activeIdsRef.current.set(id, ++seqRef.current);
      }
      scheduleCommit();
    },
    [scheduleCommit],
  );

  const registerNode = useCallback(
    (id: string, node: HTMLElement | null) => {
      if (node) {
        nodesRef.current.set(id, node);
      } else {
        nodesRef.current.delete(id);
      }
      if (activeIdsRef.current.has(id)) scheduleCommit();
    },
    [scheduleCommit],
  );

  const unregister = useCallback(
    (id: string) => {
      nodesRef.current.delete(id);
      if (!activeIdsRef.current.delete(id)) return;
      scheduleCommit();
    },
    [scheduleCommit],
  );

  return { order, nodesRef, register, registerNode, unregister };
}
