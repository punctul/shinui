import { describe, expect, mock, test } from "bun:test";
import { act, renderHook } from "@testing-library/react";
import { useDelayedClose } from "../hooks/use-delayed-close";

describe("useDelayedClose", () => {
  test("closes after the grace period", async () => {
    const close = mock();
    const { result } = renderHook(() => useDelayedClose(10, close));

    act(() => result.current.scheduleClose());
    await act(async () => {
      await new Promise((resolve) => setTimeout(resolve, 20));
    });

    expect(close).toHaveBeenCalledTimes(1);
  });

  test("cancelClose prevents a pending close", async () => {
    const close = mock();
    const { result } = renderHook(() => useDelayedClose(10, close));

    act(() => result.current.scheduleClose());
    act(() => result.current.cancelClose());
    await act(async () => {
      await new Promise((resolve) => setTimeout(resolve, 20));
    });

    expect(close).not.toHaveBeenCalled();
  });

  test("clears the timer on unmount", async () => {
    const close = mock();
    const { result, unmount } = renderHook(() => useDelayedClose(20, close));

    act(() => result.current.scheduleClose());
    unmount();
    await new Promise((resolve) => setTimeout(resolve, 40));

    expect(close).not.toHaveBeenCalled();
  });
});
