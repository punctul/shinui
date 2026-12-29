import { existsSync } from "node:fs";
import { resolve } from "node:path";
import { GlobalWindow } from "happy-dom";

// Cross-package imports (bare specifiers such as `@punctul/shared/dom`) resolve
// through each workspace package's **dist** output via the package export map —
// Bun plugins do not intercept node_modules resolution, so source aliasing is
// not possible here. Build the packages first (`bun run build`) so tests exercise
// fresh artifacts.

// Force development React so `React.act` and dev warnings are available.
// Bun otherwise inherits an externally-set NODE_ENV=production from the shell,
// which loads React's production build where `act` is stripped.
process.env.NODE_ENV = "test";

// Warn early with an actionable message instead of a wall of module-not-found errors.
const missingWorkspaceDists = [
  "packages/shared/dist/index.js",
  "packages/tokens/dist/index.js",
  "packages/primitives/dist/index.js",
  "packages/core/dist/index.js",
  "packages/cli/dist/index.js",
].filter((relativePath) => !existsSync(resolve(import.meta.dirname, relativePath)));

if (missingWorkspaceDists.length > 0) {
  console.warn(
    "⚠️  ShinUI workspace packages are not built — run `bun run build` before tests.\n" +
      `   Missing: ${missingWorkspaceDists.join(", ")}\n`,
  );
}

// Initialize happy-dom environment
const window = new GlobalWindow({
  url: "http://localhost:3000",
  width: 1024,
  height: 768,
});

// HappyDOM nodes otherwise serialize 100+ MB of internal Symbol + React fiber
// graphs on every failing `expect()` poll inside `waitFor`.
const inspectCustom = Bun.inspect.custom;

Object.defineProperty(window.Node.prototype, inspectCustom, {
  configurable: true,
  value(this: {
    nodeType?: unknown;
    nodeName?: unknown;
    textContent?: string | null;
    tagName?: unknown;
    id?: unknown;
    getAttribute?: (name: string) => string | null;
  }) {
    if (typeof this.nodeType !== "number") return "[Node.prototype]";
    if (this.nodeType === 1) {
      const tag = typeof this.tagName === "string" ? this.tagName.toLowerCase() : "element";
      const id = typeof this.id === "string" && this.id ? `#${this.id}` : "";
      const role = typeof this.getAttribute === "function" ? this.getAttribute("role") : null;
      const testId =
        typeof this.getAttribute === "function" ? this.getAttribute("data-testid") : null;
      const attrs = [role ? `role="${role}"` : "", testId ? `data-testid="${testId}"` : ""]
        .filter(Boolean)
        .join(" ");
      return `<${tag}${id}${attrs ? ` ${attrs}` : ""} />`;
    }
    if (this.nodeType === 3) {
      return `#text(${JSON.stringify((this.textContent ?? "").slice(0, 40))})`;
    }
    if (this.nodeType === 9) return "[Document]";
    if (this.nodeType === 11) return "[DocumentFragment]";
    return `[Node ${String(this.nodeName ?? "unknown")}]`;
  },
});

Object.defineProperty(window.Event.prototype, inspectCustom, {
  configurable: true,
  value(this: { type?: unknown; constructor?: { name?: string } }) {
    if (typeof this.type !== "string") return "[Event.prototype]";
    return `[${this.constructor?.name ?? "Event"} type=${JSON.stringify(this.type)}]`;
  },
});

Object.defineProperty(Object.getPrototypeOf(window), inspectCustom, {
  configurable: true,
  value() {
    return "[Window]";
  },
});

// Register globals
Object.assign(globalThis, {
  window,
  document: window.document,
  navigator: window.navigator,
  HTMLElement: window.HTMLElement,
  Element: window.Element,
  Node: window.Node,
  HTMLInputElement: window.HTMLInputElement,
  Event: window.Event,
  CustomEvent: window.CustomEvent,
  KeyboardEvent: window.KeyboardEvent,
  MouseEvent: window.MouseEvent,
  PointerEvent: window.PointerEvent,
  DOMRect: window.DOMRect,
  FormData: window.FormData,
  getComputedStyle: window.getComputedStyle.bind(window),
  requestAnimationFrame: (cb: FrameRequestCallback) => setTimeout(() => cb(performance.now()), 16),
  cancelAnimationFrame: (id: number) => clearTimeout(id),
  MutationObserver: window.MutationObserver,
});

// Mock matchMedia
window.matchMedia =
  window.matchMedia ||
  ((query: string): MediaQueryList => {
    const matches = false;
    const listeners = new Set<(e: MediaQueryListEvent) => void>();

    return {
      get matches() {
        return matches;
      },
      media: query,
      onchange: null,
      addListener: (listener: (e: MediaQueryListEvent) => void) => listeners.add(listener),
      removeListener: (listener: (e: MediaQueryListEvent) => void) => listeners.delete(listener),
      addEventListener: (type: string, listener: EventListenerOrEventListenerObject) => {
        if (type === "change" && typeof listener === "function") {
          listeners.add(listener as (e: MediaQueryListEvent) => void);
        }
      },
      removeEventListener: (type: string, listener: EventListenerOrEventListenerObject) => {
        if (type === "change" && typeof listener === "function") {
          listeners.delete(listener as (e: MediaQueryListEvent) => void);
        }
      },
      dispatchEvent: (event: Event) => {
        for (const cb of listeners) {
          cb(event as MediaQueryListEvent);
        }
        return true;
      },
    } as unknown as MediaQueryList;
  });

// Mock ResizeObserver
class MockResizeObserver {
  private callback: ResizeObserverCallback;
  private timers = new Set<ReturnType<typeof setTimeout>>();
  constructor(callback: ResizeObserverCallback) {
    this.callback = callback;
  }
  observe(target: Element) {
    // Element-aware: use the target's real box when it has one, otherwise fall
    // back to a stable 200×100 so layout-dependent components still resolve.
    // Deterministic (no reliance on the browser's layout engine).
    const timer = setTimeout(() => {
      this.timers.delete(timer);
      const rect =
        typeof target.getBoundingClientRect === "function" ? target.getBoundingClientRect() : null;
      const width = rect && rect.width > 0 ? rect.width : 200;
      const height = rect && rect.height > 0 ? rect.height : 100;
      const left = rect?.left ?? 0;
      const top = rect?.top ?? 0;
      const entry: ResizeObserverEntry = {
        target,
        contentRect: {
          x: left,
          y: top,
          width,
          height,
          top,
          bottom: top + height,
          left,
          right: left + width,
          toJSON() {
            return this;
          },
        },
        borderBoxSize: [],
        contentBoxSize: [],
        devicePixelContentBoxSize: [],
      };
      this.callback([entry], this);
    }, 0);
    this.timers.add(timer);
  }
  unobserve() {
    for (const timer of this.timers) clearTimeout(timer);
    this.timers.clear();
  }
  disconnect() {
    for (const timer of this.timers) clearTimeout(timer);
    this.timers.clear();
  }
}

// Mock IntersectionObserver
class MockIntersectionObserver {
  private callback: IntersectionObserverCallback;
  private timers = new Set<ReturnType<typeof setTimeout>>();
  constructor(callback: IntersectionObserverCallback) {
    this.callback = callback;
  }
  observe(target: Element) {
    const timer = setTimeout(() => {
      this.timers.delete(timer);
      const entry: IntersectionObserverEntry = {
        target,
        isIntersecting: true,
        intersectionRatio: 1,
        time: Date.now(),
        boundingClientRect: target.getBoundingClientRect(),
        intersectionRect: target.getBoundingClientRect(),
        rootBounds: null,
      };
      this.callback([entry], this);
    }, 0);
    this.timers.add(timer);
  }
  unobserve() {
    for (const timer of this.timers) clearTimeout(timer);
    this.timers.clear();
  }
  disconnect() {
    for (const timer of this.timers) clearTimeout(timer);
    this.timers.clear();
  }
}

Object.assign(globalThis, {
  ResizeObserver: MockResizeObserver,
  IntersectionObserver: MockIntersectionObserver,
});

// Polyfill Popover API for HappyDOM testing
if (typeof HTMLElement !== "undefined") {
  if (!HTMLElement.prototype.showPopover) {
    HTMLElement.prototype.showPopover = function () {
      if (!this.hasAttribute("popover")) {
        throw new DOMException("Not a popover", "InvalidStateError");
      }
      this.setAttribute("data-popover-open", "");
      this.dispatchEvent(new Event("beforetoggle", { bubbles: false }));
      const openEvent = new Event("toggle", { bubbles: false }) as unknown as {
        newState?: string;
      };
      openEvent.newState = "open";
      this.dispatchEvent(openEvent as unknown as Event);
    };
  }
  if (!HTMLElement.prototype.hidePopover) {
    HTMLElement.prototype.hidePopover = function () {
      if (!this.hasAttribute("popover")) {
        throw new DOMException("Not a popover", "InvalidStateError");
      }
      this.removeAttribute("data-popover-open");
      this.dispatchEvent(new Event("beforetoggle", { bubbles: false }));
      const closeEvent = new Event("toggle", { bubbles: false }) as unknown as {
        newState?: string;
      };
      closeEvent.newState = "closed";
      this.dispatchEvent(closeEvent as unknown as Event);
    };
  }
  if (!HTMLElement.prototype.togglePopover) {
    HTMLElement.prototype.togglePopover = function (force?: boolean) {
      const isOpen = this.hasAttribute("data-popover-open");
      const shouldOpen = typeof force === "boolean" ? force : !isOpen;
      if (shouldOpen) {
        this.showPopover();
      } else {
        this.hidePopover();
      }
      return shouldOpen;
    };
  }
}

// Automatically cleanup DOM after each test
try {
  const { afterEach, afterAll } = await import("bun:test");
  const { cleanup } = await import("@testing-library/react");
  if (typeof afterEach === "function") {
    afterEach(() => {
      cleanup();
      // Sweep nodes appended directly to document.body outside React's render().
      window.document.body.replaceChildren();
    });
  }
  if (typeof afterAll === "function") {
    // Abort pending HappyDOM tasks without closing the shared singleton window
    // (preload `afterAll` runs between `--rerun-each` iterations).
    afterAll(async () => {
      await window.happyDOM.abort();
    });
  }
} catch {
  // outside test runner
}
