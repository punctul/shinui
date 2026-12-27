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
  const lowered = combo.toLowerCase().trim();
  const isTrailingPlus = lowered === "+" || lowered.endsWith("++");
  const normalizedCombo = isTrailingPlus ? lowered.slice(0, -1) : lowered;
  const parts = normalizedCombo
    .split("+")
    .map((p) => p.trim())
    .filter(Boolean);

  const isMac = isMacPlatform();
  let ctrl = false;
  let shift = false;
  let alt = false;
  let meta = false;
  let key = isTrailingPlus ? "+" : "";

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
    } else if (!isTrailingPlus) {
      key = part === "plus" ? "+" : part;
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

/** Physical-layout codes for keys whose `event.key` changes with modifiers. */
const KEY_CODE_BY_KEY: Readonly<Record<string, string>> = {
  "0": "digit0",
  "1": "digit1",
  "2": "digit2",
  "3": "digit3",
  "4": "digit4",
  "5": "digit5",
  "6": "digit6",
  "7": "digit7",
  "8": "digit8",
  "9": "digit9",
  "-": "minus",
  "=": "equal",
  "[": "bracketleft",
  "]": "bracketright",
  "\\": "backslash",
  ";": "semicolon",
  "'": "quote",
  ",": "comma",
  ".": "period",
  "/": "slash",
  "`": "backquote",
  " ": "space",
};

function matchesKeyCode(event: KeyboardEvent, comboKey: string): boolean {
  const code = event.code?.toLowerCase();
  if (!code) return false;
  if (code === `key${comboKey}`) return true;
  if (KEY_CODE_BY_KEY[comboKey] === code) return true;
  return /^[0-9]$/.test(comboKey) && code === `numpad${comboKey}`;
}

function matchesCombo(event: KeyboardEvent, combo: ParsedCombo): boolean {
  if (typeof event.key !== "string") return false;
  const eventKey = event.key.toLowerCase();
  const comboKey = combo.key.toLowerCase();

  // Normalize special key names
  const normalizedKey =
    comboKey === "esc" ? KEYS.Escape.toLowerCase() : comboKey === "space" ? KEYS.Space : comboKey;

  // Only fall back to physical `event.code` when a modifier alters `event.key`
  // (e.g. Option+K on macOS). Shift only alters non-letter keys (digits,
  // punctuation); letters keep the produced `event.key` so non-QWERTY layouts
  // (AZERTY/Dvorak/Colemak) do not match the wrong shortcut.
  const isLetter = /^[a-z]$/.test(comboKey);
  const keyMatch =
    eventKey === normalizedKey ||
    ((event.altKey || (event.shiftKey && !isLetter)) && matchesKeyCode(event, comboKey));

  if (!keyMatch) return false;
  if (combo.ctrl !== event.ctrlKey) return false;
  if (combo.alt !== event.altKey) return false;
  if (combo.meta !== event.metaKey) return false;
  // On ISO/non-US layouts, punctuation and digits can require Shift to produce
  // the character (e.g. Shift+7 for "/" on German, Shift+"=" for "+" on US).
  // When the combo does not ask for Shift and `event.key` is the exact
  // non-letter character, accept the extra Shift (e.g. `mod++`, `ctrl+/`).
  const isShiftedNonLetter =
    !combo.shift && comboKey.length === 1 && !isLetter && eventKey === normalizedKey;
  if (!isShiftedNonLetter && combo.shift !== event.shiftKey) return false;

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
      const targetNode = kbEvent.composedPath?.()[0] ?? kbEvent.target;
      if (!enableInInputs && isInputFocused(targetNode)) {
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
