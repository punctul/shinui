import { type RefCallback, useCallback, useRef, useState } from "react";

export interface UseHoverOptions {
  enterDelay?: number;
  leaveDelay?: number;
}

/**
 * Tracks hover state on an element using Pointer Events with enter/leave delays.
 *
 * Returns a **callback ref** so listeners attach whenever the node mounts (a
 * `RefObject` would silently miss conditionally rendered / portalled nodes), and
 * a React 19 cleanup detaches them on unmount or ref change.
 */
export function useHover<T extends HTMLElement = HTMLElement>(
  options: UseHoverOptions = {},
): [RefCallback<T>, boolean] {
  const { enterDelay = 0, leaveDelay = 0 } = options;
  const [isHovered, setIsHovered] = useState(false);
  const enterTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const leaveTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const ref = useCallback<RefCallback<T>>(
    (node) => {
      if (!node || typeof window === "undefined") return undefined;

      const clearTimers = () => {
        if (enterTimerRef.current !== null) {
          clearTimeout(enterTimerRef.current);
          enterTimerRef.current = null;
        }
        if (leaveTimerRef.current !== null) {
          clearTimeout(leaveTimerRef.current);
          leaveTimerRef.current = null;
        }
      };

      const handlePointerEnter = () => {
        if (leaveTimerRef.current !== null) {
          clearTimeout(leaveTimerRef.current);
          leaveTimerRef.current = null;
        }
        if (enterDelay > 0) {
          enterTimerRef.current = setTimeout(() => {
            setIsHovered(true);
            enterTimerRef.current = null;
          }, enterDelay);
        } else {
          setIsHovered(true);
        }
      };

      const handlePointerLeave = () => {
        if (enterTimerRef.current !== null) {
          clearTimeout(enterTimerRef.current);
          enterTimerRef.current = null;
        }
        if (leaveDelay > 0) {
          leaveTimerRef.current = setTimeout(() => {
            setIsHovered(false);
            leaveTimerRef.current = null;
          }, leaveDelay);
        } else {
          setIsHovered(false);
        }
      };

      node.addEventListener("pointerenter", handlePointerEnter);
      node.addEventListener("pointerleave", handlePointerLeave);

      return () => {
        node.removeEventListener("pointerenter", handlePointerEnter);
        node.removeEventListener("pointerleave", handlePointerLeave);
        clearTimers();
      };
    },
    [enterDelay, leaveDelay],
  );

  return [ref, isHovered];
}
