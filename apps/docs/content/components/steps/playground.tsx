"use client";

import { CodeBlock, type CodeBlockVariant } from "@punctul/core/codeblock";
import { Step, type StepState, Steps } from "@punctul/core/steps";
import { definePlayground } from "@/components/playground/define-playground";

type StepsProgressPreset =
  | "none"
  | "step-1"
  | "step-2"
  | "loading"
  | "warning"
  | "error"
  | "complete";
type StepHeadingLevel = "h2" | "h3" | "h4" | "h5";

interface StepsPlaygroundProps {
  progress: StepsProgressPreset;
  loading: boolean;
  titleAs: StepHeadingLevel;
  showDescription: boolean;
  showContent: boolean;
  customMarker: boolean;
}

interface DemoStep {
  title: string;
  description: string;
  code: string;
  language: string;
  variant: CodeBlockVariant;
  filename: string;
}

const DEMO_STEPS: readonly [DemoStep, DemoStep, DemoStep] = [
  {
    title: "Install packages",
    description: "Add the component layer and OKLCH design tokens.",
    code: "bun add @punctul/core @punctul/tokens",
    language: "bash",
    variant: "terminal",
    filename: "terminal",
  },
  {
    title: "Import styles",
    description: "Load the token variables and core stylesheet once.",
    code: '@import "@punctul/tokens/css";\n@import "@punctul/core/styles.css";',
    language: "css",
    variant: "file",
    filename: "globals.css",
  },
  {
    title: "Render a component",
    description: "Import granular subpaths — Server Component by default.",
    code: 'import { Button } from "@punctul/core/button";\n\n<Button>Ship it</Button>',
    language: "tsx",
    variant: "file",
    filename: "page.tsx",
  },
];

type StepStateTuple = readonly [
  StepState | undefined,
  StepState | undefined,
  StepState | undefined,
];

const STEP_STATES: Record<StepsProgressPreset, StepStateTuple> = {
  none: [undefined, undefined, undefined],
  "step-1": ["current", "upcoming", "upcoming"],
  "step-2": ["complete", "current", "upcoming"],
  loading: ["success", "loading", "upcoming"],
  warning: ["success", "warning", "current"],
  error: ["success", "error", "upcoming"],
  complete: ["complete", "complete", "complete"],
};

export const Playground = definePlayground<StepsPlaygroundProps>({
  component: "Steps",
  module: "@punctul/core/steps",
  controls: {
    progress: {
      options: ["none", "step-1", "step-2", "loading", "warning", "error", "complete"],
      default: "step-2",
      description:
        "Walkthrough preset (showcases upcoming, current, loading, complete, success, warning, error)",
    },
    loading: {
      default: false,
      description: "Overlay the loading spinner on the active step via the loading prop",
    },
    titleAs: {
      options: ["h2", "h3", "h4", "h5"],
      default: "h3",
      description: "Heading element rendered for each step title",
    },
    showDescription: {
      default: true,
      description: "Show supporting description text under each title",
    },
    showContent: {
      default: true,
      description: "Show nested child content (code blocks) inside each step",
    },
    customMarker: {
      demo: true,
      default: false,
      description: "Replace the first step marker with a custom glyph",
    },
  },
  snippet: (values) => {
    const states = STEP_STATES[values.progress];
    const loadingTargetIndex = values.progress === "step-1" ? 0 : 1;
    const titleAsAttr = values.titleAs !== "h3" ? ` titleAs="${values.titleAs}"` : "";
    const stepLines = DEMO_STEPS.map((step, index) => {
      const state = states[index];
      const stateAttr = state ? ` state="${state}"` : "";
      const loadingAttr = values.loading && index === loadingTargetIndex ? " loading" : "";
      const descAttr = values.showDescription
        ? ` description=${JSON.stringify(step.description)}`
        : "";
      const markerAttr =
        values.customMarker && index === 0 ? ' marker={<span aria-hidden="true">★</span>}' : "";
      const attrs = `title=${JSON.stringify(step.title)}${titleAsAttr}${stateAttr}${loadingAttr}${descAttr}${markerAttr}`;

      if (!values.showContent) {
        return `  <Step ${attrs} />`;
      }

      return `  <Step ${attrs}>\n    <CodeBlock code={${JSON.stringify(step.code)}} language="${step.language}" />\n  </Step>`;
    });

    return `<Steps>\n${stepLines.join("\n")}\n</Steps>`;
  },
  render: (values) => {
    const states = STEP_STATES[values.progress];
    const loadingTargetIndex = values.progress === "step-1" ? 0 : 1;

    return (
      <Steps className="w-full max-w-content">
        {DEMO_STEPS.map((step, index) => (
          <Step
            key={step.title}
            title={step.title}
            titleAs={values.titleAs}
            state={states[index]}
            loading={values.loading && index === loadingTargetIndex}
            description={values.showDescription ? step.description : undefined}
            {...(values.customMarker && index === 0
              ? { marker: <span aria-hidden="true">★</span> }
              : {})}
          >
            {values.showContent && (
              <CodeBlock
                code={step.code}
                language={step.language}
                variant={step.variant}
                filename={step.filename}
                density="compact"
              />
            )}
          </Step>
        ))}
      </Steps>
    );
  },
});
