import {
  arrow as arrowMiddleware,
  autoUpdate,
  computePosition,
  flip,
  type Middleware,
  type MiddlewareData,
  offset as offsetMiddleware,
  type Placement,
  type ReferenceElement,
  type Strategy,
  shift,
} from "@floating-ui/dom";
import { type RefObject, useEffect, useRef, useState } from "react";
import { useIsomorphicLayoutEffect } from "../performance/use-isomorphic-layout-effect";

export interface FloatingPosition {
  x: number;
  y: number;
  placement: Placement;
  reference: ReferenceElement;
  content: HTMLElement;
  middlewareData?: MiddlewareData | undefined;
}

export interface UseFloatingOptions {
  open: boolean;
  /** Anchor reference: a real element or a floating-ui virtual element (e.g. pointer). */
  referenceRef: RefObject<ReferenceElement | null>;
  contentRef: RefObject<HTMLElement | null>;
  placement?: Placement | undefined;
  strategy?: Strategy | undefined;
  offset?: number | undefined;
  padding?: number | undefined;
  fallbackPlacements?: Placement[] | undefined;
  middleware?: Middleware[] | undefined;
  /** Optional arrow element positioned automatically by floating-ui `arrow()`. */
  arrowRef?: RefObject<HTMLElement | null> | undefined;
  /** Minimum edge padding (px) between the arrow and surface corners. Default: 6. */
  arrowPadding?: number | undefined;
  onPosition?: ((position: FloatingPosition) => void) | undefined;
  /**
   * Change this value to force a reposition even when `open` stays `true`
   * (e.g. a context menu re-anchored to a new pointer position).
   */
  updateKey?: number | undefined;
}

/**
 * Shared anchored-floating engine for ShinUI overlays.
 * Computes coordinates with `@floating-ui/dom` and keeps them anchored via
 * `autoUpdate`. Callers that need extra styling (e.g. matching the trigger
 * width, or exposing the computed placement) supply `onPosition`.
 */
export function useFloating({
  open,
  referenceRef,
  contentRef,
  placement = "bottom",
  strategy = "absolute",
  offset = 8,
  padding = 8,
  fallbackPlacements,
  middleware,
  arrowRef,
  arrowPadding = 6,
  onPosition,
  updateKey,
}: UseFloatingOptions): void {
  // Keep unstable option identities out of the effect deps so the
  // autoUpdate subscription is not torn down on every render. Refs are synced
  // in an effect (not during render) to stay React Compiler friendly.
  const fallbackRef = useRef(fallbackPlacements);
  const middlewareRef = useRef(middleware);
  const onPositionRef = useRef(onPosition);
  const arrowRefRef = useRef(arrowRef);

  useEffect(() => {
    fallbackRef.current = fallbackPlacements;
    middlewareRef.current = middleware;
    onPositionRef.current = onPosition;
    arrowRefRef.current = arrowRef;
  });

  const hasArrow = Boolean(arrowRef);
  // Track live reference/content nodes so positioning re-binds when <Portal>
  // swaps inline SSR markup for a portalled DOM node after hydration.
  const [referenceNode, setReferenceNode] = useState<ReferenceElement | null>(null);
  const [contentNode, setContentNode] = useState<HTMLElement | null>(null);

  useIsomorphicLayoutEffect(() => {
    if (!open) {
      setReferenceNode((prev) => (prev === null ? prev : null));
      setContentNode((prev) => (prev === null ? prev : null));
      return;
    }
    const nextReference = referenceRef.current;
    const nextContent = contentRef.current;
    setReferenceNode((prev) => (prev === nextReference ? prev : nextReference));
    setContentNode((prev) => (prev === nextContent ? prev : nextContent));
  });

  // Remember whether this hook owns the content's inherited dir/data-theme so
  // they can be refreshed on reopen without stripping them during exit.
  const inheritedDirRef = useRef(false);
  const inheritedThemeRef = useRef(false);

  // Clear stale `data-positioned="true"` before paint when re-opening mid-exit
  // or with `forceMount`, preventing a single-frame flash at old coordinates.
  useIsomorphicLayoutEffect(() => {
    const content = contentNode ?? contentRef.current;
    if (!open || !content) return;
    content.setAttribute("data-positioned", "false");
  }, [open, updateKey, contentNode, contentRef]);

  useEffect(() => {
    // `updateKey` is an intentional trigger to re-run positioning when the
    // anchor changes while the overlay stays open (e.g. context menu pointer).
    void updateKey;
    const reference = referenceNode ?? referenceRef.current;
    const content = contentNode ?? contentRef.current;
    if (!open || !reference || !content) return;

    let disposed = false;
    // Inherit direction and local theme from an anchored trigger element so
    // portalled overlays honor RTL and scoped `[data-theme]` previews (e.g.
    // Playground LTR/RTL and Dark/Light toggles).
    if (inheritedDirRef.current) {
      content.removeAttribute("dir");
      inheritedDirRef.current = false;
    }
    if (inheritedThemeRef.current) {
      content.removeAttribute("data-theme");
      inheritedThemeRef.current = false;
    }
    if ("nodeType" in reference && reference.nodeType === 1) {
      const refEl = reference as HTMLElement;
      const refDir =
        typeof getComputedStyle === "function" ? getComputedStyle(refEl).direction : "";
      if (refDir === "rtl" && !content.getAttribute("dir")) {
        content.setAttribute("dir", "rtl");
        inheritedDirRef.current = true;
      }
      const themeHost = refEl.closest?.("[data-theme]");
      const refTheme = themeHost?.getAttribute("data-theme");
      if (refTheme && !content.getAttribute("data-theme")) {
        content.setAttribute("data-theme", refTheme);
        inheritedThemeRef.current = true;
      }
    }
    const isRtl =
      typeof getComputedStyle === "function" && getComputedStyle(content).direction === "rtl";
    let lastPlacement: string | null = null;
    let seq = 0;

    // Hide Frame 1 at (0,0) via opacity in CSS until floating-ui resolves
    // real coordinates; queryable via getByRole() without layout flicker.
    content.setAttribute("data-positioned", "false");

    const updatePosition = () => {
      const requestId = ++seq;
      const fallbacks = fallbackRef.current;
      const customMiddleware = middlewareRef.current;
      const arrowEl = hasArrow ? (arrowRefRef.current?.current ?? null) : null;

      void computePosition(reference, content, {
        placement,
        strategy,
        middleware: customMiddleware ?? [
          offsetMiddleware(offset),
          flip(fallbacks ? { fallbackPlacements: fallbacks } : undefined),
          shift({ padding }),
          ...(arrowEl ? [arrowMiddleware({ element: arrowEl, padding: arrowPadding })] : []),
        ],
      })
        .then(({ x, y, placement: computedPlacement, middlewareData }) => {
          // Ignore late resolutions after close/unmount or newer requests.
          if (disposed || requestId !== seq || !content.isConnected) return;

          if (computedPlacement !== lastPlacement) {
            lastPlacement = computedPlacement;
            // Parse both side and alignment (honoring RTL) so anchored springs
            // originate directly from the edge/corner adjacent to the trigger.
            const [rawSide, align] = computedPlacement.split("-");
            const side = rawSide ?? "bottom";

            let originX = "center";
            let originY = "center";
            if (side === "top") originY = "bottom";
            else if (side === "bottom") originY = "top";
            else if (side === "left") originX = "right";
            else if (side === "right") originX = "left";

            if (side === "top" || side === "bottom") {
              if (align === "start") originX = isRtl ? "right" : "left";
              else if (align === "end") originX = isRtl ? "left" : "right";
            } else if (side === "left" || side === "right") {
              if (align === "start") originY = "top";
              else if (align === "end") originY = "bottom";
            }

            const originValue = `${originX} ${originY}`;
            content.setAttribute("data-placement", computedPlacement);
            content.style.setProperty("--shin-anchor-origin", originValue);
            content.style.transformOrigin = originValue;

            const enterX = side === "left" ? "4px" : side === "right" ? "-4px" : "0px";
            const enterY = side === "top" ? "4px" : side === "bottom" ? "-4px" : "0px";
            content.style.setProperty("--shin-enter-x", enterX);
            content.style.setProperty("--shin-enter-y", enterY);
          }

          if (arrowEl && middlewareData.arrow) {
            const { x: arrowX, y: arrowY } = middlewareData.arrow;
            arrowEl.style.left = arrowX != null ? `${Math.round(arrowX)}px` : "";
            arrowEl.style.top = arrowY != null ? `${Math.round(arrowY)}px` : "";
          }

          const applyPosition = onPositionRef.current;
          if (applyPosition) {
            applyPosition({
              x,
              y,
              placement: computedPlacement,
              reference,
              content,
              middlewareData,
            });
          } else {
            content.style.position = strategy;
            content.style.left = `${Math.round(x)}px`;
            content.style.top = `${Math.round(y)}px`;
          }
          content.setAttribute("data-positioned", "true");
        })
        .catch(() => {
          // Ignore positioning errors if target/reference detaches mid-computation.
        });
    };

    const cleanup = autoUpdate(reference, content, updatePosition, {
      ancestorScroll: true,
      ancestorResize: true,
      elementResize: true,
      layoutShift: true,
    });

    return () => {
      disposed = true;
      cleanup();
    };
  }, [
    open,
    placement,
    strategy,
    offset,
    padding,
    hasArrow,
    arrowPadding,
    referenceNode,
    contentNode,
    referenceRef,
    contentRef,
    updateKey,
  ]);
}
