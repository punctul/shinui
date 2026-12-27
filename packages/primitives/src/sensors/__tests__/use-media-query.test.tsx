import { describe, expect, test } from "bun:test";
import { act, renderHook } from "@testing-library/react";
import { renderToString } from "react-dom/server";
import { useMediaQuery } from "..";

describe("useMediaQuery", () => {
  test("returns default value when not matched", () => {
    const { result } = renderHook(() => useMediaQuery("(min-width: 2560px)", false));

    expect(result.current).toBe(false);
  });

  test("uses the server snapshot during SSR", () => {
    function Probe() {
      return <span>{String(useMediaQuery("(min-width: 1px)", true))}</span>;
    }

    expect(renderToString(<Probe />)).toContain("true");
  });

  test("shares one MediaQueryList per query across hook instances", () => {
    const originalMatchMedia = window.matchMedia;
    let created = 0;
    let added = 0;
    let removed = 0;
    window.matchMedia = (query: string) => {
      created++;
      return {
        matches: false,
        media: query,
        addEventListener: () => {
          added++;
        },
        removeEventListener: () => {
          removed++;
        },
      } as unknown as MediaQueryList;
    };

    try {
      const first = renderHook(() => useMediaQuery("(min-width: 320px)"));
      const second = renderHook(() => useMediaQuery("(min-width: 320px)"));

      expect(created).toBe(1);
      expect(added).toBe(1);

      first.unmount();
      expect(removed).toBe(0);
      second.unmount();
      expect(removed).toBe(1);
    } finally {
      window.matchMedia = originalMatchMedia;
    }
  });

  test("reacts to media query changes dynamically", () => {
    const originalMatchMedia = window.matchMedia;
    let currentMatches = false;
    const listeners = new Set<(e: { matches: boolean }) => void>();

    window.matchMedia = (query: string) =>
      ({
        get matches() {
          return currentMatches;
        },
        media: query,
        addEventListener: (_type: string, cb: (e: { matches: boolean }) => void) =>
          listeners.add(cb),
        removeEventListener: (_type: string, cb: (e: { matches: boolean }) => void) =>
          listeners.delete(cb),
      }) as unknown as MediaQueryList;

    try {
      const { result } = renderHook(() => useMediaQuery("(max-width: 600px)", false));

      expect(result.current).toBe(false);

      // Trigger media query change
      act(() => {
        currentMatches = true;
        for (const cb of listeners) {
          cb({ matches: true });
        }
      });

      expect(result.current).toBe(true);
    } finally {
      window.matchMedia = originalMatchMedia;
    }
  });
});
