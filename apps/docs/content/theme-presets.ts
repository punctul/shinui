/** Accent is a second brand tone offset from the primary hue (60° = magenta highlight). */
export const ACCENT_HUE_OFFSET = 60;

export interface ThemePreset {
  id: string;
  name: string;
  description: string;
  hue: number;
  chroma: number;
  radius: number;
}

export const THEME_PRESETS = [
  {
    id: "cobalt",
    name: "Cobalt",
    description: "Default blue-violet brand with a magenta accent.",
    hue: 262,
    chroma: 20,
    radius: 8,
  },
  {
    id: "emerald",
    name: "Emerald",
    description: "Cool green brand with an azure accent.",
    hue: 155,
    chroma: 16,
    radius: 8,
  },
  {
    id: "violet",
    name: "Violet",
    description: "Deep violet brand with a warm rose accent.",
    hue: 285,
    chroma: 20,
    radius: 10,
  },
  {
    id: "amber",
    name: "Amber",
    description: "Warm amber brand with an emerald accent.",
    hue: 65,
    chroma: 18,
    radius: 6,
  },
  {
    id: "slate",
    name: "Slate",
    description: "Low-chroma neutral brand for quiet data surfaces.",
    hue: 260,
    chroma: 4,
    radius: 8,
  },
] as const satisfies readonly ThemePreset[];

export interface ThemeInput {
  hue: number;
  chroma: number;
  radius: number;
}

export interface ThemeChannels {
  hue: number;
  accentHue: number;
  chroma: number;
  accentChroma: number;
  darkChroma: number;
  darkAccentChroma: number;
}

export interface ThemeModeTokens {
  primary: string;
  primaryFg: string;
  primaryHover: string;
  primaryActive: string;
  primarySubtle: string;
  accent: string;
  accentFg: string;
  ring: string;
}

export interface ThemeRadiusTokens {
  sm: string;
  md: string;
  lg: string;
  xl: string;
}

export interface ThemeTokens {
  channels: ThemeChannels;
  light: ThemeModeTokens;
  dark: ThemeModeTokens;
  radius: ThemeRadiusTokens;
}

const LIGHT_FG = "oklch(0.99 0 0)";
const DARK_FG = "oklch(0.12 0.01 260)";

export function getThemeChannels({
  hue,
  chroma,
}: Pick<ThemeInput, "hue" | "chroma">): ThemeChannels {
  const c = chroma / 100;
  const accentChroma = Math.max(0.01, c + 0.02);
  return {
    hue,
    accentHue: (hue + ACCENT_HUE_OFFSET) % 360,
    chroma: c,
    accentChroma,
    darkChroma: Math.max(0.01, c - 0.015),
    darkAccentChroma: Math.max(0.01, accentChroma - 0.02),
  };
}

export function buildThemeTokens({ hue, chroma, radius }: ThemeInput): ThemeTokens {
  const channels = getThemeChannels({ hue, chroma });
  const lightPrimary = `oklch(0.52 ${channels.chroma.toFixed(2)} ${hue})`;
  const lightAccent = `oklch(0.52 ${channels.accentChroma.toFixed(2)} ${channels.accentHue})`;
  const lightRing = `oklch(0.45 ${Math.min(channels.chroma, 0.2).toFixed(2)} ${hue})`;
  const darkPrimary = `oklch(0.68 ${channels.darkChroma.toFixed(2)} ${hue})`;
  const darkAccent = `oklch(0.68 ${channels.darkAccentChroma.toFixed(2)} ${channels.accentHue})`;
  const darkRing = `oklch(0.74 ${Math.min(channels.darkChroma, 0.17).toFixed(2)} ${hue})`;

  return {
    channels,
    light: {
      primary: lightPrimary,
      primaryFg: LIGHT_FG,
      primaryHover: `oklch(0.47 ${Math.max(0.01, channels.chroma - 0.01).toFixed(2)} ${hue})`,
      primaryActive: `oklch(0.42 ${Math.max(0.01, channels.chroma - 0.03).toFixed(2)} ${hue})`,
      primarySubtle: `color-mix(in oklch, ${lightPrimary} 12%, transparent)`,
      accent: lightAccent,
      accentFg: LIGHT_FG,
      ring: lightRing,
    },
    dark: {
      primary: darkPrimary,
      primaryFg: DARK_FG,
      primaryHover: `oklch(0.74 ${Math.max(0.01, channels.darkChroma - 0.015).toFixed(2)} ${hue})`,
      primaryActive: `oklch(0.8 ${Math.max(0.01, channels.darkChroma - 0.045).toFixed(2)} ${hue})`,
      primarySubtle: `color-mix(in oklch, ${darkPrimary} 12%, transparent)`,
      accent: darkAccent,
      accentFg: DARK_FG,
      ring: darkRing,
    },
    radius: {
      sm: `${Math.max(0, radius - 4)}px`,
      md: `${radius}px`,
      lg: `${radius + 4}px`,
      xl: `${radius + 8}px`,
    },
  };
}

export function buildPresetCss(input: ThemeInput): string {
  const { light, dark, radius } = buildThemeTokens(input);
  return `:root {
  --shin-primary: ${light.primary};
  --shin-primary-fg: ${light.primaryFg};
  --shin-primary-hover: ${light.primaryHover};
  --shin-primary-active: ${light.primaryActive};
  --shin-primary-subtle: ${light.primarySubtle};
  --shin-accent: ${light.accent};
  --shin-accent-fg: ${light.accentFg};
  --shin-ring: ${light.ring};
  --shin-radius-sm: ${radius.sm};
  --shin-radius-md: ${radius.md};
  --shin-radius-lg: ${radius.lg};
  --shin-radius-xl: ${radius.xl};
}

.dark,
[data-theme="dark"] {
  --shin-primary: ${dark.primary};
  --shin-primary-fg: ${dark.primaryFg};
  --shin-primary-hover: ${dark.primaryHover};
  --shin-primary-active: ${dark.primaryActive};
  --shin-primary-subtle: ${dark.primarySubtle};
  --shin-accent: ${dark.accent};
  --shin-accent-fg: ${dark.accentFg};
  --shin-ring: ${dark.ring};
}`;
}

export interface PresetSwatches {
  light: { primary: string; accent: string; primaryFg: string };
  dark: { primary: string; accent: string; primaryFg: string };
}

export function getPresetSwatches(input: Pick<ThemeInput, "hue" | "chroma">): PresetSwatches {
  const { light, dark } = buildThemeTokens({ ...input, radius: 0 });
  return {
    light: { primary: light.primary, accent: light.accent, primaryFg: light.primaryFg },
    dark: { primary: dark.primary, accent: dark.accent, primaryFg: dark.primaryFg },
  };
}
