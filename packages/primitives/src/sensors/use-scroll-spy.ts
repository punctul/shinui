import { useEffect, useRef, useState } from "react";

export interface UseScrollSpyOptions {
  /**
   * Margin around the viewport used for intersection tests. The default keeps
   * the top ~80px (under a fixed header) out of the spy band and ignores the
   * bottom 60%, so the highlighted section matches what the reader sees.
   */
  rootMargin?: string;
  /**
   * Primitive key that forces re-observation when the section elements are
   * replaced but their ids stay the same (e.g. client-side navigation between
   * pages that share a table-of-contents shape). Pass the current pathname.
   */
  updateKey?: string | number;
}

/**
 * Tracks which anchored section is currently in the reading band of the
 * viewport. Purely headless: pass the section ids, get the active id back and
 * wire it to `aria-current` on your own links.
 *
 * Backed by a single `IntersectionObserver` (re-created only when the id list
 * or root margin actually changes). The active section is resolved in document
 * order of the provided ids, so highlighting stays deterministic regardless of
 * observer event order.
 */
export function useScrollSpy(
  ids: readonly string[],
  options: UseScrollSpyOptions = {},
): string | null {
  const { rootMargin = "-80px 0% -60% 0%", updateKey } = options;

  // Serialized key so inline-computed id arrays do not re-create the observer
  // on every render; the observer callback reads the latest ids from a ref.
  const idsKey = ids.join("\n");
  const idsRef = useRef(ids);
  idsRef.current = ids;

  const [activeId, setActiveId] = useState<string | null>(ids[0] ?? null);

  useEffect(() => {
    // `updateKey` intentionally forces re-observation when the section nodes
    // are replaced without changing their ids (client-side navigation).
    void updateKey;
    const currentIds = idsRef.current;
    setActiveId(currentIds[0] ?? null);
    // `idsKey` is the serialized form of `ids` — a deliberately stable
    // dependency so inline id arrays do not re-create the observer on render.
    if (idsKey.length === 0 || typeof window === "undefined") return;
    if (typeof IntersectionObserver === "undefined") return;

    const visible = new Set<string>();
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            visible.add(entry.target.id);
          } else {
            visible.delete(entry.target.id);
          }
        }
        for (const id of idsRef.current) {
          if (visible.has(id)) {
            setActiveId(id);
            return;
          }
        }
      },
      { rootMargin, threshold: 0 },
    );

    const elements: HTMLElement[] = [];
    for (const id of currentIds) {
      const element = document.getElementById(id);
      if (element) {
        elements.push(element);
        observer.observe(element);
      }
    }

    return () => {
      for (const element of elements) {
        observer.unobserve(element);
      }
      observer.disconnect();
    };
  }, [idsKey, rootMargin, updateKey]);

  return activeId;
}
