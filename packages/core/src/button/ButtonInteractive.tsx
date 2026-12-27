"use client";

import { useReducedMotion } from "@punctul/primitives/sensors";
import { type MouseEvent, type ReactNode, useRef, useState } from "react";
import { Button, type ButtonProps } from "./Button";

export interface ButtonInteractiveProps extends ButtonProps {
  loading?: boolean;
  haptic?: boolean;
  loadingText?: ReactNode;
}

interface Ripple {
  id: number;
  x: number;
  y: number;
  size: number;
}

/**
 * ShinUI Interactive Button (Client Component).
 * Enhances Button with click ripple effect, haptic vibration, and loading state.
 */
export function ButtonInteractive({
  loading = false,
  haptic = false,
  loadingText,
  startSlot,
  endSlot,
  leftSlot,
  rightSlot,
  iconOnly = false,
  disabled,
  onClick,
  children,
  className,
  ...props
}: ButtonInteractiveProps) {
  const reducedMotion = useReducedMotion();
  const [ripples, setRipples] = useState<Ripple[]>([]);
  const rippleIdRef = useRef(0);

  const handleClick = (e: MouseEvent<HTMLButtonElement>) => {
    if (loading || disabled) {
      // Anchor-mode buttons still navigate on click; block it while busy.
      e.preventDefault();
      return;
    }

    if (haptic && typeof navigator !== "undefined" && typeof navigator.vibrate === "function") {
      try {
        navigator.vibrate(10);
      } catch {
        // Ignore haptic errors on unsupported platforms
      }
    }

    if (!reducedMotion) {
      const rect = e.currentTarget.getBoundingClientRect();
      const size = Math.max(rect.width, rect.height);
      const isKeyboard = e.clientX === 0 && e.clientY === 0;
      const x = isKeyboard ? rect.width / 2 - size / 2 : e.clientX - rect.left - size / 2;
      const y = isKeyboard ? rect.height / 2 - size / 2 : e.clientY - rect.top - size / 2;

      // Monotonic id: `Date.now()` collides for two clicks in the same millisecond,
      // which would produce duplicate keys and drop both ripples.
      rippleIdRef.current += 1;
      const newRipple: Ripple = {
        id: rippleIdRef.current,
        x,
        y,
        size,
      };

      setRipples((prev) => [...prev.slice(-3), newRipple]);
    }

    onClick?.(e);
  };

  const handleAnimationEnd = (id: number) => {
    setRipples((prev) => prev.filter((r) => r.id !== id));
  };

  const spinner = <span className="shin-button-spinner" aria-hidden="true" />;
  const callerStartSlot = startSlot ?? leftSlot;
  const callerEndSlot = endSlot ?? rightSlot;

  let resolvedLeftSlot = callerStartSlot;
  let resolvedChildren = children;
  let overlaySpinner: ReactNode = null;

  if (loading) {
    if (iconOnly) {
      resolvedLeftSlot = undefined;
      resolvedChildren = spinner;
    } else if (callerStartSlot || loadingText) {
      resolvedLeftSlot = spinner;
      resolvedChildren = loadingText ?? children;
    } else {
      resolvedChildren = (
        <span className="shin-button-label" data-hidden="true">
          {children}
        </span>
      );
      overlaySpinner = (
        <span className="shin-button-spinner shin-button-spinner-overlay" aria-hidden="true" />
      );
    }
  }

  return (
    <Button
      disabled={disabled}
      aria-disabled={disabled || loading ? true : undefined}
      aria-busy={loading || undefined}
      data-loading={loading ? "true" : undefined}
      leftSlot={resolvedLeftSlot}
      rightSlot={callerEndSlot}
      iconOnly={iconOnly}
      className={className}
      onClick={handleClick}
      {...props}
    >
      {resolvedChildren}
      {overlaySpinner}

      {ripples.map((ripple) => (
        <span
          key={ripple.id}
          className="shin-button-ripple"
          style={{
            left: ripple.x,
            top: ripple.y,
            width: ripple.size,
            height: ripple.size,
          }}
          onAnimationEnd={() => handleAnimationEnd(ripple.id)}
          aria-hidden="true"
        />
      ))}
    </Button>
  );
}
