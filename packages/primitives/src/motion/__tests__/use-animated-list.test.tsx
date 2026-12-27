import { describe, expect, test } from "bun:test";
import { act, render } from "@testing-library/react";
import { StrictMode } from "react";
import { useAnimatedList } from "..";

function List({ items }: { items: { id: string }[] }) {
  const entries = useAnimatedList(items, (item) => item.id);
  return (
    <div>
      {entries.map((entry) => (
        <div
          key={entry.key}
          ref={(node) => {
            entry.ref.current = node;
          }}
          data-key={entry.key}
          data-open={entry.open ? "true" : "false"}
        />
      ))}
    </div>
  );
}

/** Same as `List`, but with an explicit exit duration so timing is predictable. */
function SlowList({ items }: { items: { id: string }[] }) {
  const entries = useAnimatedList(items, (item) => item.id);
  return (
    <div>
      {entries.map((entry) => (
        <div
          key={entry.key}
          ref={(node) => {
            entry.ref.current = node;
          }}
          style={{ transitionDuration: "200ms" }}
          data-key={entry.key}
          data-open={entry.open ? "true" : "false"}
        />
      ))}
    </div>
  );
}

function InlineList({ label }: { label: string }) {
  const entries = useAnimatedList(
    [
      { id: "a", label },
      { id: "b", label },
    ],
    (item) => item.id,
  );
  return (
    <div>
      {entries.map((entry) => (
        <div key={entry.key} data-key={entry.key} data-open={entry.open ? "true" : "false"}>
          {entry.key}:{entry.item.label}
        </div>
      ))}
    </div>
  );
}

describe("useAnimatedList", () => {
  test("renders fresh item objects without looping and reflects live items", () => {
    const { container, rerender } = render(<InlineList label="first" />);
    expect(container.querySelector("[data-key='a']")?.textContent).toBe("a:first");

    rerender(<InlineList label="second" />);

    expect(container.querySelector("[data-key='a']")?.textContent).toBe("a:second");
    expect(container.querySelector("[data-key='b']")?.textContent).toBe("b:second");
  });

  test("renders entries for current items", () => {
    const { container } = render(<List items={[{ id: "a" }, { id: "b" }]} />);
    expect(container.querySelectorAll("[data-open='true']").length).toBe(2);
  });

  test("keeps removed entries mounted until their exit settles", async () => {
    const { container, rerender } = render(<List items={[{ id: "a" }, { id: "b" }]} />);

    rerender(<List items={[{ id: "a" }]} />);
    expect(container.querySelector("[data-key='b']")?.getAttribute("data-open")).toBe("false");

    await act(async () => {
      await new Promise((resolve) => setTimeout(resolve, 60));
    });

    expect(container.querySelector("[data-key='b']")).toBeNull();
    expect(container.querySelector("[data-key='a']")).not.toBeNull();
  });

  test("follows the caller's order for live items", () => {
    const { container, rerender } = render(
      <List items={[{ id: "a" }, { id: "b" }, { id: "c" }]} />,
    );

    rerender(<List items={[{ id: "c" }, { id: "b" }, { id: "a" }]} />);

    const keys = Array.from(container.querySelectorAll("[data-key]")).map((el) =>
      el.getAttribute("data-key"),
    );
    expect(keys).toEqual(["c", "b", "a"]);
  });

  test("keeps an exiting entry in its original slot", () => {
    const { container, rerender } = render(
      <List items={[{ id: "a" }, { id: "b" }, { id: "c" }]} />,
    );

    rerender(<List items={[{ id: "a" }, { id: "c" }]} />);

    const keys = Array.from(container.querySelectorAll("[data-key]")).map((el) =>
      el.getAttribute("data-key"),
    );
    expect(keys).toEqual(["a", "b", "c"]);
    expect(container.querySelector("[data-key='b']")?.getAttribute("data-open")).toBe("false");
  });

  test("resurrects an entry re-added during its exit", async () => {
    const { container, rerender } = render(<List items={[{ id: "a" }]} />);

    rerender(<List items={[]} />);
    expect(container.querySelector("[data-key='a']")?.getAttribute("data-open")).toBe("false");

    rerender(<List items={[{ id: "a" }]} />);
    expect(container.querySelector("[data-key='a']")?.getAttribute("data-open")).toBe("true");

    await act(async () => {
      await new Promise((resolve) => setTimeout(resolve, 60));
    });

    expect(container.querySelector("[data-key='a']")).not.toBeNull();
    expect(container.querySelector("[data-key='a']")?.getAttribute("data-open")).toBe("true");
  });

  test("waits for a fresh exit when a key is revived then removed again", async () => {
    const { container, rerender } = render(<SlowList items={[{ id: "a" }]} />);

    // Exit cycle 1 starts (~220ms).
    rerender(<SlowList items={[]} />);
    expect(container.querySelector("[data-key='a']")?.getAttribute("data-open")).toBe("false");

    // Revive mid-exit, then remove again — this must schedule a *new* exit cycle
    // instead of leaving the stale cycle-1 promise responsible for unmounting.
    await act(async () => {
      await new Promise((resolve) => setTimeout(resolve, 40));
    });
    rerender(<SlowList items={[{ id: "a" }]} />);
    await act(async () => {
      await new Promise((resolve) => setTimeout(resolve, 40));
    });
    rerender(<SlowList items={[]} />);

    // Past cycle-1's settle window, before cycle-2's: the stale promise must not
    // have removed the entry (regression: it was dropped here).
    await act(async () => {
      await new Promise((resolve) => setTimeout(resolve, 180));
    });
    expect(container.querySelector("[data-key='a']")).not.toBeNull();

    await act(async () => {
      await new Promise((resolve) => setTimeout(resolve, 120));
    });
    expect(container.querySelector("[data-key='a']")).toBeNull();
  });

  test("keeps the latest updated item content during exit under StrictMode", () => {
    function PayloadList({ items }: { items: { id: string; text: string }[] }) {
      const entries = useAnimatedList(items, (item) => item.id);
      return (
        <div>
          {entries.map((entry) => (
            <div
              key={entry.key}
              ref={(node) => {
                entry.ref.current = node;
              }}
              data-key={entry.key}
              data-open={entry.open ? "true" : "false"}
            >
              {entry.item.text}
            </div>
          ))}
        </div>
      );
    }

    const { container, rerender } = render(
      <StrictMode>
        <PayloadList items={[{ id: "a", text: "v1" }]} />
      </StrictMode>,
    );
    rerender(
      <StrictMode>
        <PayloadList items={[{ id: "a", text: "v2" }]} />
      </StrictMode>,
    );
    rerender(
      <StrictMode>
        <PayloadList items={[]} />
      </StrictMode>,
    );

    const exiting = container.querySelector("[data-key='a']");
    expect(exiting?.getAttribute("data-open")).toBe("false");
    expect(exiting?.textContent).toBe("v2");
  });
});
