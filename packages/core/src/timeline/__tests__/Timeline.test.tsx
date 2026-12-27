import { describe, expect, it } from "bun:test";
import { render, screen } from "@testing-library/react";
import { Timeline, TimelineItem } from "../Timeline";

describe("Timeline (RSC Activity Primitive)", () => {
  it("renders ordered list semantics with compact default density", () => {
    const { container } = render(
      <Timeline data-testid="timeline">
        <TimelineItem title="Deployment started" />
      </Timeline>,
    );

    const list = screen.getByTestId("timeline");
    expect(list.tagName).toBe("OL");
    expect(list.className).toContain("shin-timeline");
    expect(list.getAttribute("data-density")).toBe("compact");

    const item = container.querySelector("li");
    expect(item?.className).toContain("shin-timeline-item");
    expect(item?.getAttribute("data-status")).toBe("default");
  });

  it("exposes density and status through data attributes", () => {
    render(
      <Timeline density="ultra" data-testid="timeline">
        <TimelineItem status="warning" data-testid="item" title="Disk almost full" />
      </Timeline>,
    );

    expect(screen.getByTestId("timeline").getAttribute("data-density")).toBe("ultra");
    expect(screen.getByTestId("item").getAttribute("data-status")).toBe("warning");
  });

  it("renders title, time, icon, and children", () => {
    const { container } = render(
      <Timeline>
        <TimelineItem
          title="Build finished"
          time="12:30"
          icon={<span data-testid="timeline-icon">✓</span>}
        >
          All checks passed.
        </TimelineItem>
      </Timeline>,
    );

    expect(screen.getByText("Build finished").className).toContain("shin-timeline-title");
    expect(screen.getByText("12:30").className).toContain("shin-timeline-time");
    expect(screen.getByTestId("timeline-icon")).toBeDefined();
    expect(screen.getByText("All checks passed.").className).toContain("shin-timeline-description");

    const marker = container.querySelector(".shin-timeline-marker");
    expect(marker?.getAttribute("aria-hidden")).toBe("true");
    expect(marker?.querySelector(".shin-timeline-dot")).toBeNull();
  });

  it("renders a dot marker when no icon is provided and merges class names", () => {
    const { container } = render(
      <Timeline className="custom-timeline">
        <TimelineItem className="custom-item" title="Queued" />
      </Timeline>,
    );

    expect(screen.getByRole("list").className).toContain("custom-timeline");
    expect(container.querySelector(".custom-item")).not.toBeNull();
    expect(container.querySelector(".shin-timeline-dot")).not.toBeNull();
  });

  it("replaces the default header row when headerSlot is provided", () => {
    render(
      <Timeline>
        <TimelineItem
          title="Hidden title"
          time="00:00"
          headerSlot={<span data-testid="custom-timeline-header">Custom header</span>}
        />
      </Timeline>,
    );

    expect(screen.getByTestId("custom-timeline-header")).toBeDefined();
    expect(screen.queryByText("Hidden title")).toBeNull();
    expect(screen.queryByText("00:00")).toBeNull();
  });
});
