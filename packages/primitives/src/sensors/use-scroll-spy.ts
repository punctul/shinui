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
    setActiveId((previous) => {
      if (previous !== null && currentIds.includes(previous)) return previous;
      return currentIds[0] ?? null;
    });
    // `idsKey` is the serialized form of `ids` — a deliberately stable
    // dependency so inline id arrays do not re-create the observer on render.
    if (idsKey.length === 0 || typeof window === "undefined") return;

    const rawTopMargin = rootMargin.split(/\s+/)[0] ?? "-80px";
    const parsedTop = Number.parseFloat(rawTopMargin);
    const getReadingOffset = () => {
      if (!Number.isFinite(parsedTop)) return 80;
      if (rawTopMargin.endsWith("%")) {
        return (Math.abs(parsedTop) / 100) * window.innerHeight;
      }
      return Math.abs(parsedTop);
    };

    const elements = new Map<string, HTMLElement>();
    const visible = new Set<string>();
    let layoutDistinct: boolean | null = null;
    let observer: IntersectionObserver | null = null;

    const syncElements = () => {
      let changed = false;
      const next = new Map<string, HTMLElement>();
      for (const id of idsRef.current) {
        const element = document.getElementById(id);
        if (!element?.isConnected || element.hidden) continue;
        next.set(id, element);
      }
      for (const [id, element] of elements) {
        if (next.get(id) === element) continue;
        observer?.unobserve(element);
        elements.delete(id);
        visible.delete(id);
        changed = true;
      }
      for (const [id, element] of next) {
        if (elements.get(id) === element) continue;
        elements.set(id, element);
        observer?.observe(element);
        changed = true;
      }
      if (changed) layoutDistinct = null;
    };

    const orderedElements = () => {
      const list: HTMLElement[] = [];
      for (const id of idsRef.current) {
        const element = elements.get(id);
        if (element?.isConnected && !element.hidden) list.push(element);
      }
      return list;
    };

    const hasDistinctLayout = () => {
      if (layoutDistinct !== null) return layoutDistinct;
      const current = orderedElements();
      if (current.length < 2) {
        layoutDistinct = false;
        return false;
      }
      const firstTop = current[0]?.getBoundingClientRect().top ?? 0;
      layoutDistinct = current.some((el) => el.getBoundingClientRect().top !== firstTop);
      return layoutDistinct;
    };

    const resolveActive = () => {
      syncElements();
      const idsNow = idsRef.current;
      if (idsNow.length === 0) return;

      const scrollBottom = window.innerHeight + window.scrollY;
      const docHeight = document.documentElement.scrollHeight;
      if (docHeight > window.innerHeight && scrollBottom >= docHeight - 4) {
        const current = orderedElements();
        const lastElement = current[current.length - 1];
        const lastMounted =
          lastElement?.id ??
          idsNow.toReversed().find((id) => {
            const element = document.getElementById(id);
            return element?.isConnected && !element.hidden;
          });
        if (lastMounted) {
          setActiveId(lastMounted);
          return;
        }
      }

      if (hasDistinctLayout()) {
        const ordered = orderedElements();
        const readingOffset = getReadingOffset();
        let active: string | null = null;
        for (const el of ordered) {
          if (el.getBoundingClientRect().top <= readingOffset + 4) {
            active = el.id;
          } else {
            break;
          }
        }
        setActiveId(active ?? ordered[0]?.id ?? idsNow[0] ?? null);
        return;
      }

      if (observer) {
        for (const id of idsNow) {
          if (visible.has(id)) {
            setActiveId(id);
            return;
          }
        }
      }
    };

    if (typeof IntersectionObserver !== "undefined") {
      observer = new IntersectionObserver(
        (entries) => {
          for (const entry of entries) {
            if (entry.isIntersecting) {
              visible.add(entry.target.id);
            } else {
              visible.delete(entry.target.id);
            }
          }
          resolveActive();
        },
        { rootMargin, threshold: 0 },
      );
    }

    syncElements();

    let rafId: number | null = null;
    const onScrollOrResize = () => {
      if (rafId !== null) return;
      rafId = requestAnimationFrame(() => {
        rafId = null;
        resolveActive();
      });
    };
    const onResize = () => {
      layoutDistinct = null;
      onScrollOrResize();
    };

    window.addEventListener("scroll", onScrollOrResize, { passive: true });
    window.addEventListener("resize", onResize, { passive: true });

    let mutationFrame: number | null = null;
    const mutationRoot = document.body ?? document.documentElement;
    const touchesTrackedElement = (records: MutationRecord[]) => {
      if (elements.size < idsRef.current.length) return true;
      for (const record of records) {
        if (record.type === "attributes" && record.target instanceof Element) {
          if (elements.has(record.target.id) || idsRef.current.includes(record.target.id)) {
            return true;
          }
          continue;
        }
        for (const el of elements.values()) {
          if (
            record.target === el ||
            el.contains(record.target) ||
            Array.from(record.removedNodes).some((n) => n === el || n.contains(el)) ||
            Array.from(record.addedNodes).some((n) => n === el || n.contains(el))
          ) {
            return true;
          }
        }
      }
      return false;
    };
    const mutationObserver =
      typeof MutationObserver === "undefined" || !mutationRoot
        ? null
        : new MutationObserver((records) => {
            if (!touchesTrackedElement(records)) return;
            if (mutationFrame !== null) return;
            if (typeof requestAnimationFrame === "function") {
              mutationFrame = requestAnimationFrame(() => {
                mutationFrame = null;
                resolveActive();
              });
            } else {
              resolveActive();
            }
          });
    mutationObserver?.observe(mutationRoot, {
      childList: true,
      subtree: true,
      attributes: true,
      attributeFilter: ["hidden"],
    });

    if (hasDistinctLayout() || window.scrollY > 0) {
      resolveActive();
    }

    return () => {
      if (rafId !== null) cancelAnimationFrame(rafId);
      if (mutationFrame !== null) cancelAnimationFrame(mutationFrame);
      mutationObserver?.disconnect();
      window.removeEventListener("scroll", onScrollOrResize);
      window.removeEventListener("resize", onResize);
      if (observer) {
        for (const element of elements.values()) {
          observer.unobserve(element);
        }
        observer.disconnect();
      }
    };
  }, [idsKey, rootMargin, updateKey]);

  return activeId;
}
