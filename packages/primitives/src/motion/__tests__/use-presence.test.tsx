import { describe, expect, mock, test } from "bun:test";
import { act, render, renderHook } from "@testing-library/react";
import { useEffect } from "react";
import { usePresence } from "..";
import { watchExit } from "../use-presence";

function createAnimatedNode(): HTMLElement {
  const node = document.createElement("div");
  // Computed styles are all zero in happy-dom, so waitForExit resolves via the
  // duration-derived timeout almost immediately.
  document.body.appendChild(node);
  return node;
}

describe("usePresence", () => {
  test("stays present while open", () => {
    const { result } = renderHook(() => usePresence(true));
    expect(result.current.present).toBe(true);
  });

  test("is not present when never opened", () => {
    const { result } = renderHook(() => usePresence(false));
    expect(result.current.present).toBe(false);
  });

  test("commits content in the same commit that open flips true", () => {
    // Logged from effects: only committed renders run effects, and effects are
    // also where `useFloating` computes positioning.
    const commits: Array<{ open: boolean; present: boolean }> = [];
    function Probe({ open }: { open: boolean }) {
      const { present } = usePresence(open);
      useEffect(() => {
        commits.push({ open, present });
      });
      return null;
    }

    const { rerender } = render(<Probe open={false} />);
    commits.length = 0;
    rerender(<Probe open />);

    // Regression: if `present` only flips in a follow-up effect, the commit
    // handling the first `open` has no content and `useFloating` positions
    // against a missing node (overlay stuck at the top-left corner).
    expect(commits.some((entry) => entry.open && !entry.present)).toBe(false);
  });

  test("keeps the node mounted during the exit window, then unmounts", async () => {
    const onExitComplete = mock(() => {});
    const { result, rerender } = renderHook(
      ({ open }: { open: boolean }) => usePresence(open, { onExitComplete }),
      { initialProps: { open: true } },
    );

    const node = createAnimatedNode();
    act(() => {
      result.current.ref.current = node;
    });

    rerender({ open: false });
    expect(result.current.present).toBe(true);

    await act(async () => {
      await new Promise((resolve) => setTimeout(resolve, 60));
    });

    expect(result.current.present).toBe(false);
    expect(onExitComplete).toHaveBeenCalledTimes(1);
  });

  test("re-opening during exit cancels the pending unmount", async () => {
    const onExitComplete = mock(() => {});
    const { result, rerender } = renderHook(
      ({ open }: { open: boolean }) => usePresence(open, { onExitComplete }),
      { initialProps: { open: true } },
    );

    const node = createAnimatedNode();
    act(() => {
      result.current.ref.current = node;
    });

    rerender({ open: false });
    rerender({ open: true });

    await act(async () => {
      await new Promise((resolve) => setTimeout(resolve, 60));
    });

    expect(result.current.present).toBe(true);
    expect(onExitComplete).not.toHaveBeenCalled();
  });

  test("render consumers can unmount children based on present", async () => {
    function Panel({ open }: { open: boolean }) {
      const { present, ref } = usePresence<HTMLDivElement>(open);
      if (!present) return null;
      return <div ref={ref} data-state={open ? "open" : "closed"} />;
    }

    const { rerender, container } = render(<Panel open />);
    expect(container.querySelector("div")).not.toBeNull();

    rerender(<Panel open={false} />);
    expect(container.querySelector("div")).not.toBeNull();

    await act(async () => {
      await new Promise((resolve) => setTimeout(resolve, 60));
    });
    expect(container.querySelector("div")).toBeNull();
  });

  test("pairs duration with matching delay per animation layer and cancels watchExit on cleanup", async () => {
    const pairedNode = createAnimatedNode();
    pairedNode.style.animationDuration = "10ms, 50ms";
    pairedNode.style.animationDelay = "50ms, 0ms";
    const completed = mock();
    watchExit(pairedNode, completed);

    await act(async () => {
      await new Promise((resolve) => setTimeout(resolve, 90));
    });
    // Paired total is max(10+50, 50+0) = 60ms (+16ms buffer = 76ms), not max(10,50)+max(50,0) = 100ms.
    expect(completed).toHaveBeenCalledTimes(1);

    const node = createAnimatedNode();
    node.style.animationDuration = "10ms, 50ms";
    node.style.animationDelay = "50ms, 0ms";
    const finished = mock();
    const cancel = watchExit(node, finished);
    cancel();

    await act(async () => {
      await new Promise((resolve) => setTimeout(resolve, 90));
    });
    expect(finished).not.toHaveBeenCalled();
  });
});
