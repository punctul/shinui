import { composeEventHandlers, describedBy, mergeRefs } from "@punctul/shared/dom";
import { cn } from "@punctul/shared/style";
import {
  createElement,
  type ElementType,
  isValidElement,
  type ReactElement,
  type ReactNode,
  type Ref,
  type RefCallback,
  type SyntheticEvent,
} from "react";

// Two-level WeakMap ref cache keeps Slot 100% RSC-safe (zero hooks) while
// preserving merged callback identity across renders for stable ref pairs.
const mergedRefCache = new WeakMap<object, WeakMap<object, RefCallback<Element>>>();

function getCachedMergedRef(
  slotRef: Ref<Element | null>,
  childRef: Ref<Element | null>,
): RefCallback<Element> {
  if (
    slotRef !== null &&
    childRef !== null &&
    (typeof slotRef === "function" || typeof slotRef === "object") &&
    (typeof childRef === "function" || typeof childRef === "object")
  ) {
    let byChild = mergedRefCache.get(slotRef);
    if (!byChild) {
      byChild = new WeakMap();
      mergedRefCache.set(slotRef, byChild);
    }
    const existing = byChild.get(childRef);
    if (existing) return existing;
    const merged = mergeRefs(slotRef, childRef);
    byChild.set(childRef, merged);
    return merged;
  }
  return mergeRefs(slotRef, childRef);
}

interface SlotProps<T extends Element = Element> {
  /** The single element the behavior props are merged onto. */
  children?: ReactNode;
  /** Resolved children from the trigger (`children ?? defaultContent`) — overrides the element's own children. */
  content?: ReactNode;
  /** Merged with the element's own ref. */
  ref?: Ref<T | null> | undefined;
}

type CreateElementWithProps = (type: ElementType, props: Record<string, unknown>) => ReactElement;

const createElementWithProps = createElement as CreateElementWithProps;

const EVENT_HANDLER_KEY = /^on[A-Z]/;

/**
 * ShinUI element merging engine for the `render` prop (clone-free).
 *
 * Merges behavior props onto a single element without adding a DOM wrapper:
 * refs are merged, event handlers run child-first (the slot handler is skipped
 * when the event's default is prevented), class names are joined with `cn`,
 * and `content` replaces the element's own children when provided. Explicit
 * child props otherwise always win over injected ones.
 *
 * This is the only place in the codebase allowed to construct derived
 * elements for composition — no `cloneElement` anywhere.
 */
export function Slot<T extends Element = Element>({
  children,
  content,
  ref: slotRef,
  ...slotProps
}: SlotProps<T> & Record<string, unknown>): ReactElement | null {
  if (!isValidElement(children)) {
    // Thenable elements (async Server Components) are passed through instead
    // of disappearing from the tree; other non-element children keep
    // returning null.
    return (children as { then?: unknown } | null)?.then
      ? (children as unknown as ReactElement)
      : null;
  }

  const childProps = children.props as Record<string, unknown>;
  const childRef = childProps.ref as Ref<Element | null> | undefined;
  const merged: Record<string, unknown> = { ...childProps };

  for (const key of Object.keys(slotProps)) {
    if (key === "className" || key === "ref") {
      continue;
    }

    const slotValue = slotProps[key];
    const childValue = childProps[key];

    if (childValue === undefined || childValue === null) {
      merged[key] = slotValue;
      continue;
    }

    if (
      EVENT_HANDLER_KEY.test(key) &&
      typeof slotValue === "function" &&
      typeof childValue === "function"
    ) {
      merged[key] = composeEventHandlers(
        childValue as (event: SyntheticEvent) => void,
        slotValue as (event: SyntheticEvent) => void,
      );
      continue;
    }

    if (
      (key === "aria-describedby" || key === "aria-errormessage") &&
      typeof slotValue === "string" &&
      typeof childValue === "string"
    ) {
      const uniqueIds = Array.from(
        new Set(`${childValue} ${slotValue}`.trim().split(/\s+/).filter(Boolean)),
      );
      merged[key] = describedBy(...uniqueIds);
      continue;
    }

    merged[key] = childValue;
  }

  if (slotProps.style !== undefined || childProps.style !== undefined) {
    const slotStyle =
      typeof slotProps.style === "object" && slotProps.style !== null
        ? (slotProps.style as Record<string, unknown>)
        : undefined;
    const childStyle =
      typeof childProps.style === "object" && childProps.style !== null
        ? (childProps.style as Record<string, unknown>)
        : undefined;
    if (slotStyle && childStyle) {
      merged.style = { ...slotStyle, ...childStyle };
    } else {
      merged.style = childProps.style ?? slotProps.style;
    }
  }

  if (slotProps.className !== undefined) {
    merged.className = cn(
      slotProps.className as string | undefined,
      childProps.className as string | undefined,
    );
  }

  if (slotRef != null && childRef != null) {
    merged.ref = getCachedMergedRef(
      slotRef as Ref<Element | null>,
      childRef as Ref<Element | null>,
    );
  } else if (slotRef !== undefined || childRef !== undefined) {
    merged.ref = slotRef ?? childRef;
  }

  if (content !== undefined) {
    merged.children = content;
  } else if (childProps.children !== undefined) {
    merged.children = childProps.children;
  }

  const childIsAnchor = typeof children.type === "string" && children.type === "a";
  if (childIsAnchor && (childProps.type === undefined || childProps.type === null)) {
    delete merged.type;
  }

  if (children.key !== null && children.key !== undefined) {
    merged.key = children.key;
  }

  return createElementWithProps(children.type as ElementType, merged);
}
