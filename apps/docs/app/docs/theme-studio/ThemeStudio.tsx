"use client";

import { Alert, AlertDescription, AlertTitle } from "@punctul/core/alert";
import { Badge } from "@punctul/core/badge";
import { Button } from "@punctul/core/button";
import { Card, CardContent } from "@punctul/core/card";
import { Checkbox } from "@punctul/core/checkbox";
import { CodeBlock } from "@punctul/core/codeblock";
import { Input } from "@punctul/core/input";
import { Slider } from "@punctul/core/slider";
import { Sparkline } from "@punctul/core/sparkline";
import { Switch } from "@punctul/core/switch";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@punctul/core/tabs";
import { ToggleGroup, ToggleGroupItem } from "@punctul/core/toggle-group";
import { Text } from "@punctul/core/typography";
import { useColorMode } from "@punctul/primitives/sensors";
import { SHIN_ICON_SIZES as ICONS } from "@punctul/tokens";
import { RotateCcw } from "lucide-react";
import { type CSSProperties, memo, useDeferredValue, useEffect, useMemo, useState } from "react";
import { buildPresetCss, buildThemeTokens, THEME_PRESETS } from "@/content/theme-presets";
import { contrastRatio, formatContrastBadge } from "@/lib/theme-contrast";

const DENSITIES = [
  { value: "compact", label: "Compact" },
  { value: "default", label: "Default" },
  { value: "ultra", label: "Ultra" },
] as const;

const MODES = [
  { value: "light", label: "Light preview" },
  { value: "dark", label: "Dark preview" },
] as const;

const DEFAULT_THEME = THEME_PRESETS[0];

const SPARKLINE_SAMPLE = [18, 26, 22, 34, 31, 45, 42, 56, 51, 68];

const ThemePreviewCard = memo(function ThemePreviewCard({
  previewStyle,
  density,
  mode,
}: {
  previewStyle: CSSProperties;
  density: "compact" | "default" | "ultra";
  mode: "light" | "dark";
}) {
  return (
    <Card
      style={previewStyle}
      className="shin-docs-theme-studio-preview"
      data-testid="theme-studio-preview"
      data-density={density}
      data-theme={mode}
    >
      <CardContent className="flex flex-col gap-md">
        <div className="flex flex-wrap items-center gap-sm">
          <Button density={density}>Primary action</Button>
          <Button variant="outline" density={density}>
            Secondary
          </Button>
          <Button variant="soft" density={density}>
            Soft
          </Button>
          <Badge variant="soft" density={density} color="primary">
            Primary
          </Badge>
          <Badge variant="soft" density={density} color="accent">
            Accent
          </Badge>
          <Badge variant="soft" density={density} color="info">
            Info
          </Badge>
        </div>
        <div className="grid grid-cols-1 gap-md sm:grid-cols-2 items-center">
          <Input label="Project name" placeholder="ShinUI dashboard" density={density} />
          <div className="flex flex-wrap items-center gap-lg pt-sm">
            <Switch label="Auto-save" defaultChecked density={density} color="primary" />
            <Checkbox label="Public" defaultChecked density={density} color="primary" />
          </div>
        </div>
        <Alert color="info" density={density}>
          <AlertTitle>Theme token preview</AlertTitle>
          <AlertDescription>
            Focus rings, primary, and accent intents follow your OKLCH settings live.
          </AlertDescription>
        </Alert>
        <div className="flex items-center justify-between gap-md">
          <Text as="span" variant="caption" color="muted">
            Trend sparkline
          </Text>
          <Sparkline data={SPARKLINE_SAMPLE} color="primary" width={160} height={36} />
        </div>
      </CardContent>
    </Card>
  );
});

export function ThemeStudio() {
  const { resolvedMode } = useColorMode({
    storageKey: "shinui-theme",
    defaultMode: "system",
  });
  const [hue, setHue] = useState<number>(DEFAULT_THEME.hue);
  const [chroma, setChroma] = useState<number>(DEFAULT_THEME.chroma);
  const [radius, setRadius] = useState<number>(DEFAULT_THEME.radius);
  const [density, setDensity] = useState<"compact" | "default" | "ultra">("default");
  const [mode, setMode] = useState<"light" | "dark">("light");
  const [syncedMode, setSyncedMode] = useState(false);

  useEffect(() => {
    if (syncedMode) return;
    setMode(resolvedMode);
    setSyncedMode(true);
  }, [resolvedMode, syncedMode]);

  const theme = useMemo(() => buildThemeTokens({ hue, chroma, radius }), [hue, chroma, radius]);
  const { light, dark, channels, radius: radiusTokens } = theme;

  const lightContrast = formatContrastBadge(
    contrastRatio([0.99, 0, 0], [0.52, channels.chroma, channels.hue]),
  );
  const darkContrast = formatContrastBadge(
    contrastRatio([0.12, 0.01, 260], [0.68, channels.darkChroma, channels.hue]),
  );
  const lightAccentContrast = formatContrastBadge(
    contrastRatio([0.99, 0, 0], [0.52, channels.accentChroma, channels.accentHue]),
  );
  const darkAccentContrast = formatContrastBadge(
    contrastRatio([0.12, 0.01, 260], [0.68, channels.darkAccentChroma, channels.accentHue]),
  );

  const previewStyle = useMemo(() => {
    const active = mode === "dark" ? dark : light;
    return {
      "--shin-primary": active.primary,
      "--shin-primary-fg": active.primaryFg,
      "--shin-primary-hover": active.primaryHover,
      "--shin-primary-active": active.primaryActive,
      "--shin-primary-subtle": active.primarySubtle,
      "--shin-accent": active.accent,
      "--shin-accent-fg": active.accentFg,
      "--shin-ring": active.ring,
      "--shin-focus-color": active.ring,
      "--shin-radius-sm": radiusTokens.sm,
      "--shin-radius-md": radiusTokens.md,
      "--shin-radius-lg": radiusTokens.lg,
      "--shin-radius-xl": radiusTokens.xl,
    } as CSSProperties;
  }, [mode, light, dark, radiusTokens]);

  const exportCss = `${buildPresetCss({ hue, chroma, radius })}

/* Pass density="compact" on data components (Table/DataTable/TreeView/Command/
   CodeBlock/DescriptionList/Timeline); other components default to "default". */`;

  const exportTailwind = `@import "@punctul/tokens/tailwind.css";

${buildPresetCss({ hue, chroma, radius })}`;

  const deferredExportCss = useDeferredValue(exportCss);
  const deferredExportTailwind = useDeferredValue(exportTailwind);

  const resetToDefault = () => {
    setHue(DEFAULT_THEME.hue);
    setChroma(DEFAULT_THEME.chroma);
    setRadius(DEFAULT_THEME.radius);
    setDensity("default");
    setMode(resolvedMode);
  };

  return (
    <div className="flex flex-col gap-lg w-full">
      <div className="flex flex-wrap items-center justify-between gap-sm">
        <div className="flex flex-wrap items-center gap-xs">
          {THEME_PRESETS.map((preset) => (
            <Button
              key={preset.id}
              type="button"
              variant={
                hue === preset.hue && chroma === preset.chroma && radius === preset.radius
                  ? "soft"
                  : "outline"
              }
              density="compact"
              onClick={() => {
                setHue(preset.hue);
                setChroma(preset.chroma);
                setRadius(preset.radius);
              }}
            >
              {preset.name}
            </Button>
          ))}
        </div>
        <Button
          type="button"
          variant="ghost"
          density="compact"
          startSlot={<RotateCcw size={ICONS.sm} aria-hidden="true" />}
          onClick={resetToDefault}
        >
          Reset
        </Button>
      </div>

      <div className="flex flex-col gap-md">
        <Slider
          label="Brand hue"
          min={0}
          max={360}
          step={1}
          value={hue}
          onValueChange={setHue}
          showValue
          formatValue={(value) => `${value}°`}
        />
        <Slider
          label="Chroma"
          min={4}
          max={30}
          step={1}
          value={chroma}
          onValueChange={setChroma}
          showValue
          formatValue={(value) => (value / 100).toFixed(2)}
        />
        <Slider
          label="Radius"
          min={0}
          max={20}
          step={1}
          value={radius}
          onValueChange={setRadius}
          showValue
          formatValue={(value) => `${value}px`}
        />
        <ToggleGroup
          type="single"
          variant="soft"
          indicator="sliding"
          density="ultra"
          value={density}
          onValueChange={(value) => {
            if (value) setDensity(value as typeof density);
          }}
          aria-label="Density"
          className="grid grid-cols-3"
        >
          {DENSITIES.map((option) => (
            <ToggleGroupItem key={option.value} value={option.value}>
              {option.label}
            </ToggleGroupItem>
          ))}
        </ToggleGroup>
        <ToggleGroup
          type="single"
          variant="soft"
          indicator="sliding"
          density="ultra"
          value={mode}
          onValueChange={(value) => {
            if (value) setMode(value as typeof mode);
          }}
          aria-label="Preview mode"
          className="grid grid-cols-2"
        >
          {MODES.map((option) => (
            <ToggleGroupItem key={option.value} value={option.value}>
              {option.label}
            </ToggleGroupItem>
          ))}
        </ToggleGroup>
      </div>

      <div className="flex flex-wrap items-center gap-sm">
        <Text as="span" variant="caption" color="muted">
          Primary contrast:
        </Text>
        <Badge variant="soft" density="compact" color={lightContrast.color}>
          Light {lightContrast.label}
        </Badge>
        <Badge variant="soft" density="compact" color={darkContrast.color}>
          Dark {darkContrast.label}
        </Badge>
        <Text as="span" variant="caption" color="muted" className="ml-sm">
          Accent contrast:
        </Text>
        <Badge variant="soft" density="compact" color={lightAccentContrast.color}>
          Light {lightAccentContrast.label}
        </Badge>
        <Badge variant="soft" density="compact" color={darkAccentContrast.color}>
          Dark {darkAccentContrast.label}
        </Badge>
      </div>

      <ThemePreviewCard previewStyle={previewStyle} density={density} mode={mode} />

      <Tabs defaultValue="css" variant="line" density="compact">
        <TabsList>
          <TabsTrigger value="css">tokens.css</TabsTrigger>
          <TabsTrigger value="tailwind">Tailwind v4 @theme</TabsTrigger>
        </TabsList>
        <TabsContent value="css">
          <CodeBlock
            code={deferredExportCss}
            language="css"
            filename="tokens.css"
            density="compact"
          />
        </TabsContent>
        <TabsContent value="tailwind">
          <CodeBlock
            code={deferredExportTailwind}
            language="css"
            filename="globals.css"
            density="compact"
          />
        </TabsContent>
      </Tabs>
    </div>
  );
}
