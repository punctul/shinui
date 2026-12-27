import { beforeEach, describe, expect, test } from "bun:test";
import { act, renderHook } from "@testing-library/react";
import { useLocalStorage } from "..";

describe("useLocalStorage", () => {
  beforeEach(() => {
    window.localStorage.clear();
  });

  test("initializes with provided fallback value", () => {
    const { result } = renderHook(() => useLocalStorage("test-key", "default-val"));

    expect(result.current[0]).toBe("default-val");
  });

  test("persists value into localStorage and updates state", () => {
    const { result } = renderHook(() => useLocalStorage("theme", "light"));

    expect(result.current[0]).toBe("light");

    act(() => {
      result.current[1]("dark");
    });

    expect(result.current[0]).toBe("dark");
    expect(window.localStorage.getItem("theme")).toBe(JSON.stringify("dark"));
  });

  test("supports function updater", () => {
    const { result } = renderHook(() => useLocalStorage("counter", 0));

    act(() => {
      result.current[1]((prev) => prev + 1);
    });

    expect(result.current[0]).toBe(1);
    expect(window.localStorage.getItem("counter")).toBe("1");
  });

  test("removes item from localStorage when removeValue is called", () => {
    const { result } = renderHook(() => useLocalStorage("session", "active"));

    act(() => {
      result.current[2](); // removeValue
    });

    expect(window.localStorage.getItem("session")).toBeNull();
  });

  test("synchronizes across instances with same key", () => {
    const hook1 = renderHook(() => useLocalStorage("shared-state", "foo"));
    const hook2 = renderHook(() => useLocalStorage("shared-state", "foo"));

    expect(hook1.result.current[0]).toBe("foo");
    expect(hook2.result.current[0]).toBe("foo");

    act(() => {
      hook1.result.current[1]("bar");
    });

    expect(hook1.result.current[0]).toBe("bar");
    expect(hook2.result.current[0]).toBe("bar");
  });

  test("preserves referential stability for complex objects when storage is unchanged", () => {
    window.localStorage.setItem("user-config", JSON.stringify({ theme: "dark", role: "admin" }));

    const { result, rerender } = renderHook(() =>
      useLocalStorage("user-config", { theme: "light", role: "guest" }),
    );

    const firstSnapshot = result.current[0];
    expect(firstSnapshot).toEqual({ theme: "dark", role: "admin" });

    // Rerender component without storage mutation
    rerender();
    const secondSnapshot = result.current[0];

    // Must be exact same object reference (Object.is) to avoid infinite loops in useSyncExternalStore
    expect(Object.is(firstSnapshot, secondSnapshot)).toBe(true);
  });

  test("keeps a stable reference for a complex fallback when the key is absent", () => {
    const { result, rerender } = renderHook(() =>
      // Inline object literal: a fresh reference on every render.
      useLocalStorage("missing-key", { theme: "light", role: "guest" }),
    );

    const first = result.current[0];
    expect(first).toEqual({ theme: "light", role: "guest" });

    rerender();
    const second = result.current[0];

    expect(Object.is(first, second)).toBe(true);
  });

  test("refreshes snapshot when key or deserializer changes and supports undefined", () => {
    window.localStorage.setItem("key-a", JSON.stringify("alpha"));
    window.localStorage.setItem("key-b", JSON.stringify("beta"));

    const { result, rerender } = renderHook(
      ({ storageKey, deserializer }: { storageKey: string; deserializer: (v: string) => string }) =>
        useLocalStorage<string | undefined>(storageKey, undefined, { deserializer }),
      {
        initialProps: {
          storageKey: "key-a",
          deserializer: (raw: string) => JSON.parse(raw) as string,
        },
      },
    );

    expect(result.current[0]).toBe("alpha");

    rerender({
      storageKey: "key-b",
      deserializer: (raw: string) => JSON.parse(raw) as string,
    });
    expect(result.current[0]).toBe("beta");

    rerender({
      storageKey: "key-b",
      deserializer: (raw: string) => `custom:${raw}`,
    });
    expect(result.current[0]).toBe('custom:"beta"');

    act(() => {
      result.current[1](undefined);
    });
    expect(window.localStorage.getItem("key-b")).toBeNull();
    expect(result.current[0]).toBeUndefined();
  });

  test("keeps in-memory state when localStorage throws", () => {
    const descriptor = Object.getOwnPropertyDescriptor(window, "localStorage");
    Object.defineProperty(window, "localStorage", {
      configurable: true,
      get() {
        throw new DOMException("Blocked", "SecurityError");
      },
    });
    try {
      const { result } = renderHook(() => useLocalStorage("blocked-key", "initial"));
      expect(result.current[0]).toBe("initial");

      act(() => {
        result.current[1]("next");
      });
      expect(result.current[0]).toBe("next");

      act(() => {
        result.current[1]((prev) => `${prev}!`);
      });
      expect(result.current[0]).toBe("next!");

      act(() => {
        result.current[2]();
      });
      expect(result.current[0]).toBe("initial");
    } finally {
      if (descriptor) Object.defineProperty(window, "localStorage", descriptor);
    }
  });

  test("keeps the in-memory value when a write throws, then persists later writes", () => {
    const { result } = renderHook(() => useLocalStorage("quota-key", "initial"));

    const originalSetItem = window.localStorage.setItem;
    window.localStorage.setItem = () => {
      throw new DOMException("Quota exceeded", "QuotaExceededError");
    };
    try {
      act(() => {
        result.current[1]("next");
      });
      expect(result.current[0]).toBe("next");
    } finally {
      window.localStorage.setItem = originalSetItem;
    }

    act(() => {
      result.current[1]("after");
    });
    expect(result.current[0]).toBe("after");
    expect(window.localStorage.getItem("quota-key")).toBe(JSON.stringify("after"));
  });

  test("caches deserialized shape and tolerates SecurityError in storage listener", () => {
    const { result } = renderHook(() =>
      useLocalStorage("date-key", "init", {
        serializer: (v) => JSON.stringify(v),
        deserializer: (raw) => `parsed:${JSON.parse(raw)}`,
      }),
    );

    act(() => {
      result.current[1]("hello");
    });
    expect(result.current[0]).toBe("parsed:hello");

    const descriptor = Object.getOwnPropertyDescriptor(window, "localStorage");
    Object.defineProperty(window, "localStorage", {
      configurable: true,
      get() {
        throw new DOMException("Blocked", "SecurityError");
      },
    });
    try {
      expect(() => {
        const storageEvent = Object.assign(new Event("storage"), {
          key: "date-key",
          storageArea: {},
        });
        window.dispatchEvent(storageEvent);
      }).not.toThrow();
    } finally {
      if (descriptor) Object.defineProperty(window, "localStorage", descriptor);
    }
  });

  test("recovers from an unpersisted write when an external or sibling write succeeds", () => {
    const hook1 = renderHook(() => useLocalStorage("recover-key", "initial"));
    const hook2 = renderHook(() => useLocalStorage("recover-key", "initial"));

    const originalSetItem = window.localStorage.setItem;
    window.localStorage.setItem = () => {
      throw new DOMException("Quota exceeded", "QuotaExceededError");
    };
    try {
      act(() => {
        hook1.result.current[1]("unpersisted");
      });
      expect(hook1.result.current[0]).toBe("unpersisted");
      expect(hook2.result.current[0]).toBe("unpersisted");
    } finally {
      window.localStorage.setItem = originalSetItem;
    }

    act(() => {
      hook2.result.current[1]("recovered");
    });
    expect(hook1.result.current[0]).toBe("recovered");
    expect(hook2.result.current[0]).toBe("recovered");
  });

  test("keeps sibling hooks in sync when localStorage is blocked", () => {
    const descriptor = Object.getOwnPropertyDescriptor(window, "localStorage");
    Object.defineProperty(window, "localStorage", {
      configurable: true,
      get() {
        throw new DOMException("Blocked", "SecurityError");
      },
    });
    try {
      const hook1 = renderHook(() => useLocalStorage("blocked-sync-key", "a"));
      const hook2 = renderHook(() => useLocalStorage("blocked-sync-key", "a"));

      act(() => {
        hook1.result.current[1]("b");
      });
      expect(hook1.result.current[0]).toBe("b");
      expect(hook2.result.current[0]).toBe("b");

      act(() => {
        hook2.result.current[2]();
      });
      expect(hook1.result.current[0]).toBe("a");
      expect(hook2.result.current[0]).toBe("a");
    } finally {
      if (descriptor) Object.defineProperty(window, "localStorage", descriptor);
    }
  });
});
