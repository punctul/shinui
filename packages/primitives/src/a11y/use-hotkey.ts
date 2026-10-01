import { KEYS } from "@punctul/shared/constants";
import { attachListenerWhenReady } from "@punctul/shared/dom";
import { type RefObject, useEffect, useRef } from "react";

export interface HotkeyOptions {
  target?: RefObject<HTMLElement | null> | Document | Window | null;
  enableInInputs?: boolean;
  preventDefault?: boolean;
  stopPropagation?: boolean;
  enabled?: boolean;
}

interface ParsedCombo {
  key: string;
  ctrl: boolean;
  shift: boolean;
  alt: boolean;
  meta: boolean;
}

function isMacPlatform(): boolean {
  if (typeof navigator === "undefined") return false;
  const platform =
    (navigator as unknown as { userAgentData?: { platform?: string } }).userAgentData?.platform ||
    navigator.platform ||
    navigator.userAgent ||
    "";
  return /mac/i.test(platform);
}

function parseCombo(combo: string): ParsedCombo {
  const parts = combo
    .toLowerCase()
    .split("+")
    .map((p) => p.trim())
    .filter(Boolean);

  const isMac = isMacPlatform();
  let ctrl = false;
  let shift = false;
  let alt = false;
  let meta = false;
  let key = "";

  for (const part of parts) {
    if (part === "ctrl" || part === "control") {
      ctrl = true;
    } else if (part === "shift") {
      shift = true;
    } else if (part === "alt" || part === "opt" || part === "option") {
      alt = true;
    } else if (part === "meta" || part === "cmd" || part === "command") {
      meta = true;
    } else if (part === "mod") {
      if (isMac) {
        meta = true;
      } else {
        ctrl = true;
      }
    } else {
      key = part;
    }
  }

  return { key, ctrl, shift, alt, meta };
}

function isInputFocused(target: EventTarget | null): boolean {
  if (!target || !(target instanceof HTMLElement)) return false;
  const tagName = target.tagName.toLowerCase();
  return (
    tagName === "input" ||
    tagName === "textarea" ||
    tagName === "select" ||
    target.isContentEditable
  );
}

function matchesCombo(event: KeyboardEvent, combo: ParsedCombo): boolean {
  const eventKey = event.key.toLowerCase();
  const comboKey = combo.key.toLowerCase();

  // Normalize special key names
  const normalizedKey =
    comboKey === "esc" ? KEYS.Escape.toLowerCase() : comboKey === "space" ? KEYS.Space : comboKey;

  const keyMatch = eventKey === normalizedKey || event.code.toLowerCase() === `key${comboKey}`;

  if (!keyMatch) return false;
  if (combo.ctrl !== event.ctrlKey) return false;
  if (combo.shift !== event.shiftKey) return false;
  if (combo.alt !== event.altKey) return false;
  if (combo.meta !== event.metaKey) return false;

  return true;
}

/**
 * Registers one or more keyboard shortcut combinations with automatic input suppression
 * and cross-platform 'mod' key translation (Meta on macOS, Ctrl on Windows/Linux).
 */
export function useHotkey(
  combos: string | string[],
  callback: (event: KeyboardEvent) => void,
  options: HotkeyOptions = {},
): void {
  const {
    target,
    enableInInputs = false,
    preventDefault = true,
    stopPropagation = false,
    enabled = true,
  } = options;

  const callbackRef = useRef(callback);
  callbackRef.current = callback;

  const comboList = Array.isArray(combos) ? combos : [combos];
  const parsedCombos = useRef<ParsedCombo[]>([]);
  parsedCombos.current = comboList.map(parseCombo);

  useEffect(() => {
    if (!enabled || typeof window === "undefined") return;

    const handleKeyDown = (event: Event) => {
      const kbEvent = event as KeyboardEvent;
      if (!enableInInputs && isInputFocused(kbEvent.target)) {
        return;
      }

      for (const parsed of parsedCombos.current) {
        if (matchesCombo(kbEvent, parsed)) {
          if (preventDefault) {
            kbEvent.preventDefault();
          }
          if (stopPropagation) {
            kbEvent.stopPropagation();
          }
          callbackRef.current(kbEvent);
          break;
        }
      }
    };

    // `target` may be a ref to a node that mounts later; retry until resolved.
    return attachListenerWhenReady(target, "keydown", handleKeyDown);
  }, [enabled, enableInInputs, preventDefault, stopPropagation, target]);
}
