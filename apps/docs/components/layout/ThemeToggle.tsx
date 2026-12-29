"use client";

import { Button } from "@punctul/core/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuTrigger,
} from "@punctul/core/dropdown-menu";
import {
  type ColorMode,
  useColorMode,
  useMediaQuery,
  useReducedMotion,
} from "@punctul/primitives/sensors";
import { SHIN_ICON_SIZES as ICONS } from "@punctul/tokens";
import { Monitor, Moon, Sun } from "lucide-react";
import { useEffect, useRef } from "react";
import { flushSync } from "react-dom";
import { applyTheme, type Theme } from "@/lib/theme";

const MODE_LABEL: Readonly<Record<ColorMode, string>> = {
  light: "Light",
  dark: "Dark",
  system: "System",
};

const MODE_ICON = {
  light: Sun,
  dark: Moon,
  system: Monitor,
} as const;

/**
 * Theme selector for the docs site, driven by the shared `useColorMode` sensor.
 *
 * The inline `THEME_INIT_SCRIPT` remains the source of truth for the first
 * paint (it resolves stored/system preference before hydration), so the sync
 * effect deliberately skips its first run — the hook's post-hydration value is
 * guaranteed to match what the script applied. Afterwards the DOM follows the
 * resolved mode (idempotent re-apply, also covers live OS changes).
 */
export function ThemeToggle() {
  const { mode, resolvedMode, setMode } = useColorMode({
    storageKey: "shinui-theme",
    defaultMode: "system",
  });
  const prefersDark = useMediaQuery("(prefers-color-scheme: dark)");
  const reducedMotion = useReducedMotion();
  const appliedOnceRef = useRef(false);

  useEffect(() => {
    if (!appliedOnceRef.current) {
      appliedOnceRef.current = true;
      return;
    }
    applyTheme(resolvedMode);
  }, [resolvedMode]);

  const selectMode = (value: string) => {
    if (value !== "light" && value !== "dark" && value !== "system") return;
    const next = value;
    const nextResolved: Theme = next === "system" ? (prefersDark ? "dark" : "light") : next;
    const apply = () => {
      applyTheme(nextResolved);
      setMode(next);
    };
    // Crossfade via the View Transitions API when available (progressive).
    const doc = document as Document & {
      startViewTransition?: (callback: () => void) => void;
    };
    if (typeof doc.startViewTransition === "function" && !reducedMotion) {
      // The transition snapshots the DOM when this callback returns; apply the
      // theme attributes synchronously alongside flushSync so the snapshot
      // captures the new palette instead of waiting for passive useEffect.
      doc.startViewTransition(() => flushSync(apply));
    } else {
      apply();
    }
  };

  const label = `Theme: ${MODE_LABEL[mode]}. Change color theme`;
  const CurrentIcon = MODE_ICON[mode];

  return (
    <DropdownMenu placement="bottom-end">
      <DropdownMenuTrigger
        render={
          <Button variant="soft" iconOnly density="compact" aria-label={label}>
            <span className="shin-docs-theme-icon" data-mode={mode} aria-hidden="true">
              <CurrentIcon size={ICONS.md} />
            </span>
          </Button>
        }
      />
      <DropdownMenuContent>
        <DropdownMenuRadioGroup value={mode} onValueChange={selectMode}>
          <DropdownMenuRadioItem
            value="light"
            startSlot={<Sun size={ICONS.sm} aria-hidden="true" />}
            closeOnSelect
          >
            Light
          </DropdownMenuRadioItem>
          <DropdownMenuRadioItem
            value="dark"
            startSlot={<Moon size={ICONS.sm} aria-hidden="true" />}
            closeOnSelect
          >
            Dark
          </DropdownMenuRadioItem>
          <DropdownMenuRadioItem
            value="system"
            startSlot={<Monitor size={ICONS.sm} aria-hidden="true" />}
            closeOnSelect
          >
            System
          </DropdownMenuRadioItem>
        </DropdownMenuRadioGroup>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
