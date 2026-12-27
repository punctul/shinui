import { describe, expect, it } from "bun:test";
import { render, screen } from "@testing-library/react";
import { Step, Steps } from "../Steps";

describe("Steps (CSS-Counter Walkthrough)", () => {
  it("supports a custom marker while keeping the default state glyph", () => {
    render(
      <Steps>
        <Step title="Custom" marker={<span data-testid="custom-step-marker">◆</span>} />
        <Step title="Default" state="complete" />
      </Steps>,
    );

    expect(screen.getByTestId("custom-step-marker")).toBeDefined();
    expect(
      screen.getByText("Default").closest("li")?.querySelector(".shin-step-check"),
    ).not.toBeNull();
  });

  it("renders an ordered list with numbered markers", () => {
    render(
      <Steps data-testid="steps">
        <Step title="Install" description="Add the package to your project.">
          <code>bun add</code>
        </Step>
        <Step title="Import">Use the component.</Step>
      </Steps>,
    );

    const steps = screen.getByTestId("steps");
    expect(steps.tagName).toBe("OL");
    expect(steps.getAttribute("role")).toBe("list");

    const markers = steps.querySelectorAll(".shin-step-marker");
    expect(markers.length).toBe(2);
    expect(markers[0]?.getAttribute("aria-hidden")).toBe("true");
    expect(screen.getByText("Install").tagName).toBe("H3");
    expect(screen.getByText("Add the package to your project.")).toBeDefined();
    expect(screen.getByText("bun add")).toBeDefined();
  });

  it("supports a custom heading level and state", () => {
    render(
      <Steps>
        <Step title="Current" titleAs="h4" state="current" />
      </Steps>,
    );

    const title = screen.getByText("Current");
    expect(title.tagName).toBe("H4");
    expect(title.closest("li")?.getAttribute("aria-current")).toBe("step");
    expect(title.closest("li")?.getAttribute("data-state")).toBe("current");
  });

  it("supports a step without description or children", () => {
    render(
      <Steps>
        <Step title="Done" />
      </Steps>,
    );
    expect(screen.getByText("Done")).toBeDefined();
    expect(document.querySelector(".shin-step-description")).toBeNull();
  });

  it("renders distinct data-state and screen-reader labels for complete and success", () => {
    render(
      <Steps>
        <Step title="Build" state="complete" />
        <Step title="Verify" state="success" />
      </Steps>,
    );

    const completeItem = screen.getByText("Build").closest("li");
    const successItem = screen.getByText("Verify").closest("li");

    expect(completeItem?.getAttribute("data-state")).toBe("complete");
    expect(completeItem?.querySelector(".shin-step-check")).not.toBeNull();
    expect(completeItem?.querySelector(".shin-sr-text")?.textContent).toBe("Completed");

    expect(successItem?.getAttribute("data-state")).toBe("success");
    expect(successItem?.querySelector(".shin-step-check")).not.toBeNull();
    expect(successItem?.querySelector(".shin-sr-text")?.textContent).toBe("Succeeded");
  });

  it("renders warning and error states with icons and screen-reader labels", () => {
    render(
      <Steps>
        <Step title="Lint" state="warning" />
        <Step title="Deploy" state="error" />
      </Steps>,
    );

    const warningItem = screen.getByText("Lint").closest("li");
    const errorItem = screen.getByText("Deploy").closest("li");

    expect(warningItem?.getAttribute("data-state")).toBe("warning");
    expect(warningItem?.getAttribute("aria-current")).toBeNull();
    expect(warningItem?.querySelector(".shin-step-icon")).not.toBeNull();
    expect(warningItem?.querySelector(".shin-sr-text")?.textContent).toBe("Warning");

    expect(errorItem?.getAttribute("data-state")).toBe("error");
    expect(errorItem?.getAttribute("aria-current")).toBeNull();
    expect(errorItem?.querySelector(".shin-step-icon")).not.toBeNull();
    expect(errorItem?.querySelector(".shin-sr-text")?.textContent).toBe("Error");
  });

  it("renders loading via state or standalone loading prop", () => {
    render(
      <Steps>
        <Step title="Fetching" state="loading" />
        <Step title="Deploying" loading />
      </Steps>,
    );

    for (const label of ["Fetching", "Deploying"]) {
      const item = screen.getByText(label).closest("li");
      expect(item?.getAttribute("data-state")).toBe("loading");
      expect(item?.getAttribute("data-loading")).toBe("true");
      expect(item?.getAttribute("aria-busy")).toBe("true");
      expect(item?.getAttribute("aria-current")).toBeNull();
      expect(item?.querySelector(".shin-step-spinner")).not.toBeNull();
      expect(item?.querySelector(".shin-sr-text")?.textContent).toBe("Loading");
    }
  });

  it("lets loading override visual outcome while preserving aria-current for current", () => {
    render(
      <Steps>
        <Step title="Retrying" state="error" loading />
        <Step title="Running" state="current" loading />
      </Steps>,
    );

    const retryingItem = screen.getByText("Retrying").closest("li");
    expect(retryingItem?.getAttribute("data-state")).toBe("loading");
    expect(retryingItem?.getAttribute("data-loading")).toBe("true");
    expect(retryingItem?.getAttribute("aria-busy")).toBe("true");
    expect(retryingItem?.getAttribute("aria-current")).toBeNull();
    expect(retryingItem?.querySelector(".shin-step-spinner")).not.toBeNull();
    expect(retryingItem?.querySelector(".shin-step-icon")).toBeNull();

    const runningItem = screen.getByText("Running").closest("li");
    expect(runningItem?.getAttribute("data-state")).toBe("loading");
    expect(runningItem?.getAttribute("data-loading")).toBe("true");
    expect(runningItem?.getAttribute("aria-busy")).toBe("true");
    expect(runningItem?.getAttribute("aria-current")).toBe("step");
    expect(runningItem?.querySelector(".shin-step-spinner")).not.toBeNull();
  });
});
