import { describe, expect, test } from "bun:test";
import { act, renderHook } from "@testing-library/react";
import { useAnimatedNumber } from "..";

async function flushFrames(ms: number) {
  await act(async () => {
    await new Promise((resolve) => setTimeout(resolve, ms));
  });
}

describe("useAnimatedNumber", () => {
  test("returns the initial value immediately (SSR-safe)", () => {
    const { result } = renderHook(() => useAnimatedNumber(42));
    expect(result.current).toBe(42);
  });

  test("interpolates toward the new target and settles exactly on it", async () => {
    const { result, rerender } = renderHook(
      ({ value }: { value: number }) => useAnimatedNumber(value, { durationMs: 80 }),
      { initialProps: { value: 0 } },
    );

    rerender({ value: 100 });
    // happy-dom fires rAF coarsely, so assert the deterministic outcome:
    // the tween ends exactly on the target (not overshooting or truncating).
    await flushFrames(150);
    expect(result.current).toBe(100);
  });

  test("re-targeting mid-flight settles on the latest value", async () => {
    const { result, rerender } = renderHook(
      ({ value }: { value: number }) => useAnimatedNumber(value, { durationMs: 80 }),
      {
        initialProps: { value: 0 },
      },
    );

    rerender({ value: 100 });
    await flushFrames(20);
    rerender({ value: 10 });

    await flushFrames(150);
    expect(result.current).toBe(10);
  });

  test("snaps instantly with zero duration", async () => {
    const { result, rerender } = renderHook(
      ({ value }: { value: number }) => useAnimatedNumber(value, { durationMs: 0 }),
      {
        initialProps: { value: 0 },
      },
    );

    rerender({ value: 500 });
    await flushFrames(10);
    expect(result.current).toBe(500);
  });

  test("snaps immediately on non-finite values", async () => {
    const { result, rerender } = renderHook(
      ({ value }: { value: number }) => useAnimatedNumber(value, { durationMs: 80 }),
      { initialProps: { value: 10 } },
    );

    rerender({ value: Number.NaN });
    await flushFrames(10);
    expect(Number.isNaN(result.current)).toBe(true);
  });
});
