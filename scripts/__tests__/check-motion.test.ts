import { describe, expect, test } from "bun:test";
import { analyzeMotionSources } from "../check-motion";

describe("check-motion", () => {
  test("accepts token-driven keyframes with loop iteration control", () => {
    const result = analyzeMotionSources([
      {
        path: "fixture.css",
        css: `
@layer components {
  @keyframes shin-spin {
    to { transform: rotate(360deg); }
  }

  .shin-spinner {
    animation: shin-spin var(--shin-duration-spin) var(--shin-ease-linear) infinite;
    animation-iteration-count: var(--shin-animation-iteration, infinite);
    transition: opacity var(--shin-transition-fast);
  }
}
`,
      },
    ]);

    expect(result.violations).toEqual([]);
    expect(result.keyframes).toEqual(["shin-spin"]);
  });

  test("rejects raw motion values, missing loop guards, and banned transition properties", () => {
    const result = analyzeMotionSources([
      {
        path: "fixture.css",
        css: `
@layer components {
  @keyframes shin-spin {
    to { transform: rotate(360deg); }
  }

  .shin-bad {
    animation: shin-spin 400ms linear infinite;
    transition: filter 150ms ease;
  }
}
`,
      },
    ]);

    expect(result.violations.some((violation) => violation.includes("raw timing"))).toBe(true);
    expect(result.violations.some((violation) => violation.includes("raw easing"))).toBe(true);
    expect(
      result.violations.some((violation) => violation.includes("animation-iteration-count")),
    ).toBe(true);
    expect(
      result.violations.some((violation) => violation.includes('transition animates "filter"')),
    ).toBe(true);
  });

  test("requires an allow comment plus reduced-motion coverage for raw timing", () => {
    const baseCss = `
@layer components {
  @keyframes shin-fill {
    from { transform: scaleX(0); }
  }

  .shin-meter {
    /* motion-contract-allow: JS-driven countdown duration */
    animation: shin-fill 1200ms linear forwards;
  }
}
`;

    const withoutReducedMotion = analyzeMotionSources([{ path: "fixture.css", css: baseCss }]);
    expect(
      withoutReducedMotion.violations.some((violation) =>
        violation.includes("prefers-reduced-motion"),
      ),
    ).toBe(true);

    const withReducedMotion = analyzeMotionSources([
      {
        path: "fixture.css",
        css: `${baseCss}
@media (prefers-reduced-motion: reduce) {
  .shin-meter {
    animation: none;
  }
}
`,
      },
    ]);
    expect(withReducedMotion.violations).toEqual([]);
  });

  test("validates keyframe properties, duplicates, and unused keyframes", () => {
    const result = analyzeMotionSources([
      {
        path: "fixture.css",
        css: `
@layer components {
  @keyframes shin-a {
    from { width: 0; }
  }

  @keyframes shin-copy {
    from { opacity: 0; }
  }

  @keyframes shin-copy {
    from { opacity: 1; }
  }

  .shin-x {
    animation: shin-a var(--shin-duration-fast) var(--shin-ease-smooth);
  }
}
`,
      },
    ]);

    expect(result.violations.some((violation) => violation.includes('animates "width"'))).toBe(
      true,
    );
    expect(result.violations.some((violation) => violation.includes("differs from"))).toBe(true);
    expect(result.violations.some((violation) => violation.includes("never referenced"))).toBe(
      true,
    );
  });

  test("allows documented layout exceptions and matching duplicate copies", () => {
    const result = analyzeMotionSources([
      {
        path: "a.css",
        css: `
@layer components {
  @keyframes shin-expand {
    from {
      /* motion-contract-allow: single-container grid expansion */
      grid-template-rows: 0fr;
      opacity: 0;
    }
    to {
      /* motion-contract-allow: single-container grid expansion */
      grid-template-rows: 1fr;
      opacity: 1;
    }
  }

  @keyframes shin-dot {
    50% { opacity: 0.4; }
  }

  .shin-x {
    animation: shin-expand var(--shin-duration-fast) var(--shin-ease-smooth);
  }

  .shin-dot {
    animation: shin-dot var(--shin-duration-fast) var(--shin-ease-smooth);
  }
}
`,
      },
      {
        path: "b.css",
        css: `
@layer components {
  @keyframes shin-dot {
    50% { opacity: 0.4; }
  }
}
`,
      },
    ]);

    expect(result.violations).toEqual([]);
  });
});
