"use client";

import { Button } from "@punctul/core/button";
import { Kbd } from "@punctul/core/kbd";
import { useHotkey } from "@punctul/primitives/a11y";
import { SHIN_ICON_SIZES as ICONS } from "@punctul/tokens";
import { Search } from "lucide-react";
import dynamic from "next/dynamic";
import { useEffect, useState } from "react";

// The command palette (and the component registry it renders) is deferred until
// the user actually opens search. `ssr: false` keeps it out of the initial
// server payload; it is a purely client-side affordance.
const SearchCommand = dynamic(
  () => import("./SearchCommand").then((module) => module.SearchCommand),
  { ssr: false },
);

const KeyboardShortcutsDialog = dynamic(
  () => import("./KeyboardShortcutsDialog").then((module) => module.KeyboardShortcutsDialog),
  { ssr: false },
);

function hasOpenDialog(): boolean {
  return typeof document !== "undefined" && document.querySelector("dialog[open]") !== null;
}

export function SearchLauncher() {
  const [loaded, setLoaded] = useState(false);
  const [open, setOpen] = useState(false);
  const [shortcutsLoaded, setShortcutsLoaded] = useState(false);
  const [shortcutsOpen, setShortcutsOpen] = useState(false);
  const [shortcutsAfterPalette, setShortcutsAfterPalette] = useState(false);
  const [isApplePlatform, setIsApplePlatform] = useState(false);

  useEffect(() => {
    const nav = navigator as Navigator & { userAgentData?: { platform?: string } };
    const platform = nav.userAgentData?.platform || nav.platform || "";
    setIsApplePlatform(/mac|iphone|ipad/i.test(platform));
  }, []);

  const shortcutLabel = isApplePlatform ? "⌘K" : "Ctrl K";

  const openPalette = () => {
    setShortcutsAfterPalette(false);
    setLoaded(true);
    setOpen(true);
  };

  const openShortcuts = () => {
    setShortcutsLoaded(true);
    setShortcutsOpen(true);
  };

  // Open the help dialog only after the palette's exit transition has fully
  // settled, so two native modal dialogs never compete for focus/top layer.
  const openShortcutsFromPalette = () => {
    setShortcutsLoaded(true);
    setShortcutsAfterPalette(true);
  };

  const handlePaletteExitComplete = () => {
    if (!shortcutsAfterPalette) return;
    setShortcutsAfterPalette(false);
    setShortcutsOpen(true);
  };

  // Own the global shortcut here so Cmd+K works before the palette chunk loads.
  // The dialog receives `hotkey={false}` to avoid a second listener.
  useHotkey(
    "mod+k",
    () => {
      if (shortcutsOpen) return;
      if (open) {
        setOpen(false);
      } else if (!hasOpenDialog()) {
        openPalette();
      }
    },
    { enableInInputs: true },
  );

  useHotkey(
    "/",
    () => {
      if (open || shortcutsOpen || hasOpenDialog()) return;
      openPalette();
    },
    { enabled: !shortcutsOpen },
  );

  useHotkey(
    "shift+?",
    () => {
      if (open || shortcutsOpen || hasOpenDialog()) return;
      openShortcuts();
    },
    { enabled: !shortcutsOpen },
  );

  return (
    <>
      <Button
        type="button"
        variant="soft"
        onClick={openPalette}
        aria-label={`Search docs... ${shortcutLabel}`}
        aria-haspopup="dialog"
        density="compact"
        leftSlot={<Search size={ICONS.sm} />}
        rightSlot={
          <Kbd aria-hidden="true" className="hidden lg:inline-flex">
            {shortcutLabel}
          </Kbd>
        }
      >
        <span className="hidden sm:inline md:hidden lg:inline">Search docs...</span>
      </Button>

      {loaded && (
        <SearchCommand
          open={open}
          onOpenChange={setOpen}
          onOpenShortcuts={openShortcutsFromPalette}
          onExitComplete={handlePaletteExitComplete}
        />
      )}

      {shortcutsLoaded && (
        <KeyboardShortcutsDialog open={shortcutsOpen} onOpenChange={setShortcutsOpen} />
      )}
    </>
  );
}
