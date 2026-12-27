import { describe, expect, it, mock, spyOn } from "bun:test";
import { fireEvent, render, screen } from "@testing-library/react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "../Tabs";

describe("Tabs (Accessible Navigation & Content Disclosure)", () => {
  it("renders with default tab selected and switches tab on click", () => {
    let activeTab = "tab1";
    render(
      <Tabs
        defaultValue="tab1"
        onValueChange={(val) => {
          activeTab = val;
        }}
      >
        <TabsList>
          <TabsTrigger value="tab1">Account</TabsTrigger>
          <TabsTrigger value="tab2">Password</TabsTrigger>
        </TabsList>
        <TabsContent value="tab1">Account Details</TabsContent>
        <TabsContent value="tab2">Password Settings</TabsContent>
      </Tabs>,
    );

    expect(screen.getByRole("tablist")).toBeDefined();
    const tabs = screen.getAllByRole("tab");
    expect(tabs[0]?.getAttribute("aria-selected")).toBe("true");
    expect(tabs[1]?.getAttribute("aria-selected")).toBe("false");

    expect(screen.getByText("Account Details")).toBeDefined();
    expect(screen.queryByText("Password Settings")).toBeNull();

    // Click tab2
    if (tabs[1]) {
      fireEvent.click(tabs[1]);
      expect(activeTab).toBe("tab2");
      expect(tabs[1].getAttribute("aria-selected")).toBe("true");
      expect(screen.getByText("Password Settings")).toBeDefined();
      expect(screen.queryByText("Account Details")).toBeNull();
    }
  });

  it("handles keyboard navigation between tabs", () => {
    render(
      <Tabs defaultValue="t1">
        <TabsList>
          <TabsTrigger value="t1">Tab 1</TabsTrigger>
          <TabsTrigger value="t2">Tab 2</TabsTrigger>
          <TabsTrigger value="t3">Tab 3</TabsTrigger>
        </TabsList>
        <TabsContent value="t1">C1</TabsContent>
        <TabsContent value="t2">C2</TabsContent>
        <TabsContent value="t3">C3</TabsContent>
      </Tabs>,
    );

    const tabs = screen.getAllByRole("tab");
    if (tabs[0]) {
      tabs[0].focus();
      expect(document.activeElement).toBe(tabs[0]);

      const list = screen.getByRole("tablist");
      fireEvent.keyDown(list, { key: "ArrowRight" });
      expect(tabs[1]?.getAttribute("aria-selected")).toBe("true");
      expect(screen.getByText("C2")).toBeDefined();
    }
  });

  it("renders leftSlot and rightSlot on TabsTrigger", () => {
    const { container } = render(
      <Tabs defaultValue="t1">
        <TabsList>
          <TabsTrigger
            value="t1"
            leftSlot={<span data-testid="tab-icon">📁</span>}
            rightSlot={<span data-testid="tab-badge">3</span>}
          >
            Projects
          </TabsTrigger>
        </TabsList>
      </Tabs>,
    );

    expect(screen.getByTestId("tab-icon")).toBeDefined();
    expect(screen.getByTestId("tab-badge")).toBeDefined();
    expect(container.querySelector(".shin-tabs-slot-left")).not.toBeNull();
    expect(container.querySelector(".shin-tabs-slot-right")).not.toBeNull();
  });

  it("supports startSlot/endSlot aliases on TabsTrigger with precedence over leftSlot/rightSlot", () => {
    const { container, rerender } = render(
      <Tabs defaultValue="t1">
        <TabsList>
          <TabsTrigger
            value="t1"
            startSlot={<span data-testid="tab-start">S</span>}
            endSlot={<span data-testid="tab-end">E</span>}
          >
            Projects
          </TabsTrigger>
        </TabsList>
      </Tabs>,
    );

    expect(screen.getByTestId("tab-start")).toBeDefined();
    expect(screen.getByTestId("tab-end")).toBeDefined();
    expect(container.querySelector(".shin-tabs-slot-left")).not.toBeNull();
    expect(container.querySelector(".shin-tabs-slot-right")).not.toBeNull();

    rerender(
      <Tabs defaultValue="t1">
        <TabsList>
          <TabsTrigger
            value="t1"
            startSlot={<span data-testid="tab-start">S</span>}
            endSlot={<span data-testid="tab-end">E</span>}
            leftSlot={<span data-testid="tab-legacy-left">L</span>}
            rightSlot={<span data-testid="tab-legacy-right">R</span>}
          >
            Projects
          </TabsTrigger>
        </TabsList>
      </Tabs>,
    );

    expect(screen.getByTestId("tab-start")).toBeDefined();
    expect(screen.getByTestId("tab-end")).toBeDefined();
    expect(screen.queryByTestId("tab-legacy-left")).toBeNull();
    expect(screen.queryByTestId("tab-legacy-right")).toBeNull();
  });

  it("supports color prop on Tabs root and TabsTrigger via Intent Channel", () => {
    const { rerender } = render(
      <Tabs defaultValue="t1" color="accent" data-testid="tabs-colored">
        <TabsList>
          <TabsTrigger value="t1" data-testid="trigger-1">
            Tab 1
          </TabsTrigger>
          <TabsTrigger value="t2" color="danger" data-testid="trigger-danger">
            Tab 2
          </TabsTrigger>
        </TabsList>
      </Tabs>,
    );

    let tabs = screen.getByTestId("tabs-colored");
    expect(tabs.getAttribute("data-color")).toBe("accent");
    expect(tabs.getAttribute("style")).toBeNull();

    // Trigger 1 inherits root color "accent"
    const trigger1 = screen.getByTestId("trigger-1");
    expect(trigger1.getAttribute("data-color")).toBe("accent");

    let triggerDanger = screen.getByTestId("trigger-danger");
    expect(triggerDanger.getAttribute("data-color")).toBe("danger");
    expect(triggerDanger.getAttribute("style")).toBeNull();

    rerender(
      <Tabs defaultValue="t1" color="#8b5cf6" data-testid="tabs-colored">
        <TabsList>
          <TabsTrigger value="t1">Tab 1</TabsTrigger>
          <TabsTrigger value="t2" color="#ef4444" data-testid="trigger-danger">
            Tab 2
          </TabsTrigger>
        </TabsList>
      </Tabs>,
    );

    tabs = screen.getByTestId("tabs-colored");
    expect(tabs.getAttribute("data-color")).toBe("custom");
    expect(tabs.style.getPropertyValue("--shin-c")).toBe("#8b5cf6");

    triggerDanger = screen.getByTestId("trigger-danger");
    expect(triggerDanger.getAttribute("data-color")).toBe("custom");
    expect(triggerDanger.style.getPropertyValue("--shin-c")).toBe("#ef4444");
  });

  it("renders sliding indicator element in horizontal soft variant", () => {
    const { container } = render(
      <Tabs defaultValue="t1" variant="soft" orientation="horizontal">
        <TabsList>
          <TabsTrigger value="t1">Overview</TabsTrigger>
          <TabsTrigger value="t2">Performance</TabsTrigger>
        </TabsList>
        <TabsContent value="t1">Overview Content</TabsContent>
      </Tabs>,
    );

    const list = container.querySelector(".shin-tabs-list");
    expect(list).not.toBeNull();
    const indicator = list?.querySelector(".shin-tabs-indicator");
    expect(indicator).not.toBeNull();
    expect(indicator?.getAttribute("aria-hidden")).toBe("true");

    const triggers = list?.querySelectorAll(".shin-tabs-trigger");
    expect(triggers?.length).toBe(2);
    expect(triggers?.[0]?.textContent).toBe("Overview");
    expect(triggers?.[1]?.textContent).toBe("Performance");
  });
});

describe("Tabs initial selection", () => {
  it("selects the first tab when neither value nor defaultValue is provided", () => {
    render(
      <Tabs>
        <TabsList>
          <TabsTrigger value="first">First</TabsTrigger>
          <TabsTrigger value="second">Second</TabsTrigger>
        </TabsList>
        <TabsContent value="first">First panel</TabsContent>
        <TabsContent value="second">Second panel</TabsContent>
      </Tabs>,
    );

    expect(screen.getByRole("tab", { name: "First" }).getAttribute("aria-selected")).toBe("true");
    expect(screen.getByText("First panel")).toBeDefined();
    expect(screen.queryByText("Second panel")).toBeNull();
  });

  it("stays controlled when initialized with value={undefined}", () => {
    const warnSpy = spyOn(console, "warn").mockImplementation(() => {});
    const onValueChange = mock(() => {});
    try {
      render(
        <Tabs value={undefined} onValueChange={onValueChange}>
          <TabsList>
            <TabsTrigger value="first">First</TabsTrigger>
            <TabsTrigger value="second">Second</TabsTrigger>
          </TabsList>
          <TabsContent value="first">First panel</TabsContent>
          <TabsContent value="second">Second panel</TabsContent>
        </Tabs>,
      );

      const first = screen.getByRole("tab", { name: "First" });
      const second = screen.getByRole("tab", { name: "Second" });
      expect(first.getAttribute("aria-selected")).toBe("false");
      expect(second.getAttribute("aria-selected")).toBe("false");

      fireEvent.click(second);
      expect(onValueChange).toHaveBeenCalledWith("second");
      // Parent kept value undefined, so the selection must not move internally.
      expect(second.getAttribute("aria-selected")).toBe("false");
      expect(warnSpy.mock.calls.some((call) => String(call[0]).includes("switching between"))).toBe(
        false,
      );
    } finally {
      warnSpy.mockRestore();
    }
  });

  it("moves the single tab stop to a non-first defaultValue tab", () => {
    render(
      <Tabs defaultValue="tab2">
        <TabsList>
          <TabsTrigger value="tab1">Tab 1</TabsTrigger>
          <TabsTrigger value="tab2">Tab 2</TabsTrigger>
        </TabsList>
      </Tabs>,
    );

    const first = screen.getByRole("tab", { name: "Tab 1" });
    const second = screen.getByRole("tab", { name: "Tab 2" });
    expect(second.getAttribute("aria-selected")).toBe("true");
    expect(second.getAttribute("tabindex")).toBe("0");
    expect(first.getAttribute("tabindex")).toBe("-1");
  });

  it("moves the single tab stop to a non-first controlled value tab", () => {
    render(
      <Tabs value="tab2">
        <TabsList>
          <TabsTrigger value="tab1">Tab 1</TabsTrigger>
          <TabsTrigger value="tab2">Tab 2</TabsTrigger>
        </TabsList>
      </Tabs>,
    );

    const first = screen.getByRole("tab", { name: "Tab 1" });
    const second = screen.getByRole("tab", { name: "Tab 2" });
    expect(second.getAttribute("aria-selected")).toBe("true");
    expect(second.getAttribute("tabindex")).toBe("0");
    expect(first.getAttribute("tabindex")).toBe("-1");
  });
});
