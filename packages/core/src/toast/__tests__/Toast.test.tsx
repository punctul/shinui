import { afterEach, describe, expect, it, jest, mock } from "bun:test";
import { act, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { Modal, ModalContent, ModalTitle } from "../../modal";
import { Toaster } from "../Toaster";
import { toast, toastStore } from "../toast-store";

describe("Toast & Toaster (Zero-Dependency Micro Toast Primitive)", () => {
  afterEach(() => {
    act(() => {
      toastStore.dismiss();
    });
  });
  it("renders nothing when no toasts exist", () => {
    toastStore.dismiss();
    const { container } = render(<Toaster />);
    expect(container.firstChild).toBeNull();
  });

  it("renders toast dispatched via toast()", () => {
    toastStore.dismiss();
    render(<Toaster />);

    act(() => {
      toast("Profile updated", {
        description: "Your changes have been saved.",
      });
    });

    expect(screen.getByText("Profile updated")).toBeDefined();
    expect(screen.getByText("Your changes have been saved.")).toBeDefined();
  });

  it("supports a localized close label and appends string toast titles", () => {
    toastStore.dismiss();
    const { rerender } = render(<Toaster closeButton closeLabel="Đóng thông báo" />);

    act(() => {
      toast("Đã lưu");
    });

    expect(screen.getByRole("button", { name: "Đóng thông báo: Đã lưu" })).toBeDefined();

    rerender(<Toaster closeButton closeLabel="" />);
    expect(screen.getByRole("button", { name: "Close notification: Đã lưu" })).toBeDefined();
  });

  it("supports variants (success, error, warning, info), icons, and dismiss button", async () => {
    toastStore.dismiss();
    render(<Toaster closeButton />);

    act(() => {
      toast.success("Success notice");
      toast.error("Error notice");
      toast.info("Info notice");
    });

    const successEl = screen.getByText("Success notice");
    expect(successEl).toBeDefined();

    const infoEl = screen.getByText("Info notice");
    expect(infoEl).toBeDefined();

    // Verify icons rendered for variants
    const cards = document.querySelectorAll(".shin-toast");
    expect(cards.length).toBe(3);
    const icons = document.querySelectorAll(".shin-toast-icon");
    expect(icons.length).toBe(3);

    // Verify normalized variants on cards
    const errorCard = screen.getByText("Error notice").closest(".shin-toast");
    expect(errorCard?.getAttribute("data-variant")).toBe("danger");

    const infoCard = screen.getByText("Info notice").closest(".shin-toast");
    expect(infoCard?.getAttribute("data-variant")).toBe("info");

    const closeButtons = screen.getAllByRole("button", {
      name: /^Close notification/,
    });
    expect(closeButtons.length).toBe(3);

    act(() => {
      fireEvent.click(closeButtons[0]!);
    });

    // Check clear
    act(() => {
      toast.clear();
    });
    await waitFor(
      () => {
        expect(screen.queryByText("Success notice")).toBeNull();
        expect(screen.queryByText("Error notice")).toBeNull();
        expect(screen.queryByText("Info notice")).toBeNull();
      },
      { timeout: 3000 },
    );
  });

  it("supports toast action button", async () => {
    toastStore.dismiss();
    render(<Toaster />);

    let actionInvoked = false;
    act(() => {
      toast("File deleted", {
        action: {
          label: "Undo",
          onClick: () => {
            actionInvoked = true;
          },
        },
      });
    });

    const undoBtn = screen.getByRole("button", { name: "Undo" });
    expect(undoBtn).toBeDefined();

    act(() => {
      fireEvent.click(undoBtn);
    });

    expect(actionInvoked).toBe(true);
    await waitFor(() => expect(screen.queryByText("File deleted")).toBeNull(), {
      timeout: 3000,
    });
  });

  it("marks the action button for rich-color styling", () => {
    toastStore.dismiss();
    render(<Toaster richColors />);

    act(() => {
      toast.success("Saved", {
        action: { label: "View", onClick: () => {} },
      });
    });

    const actionButton = screen.getByRole("button", { name: "View" });
    expect(actionButton.classList.contains("shin-toast-action-button")).toBe(true);
    expect(actionButton.closest(".shin-toast")?.getAttribute("data-rich")).toBe("true");

    act(() => {
      toast.clear();
    });
  });

  it("drives the expand stack state via data attributes (no boolean leak)", async () => {
    toastStore.dismiss();
    const { rerender } = render(<Toaster expand={false} />);

    act(() => {
      toast("Notice with expand false");
    });

    const section = screen.getByRole("region", { name: "Notifications" });
    expect(section).toBeDefined();
    expect(section.getAttribute("expand")).toBeNull();
    // Default expand={false} starts collapsed in stack mode
    expect(section.getAttribute("data-expanded")).toBe("false");

    // Hover expands the stack
    act(() => {
      fireEvent.mouseEnter(section);
    });
    expect(section.getAttribute("data-expanded")).toBe("true");

    // Mouse leave collapses after debounce
    act(() => {
      fireEvent.mouseLeave(section);
    });
    await waitFor(() => {
      expect(section.getAttribute("data-expanded")).toBe("false");
    });

    // Explicit expand={true} stays expanded by default
    rerender(<Toaster expand={true} />);
    expect(section.getAttribute("expand")).toBeNull();
    expect(section.getAttribute("data-expanded")).toBe("true");
  });

  it("collapses the stack after the deck empties so the next batch starts stacked", async () => {
    toastStore.dismiss();
    render(<Toaster expand={false} />);

    act(() => {
      toast("First batch");
    });

    const section = screen.getByRole("region", { name: "Notifications" });
    act(() => {
      fireEvent.mouseEnter(section);
    });
    expect(section.getAttribute("data-expanded")).toBe("true");

    // The section unmounts when the last card exits; no mouseleave can fire.
    act(() => {
      toast.clear();
    });
    await waitFor(
      () => {
        expect(screen.queryByRole("region", { name: "Notifications" })).toBeNull();
      },
      { timeout: 3000 },
    );

    act(() => {
      toast("Second batch");
    });

    const nextSection = screen.getByRole("region", { name: "Notifications" });
    expect(nextSection.getAttribute("data-expanded")).toBe("false");

    act(() => {
      toast.clear();
    });
  });

  it("supports disabling icon via icon: false", () => {
    toastStore.dismiss();
    render(<Toaster />);

    act(() => {
      toast.success("No icon notice", { icon: false });
    });

    const card = screen.getByText("No icon notice").closest(".shin-toast");
    expect(card?.querySelector(".shin-toast-icon")).toBeNull();
  });

  it("dismisses the focused toast on Escape", async () => {
    toastStore.dismiss();
    render(<Toaster closeButton />);

    act(() => {
      toast("Escape me");
    });

    const card = screen.getByText("Escape me").closest(".shin-toast") as HTMLElement;
    expect(card).toBeTruthy();

    act(() => {
      fireEvent.keyDown(card, { key: "Escape" });
    });

    await waitFor(() => expect(screen.queryByText("Escape me")).toBeNull(), {
      timeout: 3000,
    });
  });

  it("respects dismissible: false for both the close button and Escape", () => {
    toastStore.dismiss();
    render(<Toaster closeButton />);

    act(() => {
      toast("Pinned notice", {
        dismissible: false,
        duration: Number.POSITIVE_INFINITY,
      });
    });

    const card = screen.getByText("Pinned notice").closest(".shin-toast") as HTMLElement;
    expect(card.querySelector('button[aria-label^="Close notification"]')).toBeNull();

    act(() => {
      fireEvent.keyDown(card, { key: "Escape" });
    });

    expect(screen.queryByText("Pinned notice")).toBeDefined();

    act(() => {
      toast.clear();
    });
  });

  it("drives viewport placement from data-position (no positional modifier class)", () => {
    toastStore.dismiss();
    const { rerender } = render(<Toaster position="top-left" />);

    act(() => {
      toast("Placed");
    });

    const section = screen.getByRole("region", { name: "Notifications" });
    expect(section.getAttribute("data-position")).toBe("top-left");
    expect(section.className).not.toContain("shin-toaster-top-left");

    rerender(<Toaster position="bottom-center" />);
    expect(section.getAttribute("data-position")).toBe("bottom-center");
  });

  it("normalizes the `error` alias to `danger` at the store boundary", () => {
    toastStore.dismiss();
    act(() => {
      toast("Boom", { variant: "error" });
    });

    expect(toastStore.getSnapshot()[0]?.variant).toBe("danger");

    act(() => {
      toast.clear();
    });
  });

  it("patches a live toast with toast.update", () => {
    toastStore.dismiss();
    render(<Toaster />);

    let id = "";
    act(() => {
      id = toast("Draft", { duration: Number.POSITIVE_INFINITY });
    });

    act(() => {
      toast.update(id, {
        title: "Published",
        variant: "success",
        description: "Now live",
      });
    });

    const card = screen.getByText("Published").closest(".shin-toast");
    expect(card?.getAttribute("data-variant")).toBe("success");
    expect(screen.getByText("Now live")).toBeDefined();

    act(() => {
      toast.clear();
    });
  });

  it("does not let a replaced toast's onDismiss remove its replacement", () => {
    toastStore.dismiss();
    render(<Toaster />);

    let replacedId = "";
    act(() => {
      replacedId = toast("First", {
        id: "replace-me",
        duration: Number.POSITIVE_INFINITY,
        onDismiss: (id) => {
          toast.dismiss(id);
        },
      });
    });

    act(() => {
      toast("Second", { id: replacedId, duration: Number.POSITIVE_INFINITY });
    });

    expect(toastStore.getSnapshot().map((item) => item.title)).toEqual(["Second"]);
    expect(screen.getByText("Second")).toBeDefined();
  });

  it("drives toast.promise from loading to success", async () => {
    toastStore.dismiss();
    render(<Toaster />);

    let resolve!: (value: string) => void;
    const promise = new Promise<string>((r) => {
      resolve = r;
    });
    act(() => {
      toast.promise(promise, {
        loading: "Saving…",
        success: (value) => `Saved ${value}`,
        error: "Failed",
      });
    });

    const loadingCard = screen.getByText("Saving…").closest(".shin-toast");
    expect(loadingCard?.getAttribute("data-variant")).toBe("default");
    expect(loadingCard?.querySelector(".shin-toast-spinner")).toBeTruthy();

    resolve("capsule");
    await waitFor(() => expect(screen.getByText("Saved capsule")).toBeDefined(), {
      timeout: 2000,
    });

    const card = screen.getByText("Saved capsule").closest(".shin-toast");
    expect(card?.getAttribute("data-variant")).toBe("success");
    expect(card?.querySelector(".shin-toast-spinner")).toBeNull();
  });

  it("drives toast.promise into the danger variant on rejection", async () => {
    toastStore.dismiss();
    render(<Toaster />);

    let reject!: (error: unknown) => void;
    const promise = new Promise<string>((_, r) => {
      reject = r;
    });
    let tracked!: Promise<string>;
    act(() => {
      tracked = toast.promise(promise, {
        loading: "Working…",
        success: "Done",
        error: (error) => `Failed: ${String(error)}`,
      });
    });
    // The rejection is re-thrown to callers by design.
    void tracked.catch(() => undefined);

    expect(screen.getByText("Working…")).toBeDefined();
    reject(new Error("nope"));

    await waitFor(() => expect(screen.getByText("Failed: Error: nope")).toBeDefined(), {
      timeout: 2000,
    });

    const card = screen.getByText("Failed: Error: nope").closest(".shin-toast");
    expect(card?.getAttribute("data-variant")).toBe("danger");
  });

  it("fires onDismiss for manual closes and adds onAutoClose on countdown expiry", async () => {
    toastStore.dismiss();
    render(<Toaster closeButton />);

    const manualEvents: string[] = [];
    act(() => {
      toast("Manual", {
        duration: Number.POSITIVE_INFINITY,
        onDismiss: () => manualEvents.push("dismiss"),
        onAutoClose: () => manualEvents.push("auto"),
      });
    });

    const manualCard = screen.getByText("Manual").closest(".shin-toast") as HTMLElement;
    act(() => {
      fireEvent.click(
        manualCard.querySelector('button[aria-label^="Close notification"]') as HTMLButtonElement,
      );
    });
    expect(manualEvents).toEqual(["dismiss"]);

    const autoEvents: string[] = [];
    act(() => {
      toast("Auto", {
        duration: 30,
        onDismiss: () => autoEvents.push("dismiss"),
        onAutoClose: () => autoEvents.push("auto"),
      });
    });
    await waitFor(() => expect(autoEvents).toEqual(["dismiss", "auto"]), {
      timeout: 3000,
    });
  });

  it("renders an auto-dismiss progress bar that freezes while paused", () => {
    toastStore.dismiss();
    render(<Toaster progress />);

    act(() => {
      toast("Counting", { duration: 2000 });
    });

    const card = screen.getByText("Counting").closest(".shin-toast") as HTMLElement;
    expect(card.querySelector(".shin-toast-progress")).toBeTruthy();
    expect(card.style.getPropertyValue("--shin-toast-duration")).toBe("2000ms");
    expect(card.getAttribute("data-paused")).toBeNull();

    act(() => {
      fireEvent.mouseEnter(card);
    });
    expect(card.getAttribute("data-paused")).toBe("true");
    expect(card.querySelector(".shin-toast-progress")).toBeTruthy();

    act(() => {
      toast.clear();
    });
  });

  it("pauses every countdown while the stack itself is hovered", async () => {
    toastStore.dismiss();
    render(<Toaster />);

    act(() => {
      toast("Stack pause A", { duration: 100 });
      toast("Stack pause B", { duration: 100 });
    });

    const section = screen.getByRole("region", { name: "Notifications" });
    act(() => {
      fireEvent.mouseEnter(section);
    });

    // Hovering the deck (not a specific card) freezes all cards.
    for (const card of document.querySelectorAll(".shin-toast")) {
      expect(card.getAttribute("data-paused")).toBe("true");
    }

    // Well past the countdown: nothing may auto-close while the pointer stays.
    await act(async () => {
      await new Promise((tick) => setTimeout(tick, 250));
    });
    expect(toastStore.getSnapshot()).toHaveLength(2);

    // Leaving the deck resumes the preserved countdown for every card.
    act(() => {
      fireEvent.mouseLeave(section);
    });
    await waitFor(() => expect(toastStore.getSnapshot()).toHaveLength(0), {
      timeout: 3000,
    });
  });

  it("pauses the countdown while a touch press is held and resumes on release", () => {
    jest.useFakeTimers();
    try {
      toastStore.dismiss();
      render(<Toaster />);

      act(() => {
        toast("Touch hold", { duration: 1000 });
      });
      const card = screen.getByText("Touch hold").closest(".shin-toast") as HTMLElement;
      expect(card.getAttribute("data-paused")).toBeNull();

      act(() => {
        fireEvent.pointerDown(card, { pointerId: 7, pointerType: "touch" });
      });
      expect(card.getAttribute("data-paused")).toBe("true");

      act(() => {
        jest.advanceTimersByTime(3000);
      });
      expect(toastStore.getSnapshot()).toHaveLength(1);

      act(() => {
        fireEvent.pointerUp(card, { pointerId: 7, pointerType: "touch" });
      });
      expect(card.getAttribute("data-paused")).toBeNull();

      act(() => {
        jest.advanceTimersByTime(500);
      });
      expect(toastStore.getSnapshot()).toHaveLength(1);

      act(() => {
        jest.advanceTimersByTime(600);
      });
      expect(toastStore.getSnapshot()).toHaveLength(0);
    } finally {
      jest.useRealTimers();
    }
  });

  it("pauses for pen presses and resumes after pointercancel", () => {
    jest.useFakeTimers();
    try {
      toastStore.dismiss();
      render(<Toaster />);

      act(() => {
        toast("Pen hold", { duration: 1000 });
      });
      const card = screen.getByText("Pen hold").closest(".shin-toast") as HTMLElement;

      act(() => {
        fireEvent.pointerDown(card, { pointerId: 9, pointerType: "pen" });
      });
      expect(card.getAttribute("data-paused")).toBe("true");

      act(() => {
        jest.advanceTimersByTime(3000);
      });
      expect(toastStore.getSnapshot()).toHaveLength(1);

      act(() => {
        fireEvent.pointerCancel(card, { pointerId: 9, pointerType: "pen" });
      });
      expect(card.getAttribute("data-paused")).toBeNull();

      act(() => {
        jest.advanceTimersByTime(1100);
      });
      expect(toastStore.getSnapshot()).toHaveLength(0);
    } finally {
      jest.useRealTimers();
    }
  });

  it("releases a touch press when the pointer leaves the card without pointerup", () => {
    jest.useFakeTimers();
    try {
      toastStore.dismiss();
      render(<Toaster />);

      act(() => {
        toast("Touch leave", { duration: 1000 });
      });
      const card = screen.getByText("Touch leave").closest(".shin-toast") as HTMLElement;

      act(() => {
        fireEvent.pointerDown(card, { pointerId: 5, pointerType: "touch" });
      });
      expect(card.getAttribute("data-paused")).toBe("true");

      act(() => {
        fireEvent.pointerLeave(card, { pointerId: 5, pointerType: "touch" });
      });
      expect(card.getAttribute("data-paused")).toBeNull();

      act(() => {
        jest.advanceTimersByTime(1100);
      });
      expect(toastStore.getSnapshot()).toHaveLength(0);
    } finally {
      jest.useRealTimers();
    }
  });

  it("omits the progress bar unless <Toaster progress /> is set", () => {
    toastStore.dismiss();
    render(<Toaster />);

    act(() => {
      toast("Plain", { duration: 2000 });
    });

    const card = screen.getByText("Plain").closest(".shin-toast");
    expect(card?.querySelector(".shin-toast-progress")).toBeNull();

    act(() => {
      toast.clear();
    });
  });

  it("applies offset and gap overrides as CSS variables", () => {
    toastStore.dismiss();
    render(<Toaster offset={24} gap="0.5rem" />);

    act(() => {
      toast("Spaced");
    });

    const section = screen.getByRole("region", { name: "Notifications" });
    expect(section.style.getPropertyValue("--shin-toaster-offset")).toBe("24px");
    expect(section.style.getPropertyValue("--shin-toaster-gap")).toBe("0.5rem");

    act(() => {
      toast.clear();
    });
  });

  it("moves focus into the region with the default hotkey", () => {
    toastStore.dismiss();
    render(<Toaster />);

    act(() => {
      toast("Ping");
    });

    const section = screen.getByRole("region", { name: "Notifications" });
    act(() => {
      fireEvent.keyDown(window, { key: "t", altKey: true });
    });
    expect(document.activeElement).toBe(section);

    act(() => {
      toast.clear();
    });
  });

  it("portals the region into document.body when enabled", () => {
    toastStore.dismiss();
    const { container } = render(<Toaster portal />);

    act(() => {
      toast("Portalled");
    });

    expect(container.querySelector(".shin-toaster")).toBeNull();
    expect(document.body.querySelector(".shin-toaster")).toBeTruthy();

    act(() => {
      toast.clear();
    });
  });

  it("snaps to the horizontal centre on compact viewports", () => {
    toastStore.dismiss();
    const originalMatchMedia = window.matchMedia;
    window.matchMedia = ((query: string) => ({
      matches: query.includes("639px"),
      media: query,
      onchange: null,
      addListener: () => {},
      removeListener: () => {},
      addEventListener: () => {},
      removeEventListener: () => {},
      dispatchEvent: () => true,
    })) as unknown as typeof window.matchMedia;

    try {
      render(<Toaster position="top-left" />);
      act(() => {
        toast("Compact");
      });

      const section = screen.getByRole("region", { name: "Notifications" });
      expect(section.getAttribute("data-position")).toBe("top-center");

      act(() => {
        toast.clear();
      });
    } finally {
      window.matchMedia = originalMatchMedia;
    }
  });

  it("clamps the deck to the configured limit", () => {
    toastStore.dismiss();
    render(<Toaster limit={2} />);

    act(() => {
      toast("One");
      toast("Two");
      toast("Three");
    });

    expect(document.querySelectorAll(".shin-toast").length).toBe(2);
    expect(screen.queryByText("One")).toBeNull();
    expect(screen.getByText("Three")).toBeDefined();

    act(() => {
      toast.clear();
    });
  });

  it("keeps a single deck when several Toasters are mounted", () => {
    toastStore.dismiss();
    const appLevel = render(<Toaster position="bottom-right" />);
    const pageLevel = render(<Toaster position="top-left" />);

    act(() => {
      toast("Only once");
    });

    // The most recently mounted Toaster owns rendering — no duplicated card.
    const decks = document.querySelectorAll(".shin-toaster");
    expect(decks.length).toBe(1);
    expect(decks[0]?.getAttribute("data-position")).toBe("top-left");
    expect(screen.getAllByText("Only once").length).toBe(1);

    // Unmounting it hands rendering back to the app-level Toaster.
    act(() => {
      pageLevel.unmount();
    });

    const restored = document.querySelectorAll(".shin-toaster");
    expect(restored.length).toBe(1);
    expect(restored[0]?.getAttribute("data-position")).toBe("bottom-right");
    expect(screen.getAllByText("Only once").length).toBe(1);

    act(() => {
      toast.clear();
    });
    appLevel.unmount();
  });

  it("settles the loading toast when a promise factory throws synchronously", async () => {
    toastStore.dismiss();
    render(<Toaster />);

    const failure = new Error("sync boom");
    let caught: unknown;
    await act(async () => {
      await toast
        .promise(
          () => {
            throw failure;
          },
          { loading: "Working", success: "Done", error: "Sync failed" },
        )
        .catch((error: unknown) => {
          caught = error;
        });
    });

    expect(caught).toBe(failure);
    expect(screen.getByText("Sync failed")).toBeDefined();
    const [item] = toastStore.getSnapshot();
    expect(item?.loading).toBe(false);
    expect(item?.variant).toBe("danger");

    act(() => {
      toast.clear();
    });
  });

  it("keeps duration <= 0 and Infinity toasts until dismissed", async () => {
    toastStore.dismiss();
    render(<Toaster progress />);

    act(() => {
      toast("Zero duration", { duration: 0 });
      toast("Never expires", { duration: Number.POSITIVE_INFINITY });
    });

    await act(async () => {
      await new Promise((resolve) => setTimeout(resolve, 120));
    });

    expect(toastStore.getSnapshot()).toHaveLength(2);
    // Persistent toasts never render a countdown bar.
    expect(document.querySelector(".shin-toast-progress")).toBeNull();

    act(() => {
      toast.clear();
    });
  });

  it("hands the limit back to the previous Toaster on unmount", () => {
    toastStore.dismiss();
    const appLevel = render(<Toaster limit={5} />);
    const pageLevel = render(<Toaster limit={1} />);

    act(() => {
      toast("First");
      toast("Second");
    });
    // The active page-level deck clamps to its own limit.
    expect(toastStore.getSnapshot()).toHaveLength(1);

    act(() => {
      pageLevel.unmount();
    });

    // The app-level deck owns rendering (and its larger limit) again.
    act(() => {
      toast("Third");
      toast("Fourth");
    });
    expect(toastStore.getSnapshot()).toHaveLength(3);

    act(() => {
      toast.clear();
    });
    appLevel.unmount();
  });

  it("ignores limit changes from a non-active Toaster", () => {
    toastStore.dismiss();
    const appLevel = render(<Toaster limit={5} />);
    render(<Toaster limit={5} />);

    // The first Toaster is no longer active: lowering its limit must not clamp
    // the deck rendered by the second one.
    act(() => {
      appLevel.rerender(<Toaster limit={1} />);
    });

    act(() => {
      toast("A");
      toast("B");
      toast("C");
    });
    expect(toastStore.getSnapshot()).toHaveLength(3);

    act(() => {
      toast.clear();
    });
    appLevel.unmount();
  });

  it("pauses every countdown while the page is hidden", async () => {
    toastStore.dismiss();
    const setVisibility = (state: "visible" | "hidden") => {
      Object.defineProperty(document, "visibilityState", {
        configurable: true,
        get: () => state,
      });
      act(() => {
        document.dispatchEvent(new Event("visibilitychange"));
      });
    };

    try {
      setVisibility("hidden");
      render(<Toaster />);

      act(() => {
        toast("Background", { duration: 80 });
      });

      for (const card of document.querySelectorAll(".shin-toast")) {
        expect(card.getAttribute("data-paused")).toBe("true");
      }

      await act(async () => {
        await new Promise((resolve) => setTimeout(resolve, 200));
      });
      expect(toastStore.getSnapshot()).toHaveLength(1);

      setVisibility("visible");
      await waitFor(() => expect(toastStore.getSnapshot()).toHaveLength(0), {
        timeout: 3000,
      });
    } finally {
      Reflect.deleteProperty(document, "visibilityState");
      act(() => {
        document.dispatchEvent(new Event("visibilitychange"));
      });
    }
  });

  it("restores focus to the trigger element when the deck empties", async () => {
    toastStore.dismiss();
    const outside = document.createElement("button");
    outside.textContent = "outside";
    document.body.appendChild(outside);
    outside.focus();
    render(<Toaster />);

    act(() => {
      // Focus into the deck pauses countdowns, so clear it explicitly.
      toast("Focusable", { duration: Number.POSITIVE_INFINITY });
    });
    act(() => {
      fireEvent.keyDown(window, { key: "t", altKey: true });
    });

    const section = screen.getByRole("region", { name: "Notifications" });
    expect(document.activeElement).toBe(section);

    act(() => {
      toast.clear();
    });

    await waitFor(() => expect(document.activeElement).toBe(outside), {
      timeout: 3000,
    });
    outside.remove();
  });

  it("composes consumer event handlers on the notification region", () => {
    toastStore.dismiss();
    const handlers = {
      onPointerEnter: mock(),
      onPointerLeave: mock(),
      onMouseEnter: mock(),
      onMouseLeave: mock(),
      onFocus: mock(),
      onBlur: mock(),
      onKeyDown: mock(),
    };
    render(<Toaster {...handlers} />);
    act(() => {
      toast("Composed");
    });
    const section = screen.getByRole("region", { name: "Notifications" });

    act(() => {
      fireEvent.mouseEnter(section);
    });
    expect(handlers.onMouseEnter).toHaveBeenCalledTimes(1);
    expect(section.getAttribute("data-expanded")).toBe("true");

    act(() => {
      fireEvent.mouseLeave(section);
    });
    expect(handlers.onMouseLeave).toHaveBeenCalledTimes(1);

    act(() => {
      fireEvent.pointerEnter(section, { pointerType: "mouse" });
    });
    expect(handlers.onPointerEnter).toHaveBeenCalledTimes(1);
    act(() => {
      fireEvent.pointerLeave(section, { pointerType: "mouse" });
    });
    expect(handlers.onPointerLeave).toHaveBeenCalledTimes(1);

    act(() => {
      fireEvent.focus(section);
    });
    expect(handlers.onFocus).toHaveBeenCalledTimes(1);
    act(() => {
      fireEvent.blur(section);
    });
    expect(handlers.onBlur).toHaveBeenCalledTimes(1);

    act(() => {
      fireEvent.keyDown(section, { key: "Escape" });
    });
    expect(handlers.onKeyDown).toHaveBeenCalledTimes(1);
    expect(toastStore.getSnapshot()).toHaveLength(0);
  });

  it("does not steal focus back after the user moved away following the hotkey", async () => {
    toastStore.dismiss();
    const outside = document.createElement("button");
    outside.textContent = "outside";
    const movedTo = document.createElement("button");
    movedTo.textContent = "moved-to";
    document.body.append(outside, movedTo);
    outside.focus();
    render(<Toaster />);
    try {
      act(() => {
        toast("Auto dismiss", { duration: 60 });
      });
      act(() => {
        fireEvent.keyDown(window, { key: "t", altKey: true });
      });
      const section = screen.getByRole("region", { name: "Notifications" });
      expect(document.activeElement).toBe(section);

      act(() => {
        movedTo.focus();
      });
      expect(document.activeElement).toBe(movedTo);

      await waitFor(() => expect(toastStore.getSnapshot()).toHaveLength(0), {
        timeout: 3000,
      });
      await act(async () => {
        await new Promise((resolve) => setTimeout(resolve, 150));
      });
      expect(document.activeElement).toBe(movedTo);
    } finally {
      outside.remove();
      movedTo.remove();
    }
  });

  it("portals the toaster inside the topmost open Modal dialog and avoids duplicate toast text", () => {
    toastStore.dismiss();
    render(
      <>
        <Modal defaultOpen>
          <ModalContent>
            <ModalTitle>Inside dialog</ModalTitle>
          </ModalContent>
        </Modal>
        <Toaster />
      </>,
    );

    const dialog = document.querySelector("dialog");
    expect(dialog?.open).toBe(true);

    act(() => {
      toast("Modal notice");
    });

    expect(dialog?.querySelector(".shin-toaster")).not.toBeNull();
    expect(screen.getAllByText("Modal notice")).toHaveLength(1);

    act(() => {
      toast.clear();
    });
  });

  it("announces polite/assertive live regions including non-front toast updates", async () => {
    render(<Toaster />);

    let promiseToastId = "";
    act(() => {
      promiseToastId = toast("Uploading...", { variant: "info" });
      toast("Newer toast", { variant: "info" });
    });

    await act(async () => {
      await new Promise((resolve) => requestAnimationFrame(() => resolve(undefined)));
    });

    act(() => {
      toast.update(promiseToastId, {
        title: "Upload failed",
        variant: "danger",
      });
    });

    await act(async () => {
      await new Promise((resolve) => requestAnimationFrame(() => resolve(undefined)));
    });

    const assertive = document.querySelector('[data-shin-toast-live="assertive"]');
    expect(assertive).not.toBeNull();
    expect(assertive?.textContent).toContain("Upload failed");

    act(() => {
      toast.clear();
    });
  });
});
