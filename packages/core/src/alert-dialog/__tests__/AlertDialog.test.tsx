import { describe, expect, mock, test } from "bun:test";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { fireEvent, render, screen } from "@testing-library/react";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "..";
import {
  AlertDialogFooter as AlertDialogFooterSlot,
  AlertDialogHeader as AlertDialogHeaderSlot,
} from "../slots";

function renderAlertDialog() {
  return render(
    <AlertDialog>
      <AlertDialogTrigger>Delete project</AlertDialogTrigger>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>Delete project?</AlertDialogTitle>
          <AlertDialogDescription>This action cannot be undone.</AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel>Keep project</AlertDialogCancel>
          <AlertDialogAction>Delete</AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>,
  );
}

describe("AlertDialog (Native <dialog> Confirmation)", () => {
  test("opens with role=alertdialog and wires title/description labels", () => {
    renderAlertDialog();

    fireEvent.click(screen.getByRole("button", { name: "Delete project" }));

    const dialog = document.querySelector("dialog") as HTMLDialogElement;
    expect(dialog.open).toBe(true);
    expect(dialog.getAttribute("role")).toBe("alertdialog");

    const title = screen.getByText("Delete project?");
    const description = screen.getByText("This action cannot be undone.");
    expect(dialog.getAttribute("aria-labelledby")).toBe(title.id);
    expect(dialog.getAttribute("aria-describedby")).toBe(description.id);
  });

  test("does not dismiss on backdrop click", () => {
    renderAlertDialog();

    fireEvent.click(screen.getByRole("button", { name: "Delete project" }));
    const dialog = document.querySelector("dialog") as HTMLDialogElement;
    expect(dialog.open).toBe(true);

    fireEvent.click(dialog);
    expect(dialog.open).toBe(true);
  });

  test("closes on the native cancel event (Escape)", () => {
    const onOpenChange = mock();
    render(
      <AlertDialog open onOpenChange={onOpenChange}>
        <AlertDialogContent>
          <AlertDialogTitle>Confirm removal</AlertDialogTitle>
        </AlertDialogContent>
      </AlertDialog>,
    );

    const dialog = document.querySelector("dialog") as HTMLDialogElement;
    expect(dialog.open).toBe(true);

    fireEvent(dialog, new Event("cancel", { cancelable: true }));
    expect(onOpenChange).toHaveBeenCalledWith(false);
  });

  test("Cancel and Action both close the dialog with expected variants", () => {
    renderAlertDialog();

    fireEvent.click(screen.getByRole("button", { name: "Delete project" }));
    const dialog = document.querySelector("dialog") as HTMLDialogElement;

    const cancel = screen.getByRole("button", { name: "Keep project" });
    expect(cancel.getAttribute("data-variant")).toBe("outline");
    expect(document.activeElement).toBe(cancel);
    fireEvent.click(cancel);
    expect(dialog.open).toBe(false);

    fireEvent.click(screen.getByRole("button", { name: "Delete project" }));
    const action = screen.getByRole("button", { name: "Delete" });
    expect(action.getAttribute("data-variant")).toBe("solid");
    expect(action.getAttribute("data-color")).toBe("danger");
    fireEvent.click(action);
    expect(dialog.open).toBe(false);
  });
});

describe("AlertDialog static slots", () => {
  test("render header and footer without the client shell", () => {
    render(
      <AlertDialogHeaderSlot className="custom-header">
        <h2>Title</h2>
      </AlertDialogHeaderSlot>,
    );
    render(<AlertDialogFooterSlot data-testid="footer">Actions</AlertDialogFooterSlot>);

    const header = screen.getByText("Title").parentElement;
    expect(header?.className).toContain("shin-modal-header");
    expect(header?.className).toContain("custom-header");
    const footer = screen.getByTestId("footer");
    expect(footer.className).toContain("shin-modal-footer");
  });

  test("slots entrypoint stays server-safe", () => {
    const source = readFileSync(resolve(import.meta.dirname, "../slots/index.ts"), "utf-8");
    const slotSource = readFileSync(
      resolve(import.meta.dirname, "../AlertDialogSlots.tsx"),
      "utf-8",
    );
    expect(source).not.toMatch(/use client/);
    expect(slotSource).not.toMatch(/use client/);
  });
});
