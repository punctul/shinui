import { describe, expect, mock, test } from "bun:test";
import { fireEvent, render, screen } from "@testing-library/react";
import { type ComponentPropsWithRef, createRef, type MouseEvent } from "react";
import { Button } from "../../button";
import { renderButtonTrigger } from "../render/renderButtonTrigger";
import { renderTrigger } from "../render/renderTrigger";

function CustomAnchor({ children, ...props }: ComponentPropsWithRef<"a">) {
  return <a {...props}>{children}</a>;
}

describe("renderTrigger contract", () => {
  test("default element gets the default skin plus caller className once", () => {
    const { container } = render(
      renderTrigger(
        undefined,
        {
          type: "button" as const,
          className: "caller",
          "data-state": "closed",
          children: "Default",
        },
        "Default",
        "button",
        { className: "skin" },
      ),
    );

    const trigger = container.querySelector("button") as HTMLButtonElement;
    expect(trigger.className).toBe("skin caller");
    expect(trigger.getAttribute("type")).toBe("button");
    expect(trigger.textContent).toBe("Default");
  });

  test("custom element owns its skin but keeps caller and structural classes", () => {
    const { container } = render(
      renderTrigger(
        <button type="button" className="own" />,
        { className: "caller" },
        "Label",
        "button",
        { className: "skin" },
        "structural",
      ),
    );

    const trigger = container.querySelector("button") as HTMLButtonElement;
    expect(trigger.className).not.toContain("skin");
    expect(trigger.className).toBe("structural caller own");
    expect(trigger.textContent).toBe("Label");
  });

  test("custom element receives caller className once when no structural class exists", () => {
    const { container } = render(
      renderTrigger(<button type="button" />, { className: "caller" }, "Label", "button", {
        className: "skin",
      }),
    );

    expect((container.querySelector("button") as HTMLButtonElement).className).toBe("caller");
  });

  test("only native button targets keep the injected type=button", () => {
    const custom = render(
      renderTrigger(
        <CustomAnchor href="/x" />,
        { type: "button" as const, className: "caller" },
        "Custom",
        "button",
        { className: "skin" },
      ),
    );
    const customLink = custom.container.querySelector("a") as HTMLAnchorElement;
    expect(customLink.getAttribute("type")).toBeNull();
    custom.unmount();

    const fnProps: { type?: string } = {};
    render(
      renderTrigger(
        (props) => {
          fnProps.type = props.type;
          return <button {...props} data-testid="fn" />;
        },
        { type: "button" as const },
        "Fn",
        "button",
        { className: "skin" },
      ),
    );
    expect(fnProps.type).toBeUndefined();

    render(
      renderTrigger(
        // biome-ignore lint/a11y/useButtonType: verifies renderTrigger injects the safe type for native buttons
        <button data-testid="native" />,
        { type: "button" as const },
        "Native",
        "button",
        { className: "skin" },
      ),
    );
    expect(screen.getByTestId("native").getAttribute("type")).toBe("button");
  });

  test("content overrides element children only when provided", () => {
    const { container } = render(
      renderTrigger(<button type="button">Own</button>, {}, undefined, "button", {
        className: "skin",
      }),
    );
    expect(container.querySelector("button")?.textContent).toBe("Own");

    render(
      renderTrigger(
        <button type="button" data-testid="injected">
          Own
        </button>,
        {},
        "Injected",
        "button",
        { className: "skin" },
      ),
    );
    expect(screen.getByTestId("injected").textContent).toBe("Injected");
  });

  test("ref and event handlers merge onto a custom component", () => {
    const ref = createRef<HTMLAnchorElement>();
    const childOnClick = mock();
    const slotOnClick = mock();
    const { container } = render(
      renderTrigger(
        <CustomAnchor ref={ref} onClick={childOnClick} href="/docs" />,
        { ref, onClick: slotOnClick },
        "Docs",
        "button",
      ),
    );

    const link = container.querySelector("a") as HTMLAnchorElement;
    expect(ref.current).toBe(link);
    fireEvent.click(link);
    expect(childOnClick).toHaveBeenCalledTimes(1);
    expect(slotOnClick).toHaveBeenCalledTimes(1);
  });
});

describe("renderButtonTrigger contract", () => {
  test("default branch renders a real Button with type=button", () => {
    const { container } = render(
      renderButtonTrigger(
        { onClick: mock(), className: "caller", children: "Open" },
        undefined,
        "Open",
        { variant: "outline" },
      ),
    );

    const button = container.querySelector("button") as HTMLButtonElement;
    expect(button.className).toContain("shin-button");
    expect(button.className).toContain("caller");
    expect(button.getAttribute("type")).toBe("button");
  });

  test("custom Button keeps its own skin and receives behavior props", () => {
    const onClick = mock((event: MouseEvent<HTMLButtonElement>) => event.preventDefault());
    const { container } = render(
      renderButtonTrigger(
        {
          type: "button" as const,
          className: "caller",
          onClick,
          "aria-expanded": false as const,
          children: "Open",
        },
        <Button variant="outline" className="own" />,
        "Open",
        { variant: "solid" },
      ),
    );

    const button = container.querySelector("button") as HTMLButtonElement;
    expect(button.className).toContain("shin-button");
    expect(button.className).not.toContain("caller caller");
    expect(button.className).toContain("own");
    expect(button.className).toContain("caller");
    expect(button.getAttribute("data-variant")).toBe("outline");
    expect(button.getAttribute("aria-expanded")).toBe("false");
    expect(button.getAttribute("type")).toBe("button");

    fireEvent.click(button);
    expect(onClick).toHaveBeenCalledTimes(1);
  });

  test("custom anchor and function render own their semantics (no injected type)", () => {
    const { container } = render(
      renderButtonTrigger(
        { type: "button" as const, className: "caller", children: "Link" },
        <CustomAnchor href="/x" className="own" />,
        "Link",
        { variant: "outline" },
      ),
    );
    const link = container.querySelector("a") as HTMLAnchorElement;
    expect(link.className).not.toContain("shin-button");
    expect(link.className).toContain("own");
    expect(link.className).toContain("caller");
    expect(link.getAttribute("type")).toBeNull();

    const fnProps: { type?: string } = {};
    render(
      renderButtonTrigger(
        { type: "button" as const, children: "Fn" },
        (props) => {
          fnProps.type = props.type;
          return <button {...props} data-testid="fn" />;
        },
        "Fn",
        { variant: "outline" },
      ),
    );
    expect(fnProps.type).toBeUndefined();
  });
});
