/**
 * Shared playground controls for every chart family. Keeping the copy in one
 * place prevents the docs playgrounds from drifting on accessibility or
 * reduced-motion behavior.
 */
export const chartCommonControls = {
  fullWidth: {
    default: false,
    description: "Fill the container width; the chart height follows its design ratio",
  },
  accessibleData: {
    default: true,
    description: "Render the visually hidden accessible data table",
  },
  animate: {
    default: true,
    description: "Draw the chart in on mount (auto-disabled under prefers-reduced-motion)",
  },
} as const;
