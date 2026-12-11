import { useEffect, useState } from "react";

export interface ElementBounds {
  width: number;
  height: number;
  top: number;
  left: number;
  right: number;
  bottom: number;
}

const defaultBounds: ElementBounds = {
  width: 0,
  height: 0,
  top: 0,
  left: 0,
  right: 0,
  bottom: 0,
};

/**
 * Element size measurement via native ResizeObserver, plus the viewport position
 * captured at the last resize. `width`/`height` are content-box sizes.
 *
 * Position (`top`/`left`/`right`/`bottom`) does not update while the page or a
 * parent scrolls; re-read `getBoundingClientRect()` when you need a live position.
 */
export function useMeasure<E extends HTMLElement = HTMLElement>(): [
  (node: E | null) => void,
  ElementBounds,
] {
  const [bounds, setBounds] = useState<ElementBounds>(defaultBounds);
  const [element, setElement] = useState<E | null>(null);

  useEffect(() => {
    if (!element) {
      setBounds(defaultBounds);
      return;
    }

    const update = (rect: DOMRectReadOnly) => {
      setBounds({
        width: rect.width,
        height: rect.height,
        top: rect.top,
        left: rect.left,
        right: rect.right,
        bottom: rect.bottom,
      });
    };

    if (typeof ResizeObserver === "undefined") {
      update(element.getBoundingClientRect());
      return;
    }

    const observer = new ResizeObserver((entries) => {
      const entry = entries[0];
      if (!entry) return;
      // `contentRect` is the authoritative size signal; `getBoundingClientRect`
      // supplies the (viewport-relative) position that `contentRect` omits.
      const target = entry.target;
      const rect =
        typeof target.getBoundingClientRect === "function" ? target.getBoundingClientRect() : null;
      const { width, height } = entry.contentRect;
      setBounds({
        width,
        height,
        top: rect ? rect.top : 0,
        left: rect ? rect.left : 0,
        right: rect ? rect.right : width,
        bottom: rect ? rect.bottom : height,
      });
    });

    observer.observe(element);

    return () => {
      observer.disconnect();
    };
  }, [element]);

  return [setElement, bounds];
}
