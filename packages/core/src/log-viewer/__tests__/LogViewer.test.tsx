import { describe, expect, test } from "bun:test";
import { fireEvent, render, screen } from "@testing-library/react";
import { LogViewer } from "../LogViewer";
import type { LogLine } from "../types";

const lines: LogLine[] = [
  { id: 1, level: "info", time: "10:00", message: "\u001b[32mready\u001b[0m on port 3000" },
  { id: 2, level: "error", time: "10:01", message: "connect to Đà Nẵng failed" },
  { id: 3, level: "info", time: "10:02", message: "retrying" },
];

describe("LogViewer", () => {
  test("strips escape codes and keeps their color", () => {
    render(<LogViewer lines={lines} />);
    const ready = screen.getByText("ready");
    expect(ready.style.getPropertyValue("--shin-log-ansi")).toBe("#0dbc79");
    expect(screen.getByRole("list").textContent).not.toContain("[32m");
  });

  test("filters by level and by text without accents", async () => {
    render(<LogViewer lines={lines} />);
    fireEvent.click(screen.getByRole("button", { name: "error" }));
    expect(screen.getByText("1 of 3 lines")).toBeDefined();
    fireEvent.click(screen.getByRole("button", { name: "All" }));
    fireEvent.change(screen.getByRole("searchbox"), { target: { value: "da nang" } });
    expect(await screen.findByText("1 of 3 lines")).toBeDefined();
  });

  test("highlights the search match", async () => {
    const { container } = render(<LogViewer lines={lines} />);
    fireEvent.change(screen.getByRole("searchbox"), { target: { value: "PORT" } });
    await screen.findByText("1 of 3 lines");
    expect(container.querySelector("mark")?.textContent).toBe("port");
  });
});
