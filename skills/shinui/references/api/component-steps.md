<!-- AUTO-GENERATED from apps/docs/content/components/steps/doc.ts by apps/docs/scripts/build-agent-skill.ts. Do not edit. -->

# Steps

> React Server Component (RSC) · [Live documentation](/docs/components/steps)

Ordered walkthrough list with CSS-counter markers, progress and outcome states (upcoming, current, loading, complete, success, warning, error), and a connecting rail.

## Installation

Eject the source into your project:

```bash
npx shinui add steps
```

Or import the published package:

```tsx
import { Steps, Step } from "@punctul/core/steps";
```

## Props

### Steps

| Property | Type | Default | Description |
| :--- | :--- | :--- | :--- |
| children * | ReactNode | — | Ordered list of <Step> items inside <ol role="list"> with pure CSS-counter numbering (--shin-steps-marker-size controls marker diameter); forwards native <ol> props |

### Step

| Property | Type | Default | Description |
| :--- | :--- | :--- | :--- |
| title * | ReactNode | — | Heading rendered in the step body (replaces the native <li> title attribute) |
| titleAs | 'h1' \| 'h2' \| 'h3' \| 'h4' \| 'h5' \| 'h6' | 'h3' | Heading element used for the step title (keeps the page outline valid) |
| state | 'upcoming' \| 'current' \| 'loading' \| 'complete' \| 'success' \| 'warning' \| 'error' | — | Progress or outcome state exposed as data-state. complete/success show an animated checkmark and fill the rail ("Completed" / "Succeeded"); warning shows a warning mark and amber rail ("Warning"); error shows a cross mark and danger rail ("Error"); loading shows a CSS spinner with aria-busy="true" ("Loading"); current sets aria-current="step" ("Current step"); upcoming mutes the marker and title. Omit for neutral numbered walkthroughs. |
| loading | boolean | false | Marks the step as in-progress with a marker spinner, data-state="loading", data-loading="true", and aria-busy="true". Overrides the visual state while true without discarding it (keeps aria-current="step" when paired with state="current"). |
| marker | ReactNode | — | Replaces the default state glyph inside the decorative marker; state still drives data-state, rail styling, and screen-reader text |
| description | ReactNode | — | Supporting text under the title |
| children | ReactNode | — | Step content (commands, code, links) |

## Source

/docs/components/steps
