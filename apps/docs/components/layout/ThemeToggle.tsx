"use client";

import { Button } from "@punctul/core/button";
import { Tooltip, TooltipContent, TooltipTrigger } from "@punctul/core/tooltip";
import { useColorMode, useReducedMotion } from "@punctul/primitives/sensors";
import { Moon, Sun } from "lucide-react";
import { useEffect, useRef } from "react";
import { flushSync } from "react-dom";
import { applyTheme } from "@/lib/theme";

/**
 * Theme toggle for the docs site, driven by the shared `useColorMode` sensor.
 *
 * The inline `THEME_INIT_SCRIPT` remains the source of truth for the first
 * paint (it resolves stored/system preference before hydration), so the sync
 * effect deliberately skips its first run — the hook's post-hydration value is
 * guaranteed to match what the script applied. Afterwards the DOM follows the
 * resolved mode (idempotent re-apply, also covers live OS changes).
 */
export function ThemeToggle() {
  const { resolvedMode, setMode } = useColorMode({
    storageKey: "shinui-theme",
    defaultMode: "system",
  });
  const reducedMotion = useReducedMotion();
  const appliedOnceRef = useRef(false);

  useEffect(() => {
    if (!appliedOnceRef.current) {
      appliedOnceRef.current = true;
      return;
    }
    applyTheme(resolvedMode);
  }, [resolvedMode]);

  const toggleTheme = () => {
    const next = resolvedMode === "dark" ? "light" : "dark";
    const apply = () => setMode(next);
    // Crossfade via the View Transitions API when available (progressive).
    const doc = document as Document & {
      startViewTransition?: (callback: () => void) => void;
    };
    if (typeof doc.startViewTransition === "function" && !reducedMotion) {
      // The transition snapshots the DOM when this callback returns; React
      // state updates are async, so flush them before the snapshot is taken.
      doc.startViewTransition(() => flushSync(apply));
    } else {
      apply();
    }
  };

  const label = resolvedMode === "dark" ? "Switch to light mode" : "Switch to dark mode";

  return (
    <Tooltip placement="bottom">
      <TooltipTrigger
        render={
          <Button
            variant="soft"
            iconOnly
            density="compact"
            onClick={toggleTheme}
            aria-label={label}
          />
        }
      >
        <span className="shin-docs-theme-icon" data-mode={resolvedMode} aria-hidden="true">
          {resolvedMode === "dark" ? <Sun size={16} /> : <Moon size={16} />}
        </span>
      </TooltipTrigger>
      <TooltipContent>{label}</TooltipContent>
    </Tooltip>
  );
}
