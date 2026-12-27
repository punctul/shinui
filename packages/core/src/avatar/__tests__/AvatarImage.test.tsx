import { describe, expect, it, mock } from "bun:test";
import { fireEvent, render, screen } from "@testing-library/react";
import { AvatarImage } from "../AvatarImage";
import { AvatarMedia } from "../AvatarMedia";

function mockImageComplete(getComplete: () => boolean): () => void {
  const proto = Object.getPrototypeOf(document.createElement("img"));
  const completeDesc = Object.getOwnPropertyDescriptor(proto, "complete");
  Object.defineProperty(proto, "complete", { configurable: true, get: getComplete });
  return () => {
    if (completeDesc) Object.defineProperty(proto, "complete", completeDesc);
    else delete proto.complete;
  };
}

function mockCachedBrokenImage(): () => void {
  const proto = Object.getPrototypeOf(document.createElement("img"));
  const naturalWidthDesc = Object.getOwnPropertyDescriptor(proto, "naturalWidth");
  const restoreComplete = mockImageComplete(() => true);
  Object.defineProperty(proto, "naturalWidth", { configurable: true, get: () => 0 });
  return () => {
    restoreComplete();
    if (naturalWidthDesc) Object.defineProperty(proto, "naturalWidth", naturalWidthDesc);
    else delete proto.naturalWidth;
  };
}

describe("AvatarImage", () => {
  it("renders the image and marks it loaded after load", () => {
    const restore = mockImageComplete(() => false);
    const onLoad = mock();
    try {
      const { container } = render(<AvatarImage src="/avatar.png" alt="User" onLoad={onLoad} />);
      const img = screen.getByAltText("User");
      expect(img.getAttribute("data-loaded")).toBe("false");

      fireEvent.load(img);

      expect(onLoad).toHaveBeenCalledTimes(1);
      expect(container.querySelector("img")?.getAttribute("data-loaded")).toBe("true");
    } finally {
      restore();
    }
  });

  it("hides the image and notifies on load error", () => {
    const restore = mockImageComplete(() => false);
    const onError = mock();
    try {
      const { container } = render(
        <AvatarImage src="/broken.png" alt="Broken" onError={onError} />,
      );

      fireEvent.error(screen.getByAltText("Broken"));

      expect(onError).toHaveBeenCalledTimes(1);
      expect(container.querySelector("img")).toBeNull();
    } finally {
      restore();
    }
  });

  it("treats a cached failed image as an error and notifies onError", () => {
    const restore = mockCachedBrokenImage();
    const onError = mock();
    try {
      const { container } = render(
        <AvatarImage src="/cached-broken.png" alt="Cached" onError={onError} />,
      );
      expect(onError).toHaveBeenCalledTimes(1);
      expect(container.querySelector("img")).toBeNull();
    } finally {
      restore();
    }
  });
});

describe("AvatarMedia", () => {
  it("hides the fallback from AT while loading and reveals it on error", () => {
    const restore = mockImageComplete(() => false);
    try {
      const { container } = render(<AvatarMedia src="/broken.png" alt="User" fallback="AB" />);
      const fallback = container.querySelector(".shin-avatar-fallback");
      expect(fallback?.getAttribute("aria-hidden")).toBe("true");

      fireEvent.error(screen.getByAltText("User"));

      expect(fallback?.getAttribute("aria-hidden")).toBeNull();
      expect(screen.getByText("AB")).toBeDefined();
      expect(container.querySelector("img")).toBeNull();
    } finally {
      restore();
    }
  });

  it("reveals the fallback when a cached image failed before hydration", () => {
    const restore = mockCachedBrokenImage();
    try {
      const { container } = render(
        <AvatarMedia src="/cached-broken.png" alt="Cached" fallback="AB" />,
      );
      expect(
        container.querySelector(".shin-avatar-fallback")?.getAttribute("aria-hidden"),
      ).toBeNull();
      expect(container.querySelector("img")).toBeNull();
    } finally {
      restore();
    }
  });

  it("shows the fallback without aria-hidden when no src is provided", () => {
    const { container } = render(<AvatarMedia fallback="AB" />);
    expect(
      container.querySelector(".shin-avatar-fallback")?.getAttribute("aria-hidden"),
    ).toBeNull();
    expect(container.querySelector("img")).toBeNull();
  });
});
