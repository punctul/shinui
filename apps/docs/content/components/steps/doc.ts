import type { DocItem } from "../../types";

export const doc = {
  slug: "steps",
  title: "Steps",
  description:
    "Ordered walkthrough list with CSS-counter markers, progress and outcome states (upcoming, current, loading, complete, success, warning, error), and a connecting rail.",
  rsc: true,
  npmImport: 'import { Steps, Step } from "@punctul/core/steps";',
  props: [
    {
      component: "Steps",
      name: "children",
      type: "ReactNode",
      required: true,
      description:
        'Ordered list of <Step> items inside <ol role="list"> with pure CSS-counter numbering (--shin-steps-marker-size controls marker diameter); forwards native <ol> props',
    },
    {
      component: "Step",
      name: "title",
      type: "ReactNode",
      required: true,
      description: "Heading rendered in the step body (replaces the native <li> title attribute)",
    },
    {
      component: "Step",
      name: "titleAs",
      type: "'h1' | 'h2' | 'h3' | 'h4' | 'h5' | 'h6'",
      defaultValue: "'h3'",
      description: "Heading element used for the step title (keeps the page outline valid)",
    },
    {
      component: "Step",
      name: "state",
      type: "'upcoming' | 'current' | 'loading' | 'complete' | 'success' | 'warning' | 'error'",
      description:
        'Progress or outcome state exposed as data-state. complete/success show an animated checkmark and fill the rail ("Completed" / "Succeeded"); warning shows a warning mark and amber rail ("Warning"); error shows a cross mark and danger rail ("Error"); loading shows a CSS spinner with aria-busy="true" ("Loading"); current sets aria-current="step" ("Current step"); upcoming mutes the marker and title. Omit for neutral numbered walkthroughs.',
    },
    {
      component: "Step",
      name: "loading",
      type: "boolean",
      defaultValue: "false",
      description:
        'Marks the step as in-progress with a marker spinner, data-state="loading", data-loading="true", and aria-busy="true". Overrides the visual state while true without discarding it (keeps aria-current="step" when paired with state="current").',
    },
    {
      component: "Step",
      name: "marker",
      type: "ReactNode",
      description:
        "Replaces the default state glyph inside the decorative marker; state still drives data-state, rail styling, and screen-reader text",
    },
    {
      component: "Step",
      name: "description",
      type: "ReactNode",
      description: "Supporting text under the title",
    },
    {
      component: "Step",
      name: "children",
      type: "ReactNode",
      description: "Step content (commands, code, links)",
    },
  ],
} satisfies DocItem;
