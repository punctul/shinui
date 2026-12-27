import { describe, expect, mock, test } from "bun:test";
import { act, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { createRef, useState } from "react";
import { Select, SelectContent, SelectItem, SelectTrigger } from "../../select";
import {
  Modal,
  ModalClose,
  ModalContent,
  ModalDescription,
  ModalFooter,
  ModalHeader,
  ModalTitle,
  ModalTrigger,
} from "..";

function renderDrawer(
  props: { side?: "left" | "right" | "top" | "bottom"; size?: "sm" | "md" } = {},
) {
  return render(
    <Modal variant="drawer" {...props}>
      <ModalTrigger>Open filters</ModalTrigger>
      <ModalContent>
        <ModalHeader>
          <ModalTitle>Filters</ModalTitle>
          <ModalDescription>Refine the search results.</ModalDescription>
        </ModalHeader>
        <ModalFooter>
          <ModalClose>Cancel</ModalClose>
        </ModalFooter>
      </ModalContent>
    </Modal>,
  );
}

describe("Modal (Native <dialog> — dialog skin)", () => {
  test("propagates density to the dialog surface", () => {
    render(
      <Modal density="ultra" defaultOpen>
        <ModalContent>
          <ModalTitle>Density</ModalTitle>
        </ModalContent>
      </Modal>,
    );
    expect(document.querySelector("dialog")?.getAttribute("data-density")).toBe("ultra");
  });

  test("opens from the trigger and connects a11y labels", () => {
    render(
      <Modal>
        <ModalTrigger>Open Modal</ModalTrigger>
        <ModalContent>
          <ModalHeader>
            <ModalTitle>Modal Heading</ModalTitle>
            <ModalDescription>Description text for modal</ModalDescription>
          </ModalHeader>
          <ModalFooter>
            <ModalClose>Dismiss</ModalClose>
          </ModalFooter>
        </ModalContent>
      </Modal>,
    );

    const trigger = screen.getByRole("button", { name: "Open Modal" });
    expect(trigger.getAttribute("aria-expanded")).toBe("false");

    const dialog = document.querySelector("dialog") as HTMLDialogElement;
    expect(dialog.getAttribute("data-variant")).toBe("dialog");
    expect(dialog.open).toBe(false);

    fireEvent.click(trigger);
    expect(dialog.open).toBe(true);
    expect(trigger.getAttribute("aria-expanded")).toBe("true");

    const title = screen.getByText("Modal Heading");
    const desc = screen.getByText("Description text for modal");
    expect(dialog.getAttribute("aria-labelledby")).toBe(title.id);
    expect(dialog.getAttribute("aria-describedby")).toBe(desc.id);

    fireEvent.click(screen.getByRole("button", { name: "Dismiss" }));
    expect(dialog.open).toBe(false);
  });

  test("supports an explicit id so external triggers keep a stable aria-controls", () => {
    render(
      <Modal id="site-mobile-nav">
        <ModalTrigger>Open Nav</ModalTrigger>
        <ModalContent>
          <ModalTitle>Nav Title</ModalTitle>
        </ModalContent>
      </Modal>,
    );

    const dialog = document.querySelector("dialog") as HTMLDialogElement;
    expect(dialog.id).toBe("site-mobile-nav");
    const trigger = screen.getByRole("button", { name: "Open Nav" });
    expect(trigger.getAttribute("aria-controls")).toBe("site-mobile-nav");
  });

  test("supports controlled open state and callbacks", () => {
    const handleOpenChange = mock();
    const { rerender } = render(
      <Modal open={false} onOpenChange={handleOpenChange}>
        <ModalTrigger>Trigger</ModalTrigger>
        <ModalContent>
          <ModalTitle>Controlled Modal</ModalTitle>
        </ModalContent>
      </Modal>,
    );

    const dialog = document.querySelector("dialog") as HTMLDialogElement;
    expect(dialog.open).toBe(false);

    fireEvent.click(screen.getByRole("button", { name: "Trigger" }));
    expect(handleOpenChange).toHaveBeenCalledWith(true);

    rerender(
      <Modal open={true} onOpenChange={handleOpenChange}>
        <ModalTrigger>Trigger</ModalTrigger>
        <ModalContent>
          <ModalTitle>Controlled Modal</ModalTitle>
        </ModalContent>
      </Modal>,
    );
    expect(dialog.open).toBe(true);
  });

  test("handles native cancel and backdrop dismissal", () => {
    const handleOpenChange = mock();
    render(
      <Modal onOpenChange={handleOpenChange}>
        <ModalTrigger>Open</ModalTrigger>
        <ModalContent>
          <ModalTitle>Escape Test</ModalTitle>
        </ModalContent>
      </Modal>,
    );

    const dialog = document.querySelector("dialog") as HTMLDialogElement;
    const trigger = screen.getByRole("button", { name: "Open" });

    fireEvent.click(trigger);
    fireEvent.click(dialog);
    expect(handleOpenChange).toHaveBeenCalledWith(false);

    fireEvent.click(trigger);
    fireEvent(dialog, new Event("cancel", { cancelable: true }));
    expect(handleOpenChange).toHaveBeenLastCalledWith(false);
  });

  test("render (element and function forms) compose trigger and close", () => {
    render(
      <Modal>
        <ModalTrigger render={<button type="button" data-testid="custom-open" />}>
          Open Custom
        </ModalTrigger>
        <ModalContent>
          <ModalTitle>Custom Modal</ModalTitle>
          <ModalClose render={<button type="button" data-testid="custom-close" />}>
            Dismiss
          </ModalClose>
        </ModalContent>
      </Modal>,
    );

    const dialog = document.querySelector("dialog") as HTMLDialogElement;
    const openTrigger = screen.getByTestId("custom-open");
    expect(openTrigger.textContent).toBe("Open Custom");
    fireEvent.click(openTrigger);
    expect(dialog.open).toBe(true);
    fireEvent.click(screen.getByTestId("custom-close"));
    expect(dialog.open).toBe(false);
  });

  test("ModalClose preserves custom render element children when outer children are omitted", () => {
    render(
      <Modal defaultOpen>
        <ModalContent>
          <ModalTitle>Confirm</ModalTitle>
          <ModalClose
            render={
              <button type="button" data-testid="cancel-close">
                Cancel
              </button>
            }
          />
        </ModalContent>
      </Modal>,
    );

    const dialog = document.querySelector("dialog") as HTMLDialogElement;
    const cancelBtn = screen.getByTestId("cancel-close");
    expect(cancelBtn.textContent).toBe("Cancel");
    fireEvent.click(cancelBtn);
    expect(dialog.open).toBe(false);
  });

  test("omits aria-describedby when no ModalDescription is rendered", () => {
    render(
      <Modal>
        <ModalTrigger>Open</ModalTrigger>
        <ModalContent>
          <ModalTitle>Title only</ModalTitle>
        </ModalContent>
      </Modal>,
    );

    const dialog = document.querySelector("dialog") as HTMLDialogElement;
    expect(dialog.getAttribute("aria-describedby")).toBeNull();
    expect(dialog.getAttribute("aria-labelledby")).not.toBeNull();
  });

  test("portals a nested overlay into the dialog element (top layer)", () => {
    render(
      <Modal open>
        <ModalContent>
          <ModalTitle>Pick one</ModalTitle>
          <Select>
            <SelectTrigger>Choose</SelectTrigger>
            <SelectContent>
              <SelectItem value="a">Option A</SelectItem>
            </SelectContent>
          </Select>
        </ModalContent>
      </Modal>,
    );

    fireEvent.click(screen.getByRole("combobox"));

    const dialog = document.querySelector("dialog") as HTMLDialogElement;
    const content = document.querySelector(".shin-select-content");
    expect(content).not.toBeNull();
    expect(dialog.contains(content)).toBe(true);
  });

  test("merges a consumer ref without breaking native open synchronization", () => {
    const ref = createRef<HTMLDialogElement>();
    render(
      <Modal defaultOpen={true}>
        <ModalContent ref={ref} aria-label="Ref modal">
          <ModalTitle>Ref modal</ModalTitle>
        </ModalContent>
      </Modal>,
    );

    expect(ref.current).not.toBeNull();
    expect(ref.current?.open).toBe(true);
  });
});

describe("Modal (Native <dialog> — drawer skin)", () => {
  test("opens from the trigger, links labels and exposes side/size data attributes", () => {
    renderDrawer({ side: "left", size: "sm" });

    fireEvent.click(screen.getByRole("button", { name: "Open filters" }));

    const dialog = document.querySelector("dialog") as HTMLDialogElement;
    expect(dialog.open).toBe(true);
    expect(dialog.getAttribute("data-variant")).toBe("drawer");
    expect(dialog.getAttribute("data-side")).toBe("left");
    expect(dialog.getAttribute("data-size")).toBe("sm");

    const title = screen.getByText("Filters");
    const description = screen.getByText("Refine the search results.");
    expect(dialog.getAttribute("aria-labelledby")).toBe(title.id);
    expect(dialog.getAttribute("aria-describedby")).toBe(description.id);
  });

  test("defaults to the right edge and closes via ModalClose", () => {
    renderDrawer();

    fireEvent.click(screen.getByRole("button", { name: "Open filters" }));
    const dialog = document.querySelector("dialog") as HTMLDialogElement;
    expect(dialog.getAttribute("data-side")).toBe("right");

    fireEvent.click(screen.getByRole("button", { name: "Cancel" }));
    expect(dialog.open).toBe(false);
  });

  test("composes consumer onCancel/onClick handlers without losing dismissal", () => {
    const onCancel = mock();
    const onClick = mock();

    render(
      <Modal variant="drawer">
        <ModalTrigger>Open</ModalTrigger>
        <ModalContent onCancel={onCancel} onClick={onClick}>
          <p>Panel</p>
        </ModalContent>
      </Modal>,
    );

    fireEvent.click(screen.getByRole("button", { name: "Open" }));
    const dialog = document.querySelector("dialog") as HTMLDialogElement;

    fireEvent.click(dialog);
    expect(onClick).toHaveBeenCalledTimes(1);
    expect(dialog.open).toBe(false);

    fireEvent.click(screen.getByRole("button", { name: "Open" }));
    fireEvent(dialog, new Event("cancel", { cancelable: true }));
    expect(onCancel).toHaveBeenCalledTimes(1);
    expect(dialog.open).toBe(false);
  });

  test("drags a drawer past the threshold to dismiss", async () => {
    render(
      <Modal variant="drawer" dragToDismiss defaultOpen>
        <ModalContent>
          <ModalTitle>Draggable panel</ModalTitle>
        </ModalContent>
      </Modal>,
    );

    const dialog = document.querySelector("dialog") as HTMLDialogElement;
    const body = dialog.querySelector(".shin-modal-body") as HTMLElement;
    const pointerId = 1;
    body.setPointerCapture = mock();
    body.hasPointerCapture = () => true;
    body.releasePointerCapture = mock();

    await act(async () => {
      fireEvent.pointerDown(body, { clientX: 300, clientY: 100, pointerId });
      fireEvent.pointerMove(body, { clientX: 460, clientY: 100, pointerId });
      await new Promise((resolve) => requestAnimationFrame(() => resolve(undefined)));
      fireEvent.pointerUp(body, { clientX: 460, clientY: 100, pointerId });
    });

    await waitFor(() => expect(dialog.open).toBe(false), { timeout: 2000 });
  });

  test("bottom sheet drags from the handle without blocking content scroll", async () => {
    render(
      <Modal variant="drawer" side="bottom" dragToDismiss defaultOpen>
        <ModalContent>
          <ModalTitle>Scrollable sheet</ModalTitle>
          <p data-testid="sheet-content">Long content</p>
        </ModalContent>
      </Modal>,
    );

    const dialog = document.querySelector("dialog") as HTMLDialogElement;
    const body = dialog.querySelector(".shin-modal-body") as HTMLElement;
    const handle = dialog.querySelector(".shin-modal-handle") as HTMLElement;
    expect(handle).not.toBeNull();
    body.setPointerCapture = mock();
    body.hasPointerCapture = () => true;
    body.releasePointerCapture = mock();

    await act(async () => {
      // A drag that starts on content belongs to native scrolling, not dismiss.
      fireEvent.pointerDown(screen.getByTestId("sheet-content"), {
        clientX: 100,
        clientY: 100,
        pointerId: 1,
      });
      fireEvent.pointerMove(body, { clientX: 100, clientY: 260, pointerId: 1 });
      await new Promise((resolve) => requestAnimationFrame(() => resolve(undefined)));
      fireEvent.pointerUp(body, { clientX: 100, clientY: 260, pointerId: 1 });
      await new Promise((resolve) => setTimeout(resolve, 200));
    });

    expect(dialog.open).toBe(true);

    await act(async () => {
      fireEvent.pointerDown(handle, { clientX: 100, clientY: 100, pointerId: 2 });
      fireEvent.pointerMove(body, { clientX: 100, clientY: 260, pointerId: 2 });
      await new Promise((resolve) => requestAnimationFrame(() => resolve(undefined)));
      fireEvent.pointerUp(body, { clientX: 100, clientY: 260, pointerId: 2 });
    });

    await waitFor(() => expect(dialog.open).toBe(false), { timeout: 2000 });
  });

  test("stays reopenable after a native close event", () => {
    renderDrawer();

    const trigger = screen.getByRole("button", { name: "Open filters" });
    fireEvent.click(trigger);
    const dialog = document.querySelector("dialog") as HTMLDialogElement;
    expect(dialog.open).toBe(true);

    fireEvent(dialog, new Event("close"));

    fireEvent.click(trigger);
    expect(dialog.open).toBe(true);
  });

  test("does not close when pointerdown starts inside content and releases on the backdrop", () => {
    render(
      <Modal defaultOpen>
        <ModalContent>
          <ModalTitle>Confirm</ModalTitle>
          <p data-testid="inside">Drag start</p>
        </ModalContent>
      </Modal>,
    );

    const dialog = document.querySelector("dialog") as HTMLDialogElement;
    fireEvent.pointerDown(screen.getByTestId("inside"));
    fireEvent.click(dialog);
    expect(dialog.open).toBe(true);
  });

  test("moves focus to initialFocus target when opened", () => {
    const focusRef = createRef<HTMLButtonElement>();
    render(
      <Modal defaultOpen>
        <ModalContent initialFocus={focusRef}>
          <ModalTitle>Focus target</ModalTitle>
          <button type="button">First</button>
          <button type="button" ref={focusRef}>
            Preferred
          </button>
        </ModalContent>
      </Modal>,
    );

    expect(document.activeElement).toBe(focusRef.current);
  });

  test("does not re-apply initialFocus when the modal re-renders while open", () => {
    const focusRef = createRef<HTMLButtonElement>();
    function StatefulModal() {
      const [count, setCount] = useState(0);
      return (
        <Modal defaultOpen>
          <ModalContent initialFocus={focusRef}>
            <ModalTitle>Focus target</ModalTitle>
            <button type="button" onClick={() => setCount((value) => value + 1)}>
              Rerender {count}
            </button>
            <button type="button" ref={focusRef}>
              Preferred
            </button>
          </ModalContent>
        </Modal>
      );
    }

    render(<StatefulModal />);
    const other = screen.getByText("Rerender 0");
    other.focus();
    expect(document.activeElement).toBe(other);

    fireEvent.click(other);
    expect(screen.getByText("Rerender 1")).toBeDefined();
    expect(document.activeElement).toBe(other);
  });

  test("keeps a pending drawer drag-dismiss exit when the modal re-renders", async () => {
    const handleOpenChange = mock();
    const { rerender } = render(
      <Modal variant="drawer" side="right" dragToDismiss open onOpenChange={handleOpenChange}>
        <ModalContent>
          <ModalTitle>Draggable panel</ModalTitle>
        </ModalContent>
      </Modal>,
    );

    const dialog = document.querySelector("dialog") as HTMLDialogElement;
    const body = dialog.querySelector(".shin-modal-body") as HTMLElement;
    body.setPointerCapture = mock();
    body.hasPointerCapture = () => true;
    body.releasePointerCapture = mock();

    await act(async () => {
      fireEvent.pointerDown(body, { clientX: 300, clientY: 100, pointerId: 1 });
      fireEvent.pointerMove(body, { clientX: 460, clientY: 100, pointerId: 1 });
      await new Promise((resolve) => requestAnimationFrame(() => resolve(undefined)));
      fireEvent.pointerUp(body, { clientX: 460, clientY: 100, pointerId: 1 });
    });

    rerender(
      <Modal variant="drawer" side="right" dragToDismiss open onOpenChange={handleOpenChange}>
        <ModalContent data-tick="1">
          <ModalTitle>Draggable panel</ModalTitle>
        </ModalContent>
      </Modal>,
    );

    expect(dialog.style.translate).not.toBe("");
    await waitFor(() => expect(handleOpenChange).toHaveBeenCalledWith(false), { timeout: 2000 });
  });

  test("ignores right-click and overlapping pointers during a drawer swipe", async () => {
    render(
      <Modal variant="drawer" side="right" dragToDismiss defaultOpen>
        <ModalContent>
          <ModalTitle>Draggable panel</ModalTitle>
        </ModalContent>
      </Modal>,
    );

    const dialog = document.querySelector("dialog") as HTMLDialogElement;
    const body = dialog.querySelector(".shin-modal-body") as HTMLElement;
    body.setPointerCapture = mock();
    body.hasPointerCapture = () => true;
    body.releasePointerCapture = mock();

    await act(async () => {
      fireEvent.pointerDown(body, {
        pointerType: "mouse",
        button: 2,
        pointerId: 1,
        clientX: 300,
        clientY: 100,
      });
      fireEvent.pointerMove(body, {
        pointerType: "mouse",
        pointerId: 1,
        clientX: 460,
        clientY: 100,
      });
      await new Promise((resolve) => requestAnimationFrame(() => resolve(undefined)));
      fireEvent.pointerUp(body, { pointerType: "mouse", pointerId: 1, clientX: 460, clientY: 100 });
      await new Promise((resolve) => setTimeout(resolve, 200));
    });
    expect(dialog.open).toBe(true);

    await act(async () => {
      fireEvent.pointerDown(body, {
        pointerType: "mouse",
        button: 0,
        pointerId: 2,
        clientX: 300,
        clientY: 100,
      });
      fireEvent.pointerDown(body, { pointerType: "touch", pointerId: 3, clientX: 0, clientY: 100 });
      fireEvent.pointerMove(body, {
        pointerType: "touch",
        pointerId: 3,
        clientX: 480,
        clientY: 100,
      });
      fireEvent.pointerUp(body, { pointerType: "touch", pointerId: 3, clientX: 480, clientY: 100 });
      fireEvent.pointerMove(body, {
        pointerType: "mouse",
        pointerId: 2,
        clientX: 320,
        clientY: 100,
      });
      await new Promise((resolve) => requestAnimationFrame(() => resolve(undefined)));
      fireEvent.pointerUp(body, {
        pointerType: "mouse",
        pointerId: 2,
        clientX: 320,
        clientY: 100,
      });
      await new Promise((resolve) => setTimeout(resolve, 200));
    });
    expect(dialog.open).toBe(true);
  });
});
