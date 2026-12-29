import { describe, expect, test } from "bun:test";
import { render, screen } from "@testing-library/react";
import { Portal } from "../components/Portal";
import { PortalTargetContext } from "../components/portal-context";

describe("<Portal />", () => {
  test("mounts children into document.body by default", () => {
    const { container } = render(
      <div data-testid="origin">
        <Portal>
          <span data-testid="portalled">Portal body</span>
        </Portal>
      </div>,
    );

    const origin = screen.getByTestId("origin");
    const portalled = screen.getByTestId("portalled");
    expect(origin.contains(portalled)).toBe(false);
    expect(document.body.contains(portalled)).toBe(true);
    expect(container.querySelector('[data-testid="portalled"]')).toBeNull();
  });

  test("prefers explicit container prop over PortalTargetContext", () => {
    const contextTarget = document.createElement("div");
    const explicitTarget = document.createElement("div");
    document.body.append(contextTarget, explicitTarget);

    try {
      render(
        <PortalTargetContext value={contextTarget}>
          <Portal container={explicitTarget}>
            <span data-testid="explicit-portal">Explicit</span>
          </Portal>
        </PortalTargetContext>,
      );

      const node = screen.getByTestId("explicit-portal");
      expect(explicitTarget.contains(node)).toBe(true);
      expect(contextTarget.contains(node)).toBe(false);
    } finally {
      contextTarget.remove();
      explicitTarget.remove();
    }
  });

  test("mounts into PortalTargetContext when no explicit container is passed", () => {
    const contextTarget = document.createElement("div");
    document.body.append(contextTarget);

    try {
      render(
        <PortalTargetContext value={contextTarget}>
          <Portal>
            <span data-testid="context-portal">Context</span>
          </Portal>
        </PortalTargetContext>,
      );

      expect(contextTarget.contains(screen.getByTestId("context-portal"))).toBe(true);
    } finally {
      contextTarget.remove();
    }
  });

  test("renders inline when disabled is true", () => {
    render(
      <div data-testid="inline-origin">
        <Portal disabled>
          <span data-testid="inline-portal">Inline</span>
        </Portal>
      </div>,
    );

    expect(screen.getByTestId("inline-origin").contains(screen.getByTestId("inline-portal"))).toBe(
      true,
    );
  });
});
