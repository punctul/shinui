import { describe, expect, test } from "bun:test";
import { act, fireEvent, render, screen } from "@testing-library/react";
import { createRef, useState } from "react";
import { Button } from "../button";
import { CodeBlock } from "../codeblock";
import { CopyButton } from "../codeblock/copy";
import {
  Combobox,
  ComboboxContent,
  ComboboxItem,
  ComboboxList,
  ComboboxTrigger,
} from "../combobox";
import { Command, CommandDialog, CommandInput, CommandItem, CommandList } from "../command";
import { DatePicker } from "../date-picker";
import { DateTimePicker } from "../date-time-picker";
import {
  DropdownMenu,
  DropdownMenuCheckboxItem,
  DropdownMenuContent,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuTrigger,
} from "../dropdown-menu";
import { GaugeChart } from "../gauge-chart";
import { NavLinkActive, NavPathProvider } from "../nav/interactive";
import { NumberField } from "../number-field";
import { RadioGroup, RadioGroupItem } from "../radio-group";
import { SplitPanes } from "../resizable";
import { RangeSlider } from "../slider";
import { measureColumnFitWidth } from "../table/utils/fit-content";
import { Tooltip, TooltipContent, TooltipTrigger } from "../tooltip";
import { Transfer } from "../transfer";
import { TreeView } from "../tree-view";

describe("audit regression tests (@punctul/core)", () => {
  test("MenuCheckboxItem and MenuRadioItem preserve ARIA roles", () => {
    render(
      <DropdownMenu defaultOpen>
        <DropdownMenuTrigger>Open</DropdownMenuTrigger>
        <DropdownMenuContent>
          <DropdownMenuCheckboxItem checked>Notify</DropdownMenuCheckboxItem>
          <DropdownMenuRadioGroup value="a">
            <DropdownMenuRadioItem value="a">Option A</DropdownMenuRadioItem>
          </DropdownMenuRadioGroup>
        </DropdownMenuContent>
      </DropdownMenu>,
    );

    expect(screen.getByRole("menuitemcheckbox", { name: "Notify" })).toBeTruthy();
    expect(screen.getByRole("menuitemradio", { name: "Option A" })).toBeTruthy();
  });

  test("RadioGroupItem composes consumer onChange without losing selection", () => {
    let consumerCalled = false;
    let selected = "a";
    render(
      <RadioGroup
        value={selected}
        onValueChange={(next) => {
          selected = next;
        }}
      >
        <RadioGroupItem value="a" label="A" />
        <RadioGroupItem
          value="b"
          label="B"
          onChange={() => {
            consumerCalled = true;
          }}
        />
      </RadioGroup>,
    );

    fireEvent.click(screen.getByLabelText("B"));
    expect(selected).toBe("b");
    expect(consumerCalled).toBe(true);
  });

  test("CopyButton runs consumer onClick and skips copy when defaultPrevented", async () => {
    const originalClipboard = navigator.clipboard;
    let copied = "";
    Object.defineProperty(navigator, "clipboard", {
      configurable: true,
      value: {
        writeText: async (text: string) => {
          copied = text;
        },
      },
    });
    try {
      let clicks = 0;
      render(
        <CopyButton
          text="hello"
          onClick={(e) => {
            clicks += 1;
            e.preventDefault();
          }}
        />,
      );
      fireEvent.click(screen.getByRole("button"));
      expect(clicks).toBe(1);
      expect(copied).toBe("");
    } finally {
      Object.defineProperty(navigator, "clipboard", {
        configurable: true,
        value: originalClipboard,
      });
    }
  });

  test("Button in disabled href mode strips onClick", () => {
    let clicked = false;
    render(
      <Button
        href="/docs"
        disabled
        onClick={() => {
          clicked = true;
        }}
      >
        Docs
      </Button>,
    );
    const link = screen.getByText("Docs").closest("a")!;
    expect(link.getAttribute("href")).toBeNull();
    expect(link.getAttribute("aria-disabled")).toBe("true");
    fireEvent.click(link);
    expect(clicked).toBe(false);
  });

  test("CodeBlock prioritizes copyText prop and decodes entities from trustedHtml", async () => {
    const originalClipboard = navigator.clipboard;
    const copies: string[] = [];
    Object.defineProperty(navigator, "clipboard", {
      configurable: true,
      value: {
        writeText: async (text: string) => {
          copies.push(text);
        },
      },
    });
    try {
      const { rerender } = render(<CodeBlock code="$ bun add shinui" copyText="bun add shinui" />);
      fireEvent.click(screen.getByRole("button", { name: "Copy code" }));
      rerender(<CodeBlock trustedHtml={"<span>&lt;div&gt;a &amp; b&lt;/div&gt;</span>"} />);
      fireEvent.click(screen.getByRole("button", { name: "Copy code" }));
      await act(async () => {
        await Promise.resolve();
      });
      expect(copies[0]).toBe("bun add shinui");
      expect(copies[1]).toBe("<div>a & b</div>");
    } finally {
      Object.defineProperty(navigator, "clipboard", {
        configurable: true,
        value: originalClipboard,
      });
    }
  });

  test("Tooltip unmounting while open does not fire onOpenChange when sibling opens", () => {
    let firstCloses = 0;
    const { unmount } = render(
      <Tooltip
        defaultOpen
        onOpenChange={(next) => {
          if (!next) firstCloses += 1;
        }}
      >
        <TooltipTrigger>First</TooltipTrigger>
        <TooltipContent>First tip</TooltipContent>
      </Tooltip>,
    );
    unmount();

    render(
      <Tooltip defaultOpen>
        <TooltipTrigger>Second</TooltipTrigger>
        <TooltipContent>Second tip</TooltipContent>
      </Tooltip>,
    );
    expect(firstCloses).toBe(0);
  });

  test("NavLinkActive honors match predicate even when href is omitted", () => {
    render(
      <NavPathProvider pathname="/settings/billing">
        <NavLinkActive match={(path) => path.startsWith("/settings")}>Settings</NavLinkActive>
      </NavPathProvider>,
    );
    expect(screen.getByText("Settings").closest("a")?.getAttribute("aria-current")).toBe("page");
  });

  test("RangeSlider forwards ref to the minimum input only", () => {
    const ref = createRef<HTMLInputElement>();
    render(<RangeSlider ref={ref} minLabel="Min" maxLabel="Max" defaultValue={[10, 90]} />);
    expect(ref.current).toBe(screen.getByLabelText("Min"));
    expect(ref.current).not.toBe(screen.getByLabelText("Max"));
  });

  test("NumberField preserves negative sign for Unicode minus and accounting currency", () => {
    const values: (number | null)[] = [];
    const { rerender } = render(
      <NumberField
        aria-label="Nordic"
        locale="sv-SE"
        defaultValue={0}
        onValueChange={(next) => {
          values.push(next);
        }}
      />,
    );
    const nordic = screen.getByLabelText("Nordic") as HTMLInputElement;
    fireEvent.focus(nordic);
    fireEvent.change(nordic, { target: { value: "\u221242" } });
    fireEvent.blur(nordic);
    expect(values.at(-1)).toBe(-42);

    rerender(
      <NumberField
        aria-label="Accounting"
        format={{ style: "currency", currency: "USD", currencySign: "accounting" }}
        onValueChange={(next) => {
          values.push(next);
        }}
      />,
    );
    const acct = screen.getByLabelText("Accounting") as HTMLInputElement;
    fireEvent.focus(acct);
    fireEvent.change(acct, { target: { value: "($10.00)" } });
    fireEvent.blur(acct);
    expect(values.at(-1)).toBe(-10);
  });

  test("TreeView '*' expands all collapsed siblings in a single controlled update", () => {
    const updates: string[][] = [];
    function ControlledTree() {
      const [expanded, setExpanded] = useState<Set<string>>(new Set());
      return (
        <TreeView
          aria-label="Files"
          items={[
            { key: "a", label: "A", children: [{ key: "a1", label: "A1" }] },
            { key: "b", label: "B", children: [{ key: "b1", label: "B1" }] },
            { key: "c", label: "C", children: [{ key: "c1", label: "C1" }] },
          ]}
          expandedKeys={expanded}
          onExpandedChange={(next) => {
            updates.push([...next].toSorted());
            setExpanded(next);
          }}
        />
      );
    }

    render(<ControlledTree />);
    const itemA = screen.getByRole("treeitem", { name: /A/ });
    fireEvent.keyDown(itemA, { key: "*" });
    expect(updates).toEqual([["a", "b", "c"]]);
  });

  test("Command ignores IME Enter and CommandDialog closes on controlled re-select", () => {
    let selectedCount = 0;
    render(
      <Command>
        <CommandInput placeholder="Search" />
        <CommandList>
          <CommandItem
            value="open"
            onSelect={() => {
              selectedCount += 1;
            }}
          >
            Open
          </CommandItem>
        </CommandList>
      </Command>,
    );
    const input = screen.getByPlaceholderText("Search");
    fireEvent.keyDown(input, { key: "Enter", keyCode: 229 });
    expect(selectedCount).toBe(0);

    let openState = true;
    function DialogDemo() {
      const [open, setOpen] = useState(true);
      openState = open;
      return (
        <CommandDialog open={open} onOpenChange={setOpen} value="same" closeOnSelect>
          <CommandList>
            <CommandItem value="same">Same Item</CommandItem>
          </CommandList>
        </CommandDialog>
      );
    }
    render(<DialogDemo />);
    fireEvent.click(screen.getByRole("option", { name: "Same Item" }));
    expect(openState).toBe(false);
  });

  test("Combobox allows empty-string option selection via keyboard", () => {
    let picked: string | string[] | undefined = "initial";
    render(
      <Combobox
        defaultOpen
        onValueChange={(next) => {
          picked = next;
        }}
      >
        <ComboboxTrigger>Pick</ComboboxTrigger>
        <ComboboxContent>
          <ComboboxList>
            <ComboboxItem value="">None</ComboboxItem>
          </ComboboxList>
        </ComboboxContent>
      </Combobox>,
    );
    fireEvent.keyDown(screen.getByRole("combobox"), { key: "Space" });
    fireEvent.keyDown(screen.getByRole("combobox"), { key: "Enter" });
    expect(picked).toBe("");
  });

  test("DatePicker and DateTimePicker handle Invalid Date without throwing", () => {
    const invalid = new Date("invalid");
    expect(() => render(<DatePicker value={invalid} aria-label="Date" />)).not.toThrow();
    expect(() => render(<DateTimePicker value={invalid} aria-label="DateTime" />)).not.toThrow();
  });

  test("Transfer filtered move preserves checked state of hidden items", () => {
    render(
      <Transfer
        searchable
        defaultValue={[]}
        data={[
          { value: "alpha", label: "Alpha" },
          { value: "beta", label: "Beta" },
        ]}
      />,
    );
    fireEvent.click(screen.getByLabelText("Alpha"));
    fireEvent.click(screen.getByLabelText("Beta"));
    const searchInputs = screen.getAllByRole("searchbox");
    fireEvent.change(searchInputs[0]!, { target: { value: "Alpha" } });
    fireEvent.click(screen.getByRole("button", { name: "Move selected right" }));
    fireEvent.change(searchInputs[0]!, { target: { value: "" } });
    expect((screen.getByLabelText("Beta") as HTMLInputElement).checked).toBe(true);
  });

  test("GaugeChart handles min >= max without NaN", () => {
    const { container } = render(<GaugeChart value={50} min={100} max={100} />);
    expect(container.innerHTML).not.toContain("NaN");
  });

  test("measureColumnFitWidth ignores colSpan > 1 detail rows", () => {
    const table = document.createElement("table");
    const thead = table.createTHead();
    const headRow = thead.insertRow();
    const th = document.createElement("th");
    th.textContent = "Name";
    headRow.appendChild(th);
    const tbody = table.createTBody();
    const r1 = tbody.insertRow();
    const c1 = r1.insertCell();
    c1.textContent = "Short";
    const r2 = tbody.insertRow();
    const detail = r2.insertCell();
    detail.colSpan = 2;
    detail.textContent = "A very long detail row that must not widen column zero";
    document.body.appendChild(table);
    const width = measureColumnFitWidth(th, (text) => text.length * 10);
    expect(width).toBe(50);
    table.remove();
  });

  test("SplitPanes clamps drag inside narrow measured containers", async () => {
    const { container } = render(
      <SplitPanes
        defaultSize={120}
        minSize={120}
        maxSize={1000}
        handleLabel="Split"
        first={<div>one</div>}
        second={<div>two</div>}
      />,
    );
    const panes = container.querySelector(".shin-split-panes") as HTMLElement;
    panes.getBoundingClientRect = () =>
      ({ width: 220, height: 200, top: 0, left: 0, right: 220, bottom: 200 }) as DOMRect;
    await act(async () => {
      await new Promise((resolve) => setTimeout(resolve, 20));
    });
    const handle = screen.getByRole("separator", { name: "Split" });
    fireEvent.pointerDown(handle, { pointerId: 1, button: 0, clientX: 100 });
    fireEvent.pointerMove(handle, { pointerId: 1, clientX: 900 });
    fireEvent.pointerUp(handle, { pointerId: 1, clientX: 900 });
    expect(Number(handle.getAttribute("aria-valuenow"))).toBeLessThanOrEqual(220);
  });
});
