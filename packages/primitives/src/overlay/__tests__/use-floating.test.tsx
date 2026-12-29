import { describe, expect, mock, test } from "bun:test";
import type { Placement } from "@floating-ui/dom";
import { render, screen } from "@testing-library/react";
import { useRef } from "react";
import { type FloatingPosition, useFloating } from "../use-floating";

function Fixture({
  open,
  placement = "bottom",
  withArrow = false,
  onPosition,
}: {
  open: boolean;
  placement?: Placement;
  withArrow?: boolean;
  onPosition?: (position: FloatingPosition) => void;
}) {
  const triggerRef = useRef<HTMLButtonElement>(null);
  const contentRef = useRef<HTMLDivElement>(null);
  const arrowRef = useRef<HTMLSpanElement>(null);
  useFloating({
    open,
    referenceRef: triggerRef,
    contentRef,
    placement,
    offset: 4,
    arrowRef: withArrow ? arrowRef : undefined,
    onPosition,
  });
  return (
    <>
      <button ref={triggerRef} type="button">
        trigger
      </button>
      <div ref={contentRef} data-testid="content">
        content
        {withArrow ? <span ref={arrowRef} data-testid="arrow" /> : null}
      </div>
    </>
  );
}

function ThemedFixture({
  open,
  theme,
  dir,
}: {
  open: boolean;
  theme: string;
  dir?: "ltr" | "rtl";
}) {
  const triggerRef = useRef<HTMLButtonElement>(null);
  const contentRef = useRef<HTMLDivElement>(null);
  useFloating({ open, referenceRef: triggerRef, contentRef });
  return (
    <>
      <div data-theme={theme} dir={dir}>
        <button ref={triggerRef} type="button" style={dir ? { direction: dir } : undefined}>
          trigger
        </button>
      </div>
      <div ref={contentRef} data-testid="themed-content">
        content
      </div>
    </>
  );
}

const flush = () => new Promise((resolve) => setTimeout(resolve, 30));

describe("useFloating (shared anchored-floating engine)", () => {
  test("computes a position and calls onPosition when open", async () => {
    const onPosition = mock();
    render(<Fixture open onPosition={onPosition} />);

    expect(screen.getByTestId("content").getAttribute("data-positioned")).toBe("false");

    await flush();

    expect(onPosition).toHaveBeenCalled();
    const [position] = onPosition.mock.calls[0] as [FloatingPosition];
    expect(position.reference).toBeDefined();
    expect(position.content).toBeDefined();
    expect(typeof position.x).toBe("number");
    expect(typeof position.y).toBe("number");
    expect(position.middlewareData).toBeDefined();
    expect(position.content.getAttribute("data-positioned")).toBe("true");
  });

  test("sets alignment-aware transformOrigin and directional enter offsets", async () => {
    const { rerender } = render(<Fixture open placement="bottom-start" />);
    await flush();

    const content = screen.getByTestId("content");
    expect(content.style.transformOrigin).toBe("left top");
    expect(content.style.getPropertyValue("--shin-anchor-origin")).toBe("left top");
    expect(content.style.getPropertyValue("--shin-enter-x")).toBe("0px");
    expect(content.style.getPropertyValue("--shin-enter-y")).toBe("-4px");

    rerender(<Fixture open placement="top-end" />);
    await flush();

    expect(content.style.transformOrigin).toBe("right bottom");
    expect(content.style.getPropertyValue("--shin-enter-y")).toBe("4px");
  });

  test("populates middlewareData.arrow and arrow coordinates when arrowRef is provided", async () => {
    const onPosition = mock();
    render(<Fixture open withArrow onPosition={onPosition} />);
    await flush();

    const [position] = onPosition.mock.calls[0] as [FloatingPosition];
    expect(position.middlewareData?.arrow).toBeDefined();
    expect(screen.getByTestId("arrow").style.left).toMatch(/px$/);
  });

  test("does not compute a position while closed", async () => {
    const onPosition = mock();
    render(<Fixture open={false} onPosition={onPosition} />);

    await flush();

    expect(onPosition).not.toHaveBeenCalled();
  });

  test("stops updating after unmount without throwing", async () => {
    const onPosition = mock();
    const { unmount } = render(<Fixture open onPosition={onPosition} />);
    await flush();

    expect(() => unmount()).not.toThrow();
  });

  test("keeps an inherited theme during close and refreshes it on reopen", async () => {
    const { rerender } = render(<ThemedFixture open theme="dark" />);
    await flush();

    const content = screen.getByTestId("themed-content");
    expect(content.getAttribute("data-theme")).toBe("dark");

    rerender(<ThemedFixture open={false} theme="dark" />);
    await flush();
    expect(content.getAttribute("data-theme")).toBe("dark");

    rerender(<ThemedFixture open theme="light" />);
    await flush();

    expect(content.getAttribute("data-theme")).toBe("light");
  });

  test("keeps an inherited dir during close and refreshes it on reopen", async () => {
    const { rerender } = render(<ThemedFixture open theme="dark" dir="rtl" />);
    await flush();

    const content = screen.getByTestId("themed-content");
    expect(content.getAttribute("dir")).toBe("rtl");

    rerender(<ThemedFixture open={false} theme="dark" dir="rtl" />);
    await flush();
    expect(content.getAttribute("dir")).toBe("rtl");

    rerender(<ThemedFixture open theme="dark" dir="ltr" />);
    await flush();

    expect(content.getAttribute("dir")).toBeNull();
  });

  test("re-positions when contentRef swaps to a new DOM node while open", async () => {
    function SwappingFixture({ swapped }: { swapped: boolean }) {
      const triggerRef = useRef<HTMLButtonElement>(null);
      const contentRef = useRef<HTMLDivElement>(null);
      useFloating({ open: true, referenceRef: triggerRef, contentRef });
      return (
        <>
          <button ref={triggerRef} type="button">
            trigger
          </button>
          {swapped ? (
            <div key="b" ref={contentRef} data-testid="content-b">
              B
            </div>
          ) : (
            <div key="a" ref={contentRef} data-testid="content-a">
              A
            </div>
          )}
        </>
      );
    }

    const { rerender } = render(<SwappingFixture swapped={false} />);
    await flush();
    expect(screen.getByTestId("content-a").getAttribute("data-positioned")).toBe("true");

    rerender(<SwappingFixture swapped />);
    await flush();
    const contentB = screen.getByTestId("content-b");
    expect(contentB.getAttribute("data-positioned")).toBe("true");
    expect(contentB.style.position).toBe("absolute");
  });
});
