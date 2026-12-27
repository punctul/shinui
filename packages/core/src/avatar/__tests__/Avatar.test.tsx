import { describe, expect, it } from "bun:test";
import { fireEvent, render, screen } from "@testing-library/react";
import { Avatar, AvatarGroup } from "../Avatar";

// happy-dom reports freshly created <img> elements as complete with zero
// natural size; real browsers report complete=false until load settles.
const withLoadingImage = (run: () => void) => {
  const proto = Object.getPrototypeOf(document.createElement("img"));
  const completeDesc = Object.getOwnPropertyDescriptor(proto, "complete");
  Object.defineProperty(proto, "complete", { configurable: true, get: () => false });
  try {
    run();
  } finally {
    if (completeDesc) Object.defineProperty(proto, "complete", completeDesc);
    else delete proto.complete;
  }
};

describe("Avatar & AvatarGroup (User Presentation Primitives)", () => {
  it("renders initials fallback when src is missing", () => {
    render(<Avatar fallback="SN" data-testid="avatar-fallback" />);
    expect(screen.getByText("SN")).toBeDefined();
  });

  it("renders img element when src is provided", () => {
    withLoadingImage(() => {
      render(<Avatar src="/test-user.png" alt="Test User" />);
      const img = screen.getByAltText("Test User") as HTMLImageElement;
      expect(img).toBeDefined();
      expect(img.src).toContain("/test-user.png");
    });
  });

  it("renders status indicator dot", () => {
    const { container } = render(<Avatar fallback="U" status="online" />);
    const status = container.querySelector('.shin-avatar-status[data-status="online"]');
    expect(status).not.toBeNull();
  });

  it("AvatarGroup caps children to max and renders overflow count", () => {
    render(
      <AvatarGroup max={2}>
        <Avatar fallback="A" />
        <Avatar fallback="B" />
        <Avatar fallback="C" />
        <Avatar fallback="D" />
      </AvatarGroup>,
    );

    expect(screen.getByText("A")).toBeDefined();
    expect(screen.getByText("B")).toBeDefined();
    expect(screen.queryByText("C")).toBeNull();
    expect(screen.getByText("+2")).toBeDefined();
  });

  it("supports token and custom color via Intent Channel color prop", () => {
    const { rerender } = render(
      <Avatar fallback="TK" color="chart-3" data-testid="avatar-colored" />,
    );
    let avatar = screen.getByTestId("avatar-colored");
    expect(avatar.getAttribute("data-color")).toBe("chart-3");
    expect(avatar.getAttribute("style")).toBeNull();

    rerender(<Avatar fallback="TK" color="#6366f1" data-testid="avatar-colored" />);
    avatar = screen.getByTestId("avatar-colored");
    expect(avatar.getAttribute("data-color")).toBe("custom");
    expect(avatar.style.getPropertyValue("--shin-c")).toBe("#6366f1");
  });

  it("announces the status to assistive technology", () => {
    const { container } = render(<Avatar fallback="TK" status="online" />);
    expect(container.querySelector(".shin-sr-text")?.textContent).toBe("Status: online");
  });
});

describe("Avatar image failure", () => {
  it("reveals the fallback to assistive technology when the image fails", () => {
    withLoadingImage(() => {
      const { container } = render(<Avatar src="/broken.png" alt="Broken user" fallback="BU" />);
      const img = screen.getByAltText("Broken user");

      fireEvent.error(img);

      const fallback = container.querySelector(".shin-avatar-fallback");
      expect(fallback?.getAttribute("aria-hidden")).toBeNull();
      expect(screen.getByText("BU")).toBeDefined();
    });
  });
});
