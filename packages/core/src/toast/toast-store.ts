"use client";

import type { ReactNode } from "react";
import type {
  ToastItem,
  ToastMessages,
  ToastOptions,
  ToastUpdate,
  ToastVariant,
  ToastVariantInput,
} from "./types";

type Listener = () => void;

const DEFAULT_LIMIT = 6;
const DEFAULT_DURATION = 4000;

/** `error` is a public alias of `danger`; the store only keeps canonical values. */
function normalizeVariant(variant: ToastVariantInput | undefined): ToastVariant {
  if (variant === "error") return "danger";
  return variant ?? "default";
}

function resolveMessage<T>(message: ReactNode | ((value: T) => ReactNode), value: T): ReactNode {
  return typeof message === "function" ? (message as (value: T) => ReactNode)(value) : message;
}

/** A mounted `<Toaster>`, owning rendering and the live toast `limit` while it is the active one. */
interface RegisteredToaster {
  id: symbol;
  limit: number;
}

/**
 * Over the limit, evicts the oldest first. Loading toasts and the newest one stay, so a
 * result is never lost; `limit` 0 still removes everything.
 */
function trimToLimit(toasts: ToastItem[], limit: number) {
  const evictable = limit === 0 ? toasts : toasts.slice(1).filter((item) => !item.loading);
  const excess = Math.max(0, toasts.length - limit);
  const overflow = evictable.toReversed().slice(0, excess);
  return { kept: toasts.filter((item) => !overflow.includes(item)), overflow };
}

class ToastStore {
  private toasts: ToastItem[] = [];
  private listeners = new Set<Listener>();
  private limit = DEFAULT_LIMIT;
  private toasters: RegisteredToaster[] = [];

  subscribe = (listener: Listener) => {
    this.listeners.add(listener);
    return () => {
      this.listeners.delete(listener);
    };
  };

  getSnapshot = (): ToastItem[] => {
    return this.toasts;
  };

  /**
   * Identity of the `<Toaster>` that owns rendering. The store is a singleton,
   * so mounting a second Toaster (e.g. a page-level one alongside the app-level
   * one) would otherwise paint every toast twice.
   */
  getActiveToaster = (): symbol | null => {
    return this.toasters[this.toasters.length - 1]?.id ?? null;
  };

  /**
   * Registers a mounted Toaster with its initial limit. The most recently
   * registered one wins: it owns rendering *and* the live `limit`. Unregistering
   * hands both back to the previous owner (or the default), so a page-level
   * Toaster cannot leak its cap to the app-level one after it unmounts.
   */
  registerToaster(id: symbol, limit = DEFAULT_LIMIT): () => void {
    this.toasters.push({ id, limit });
    this.syncLimit();
    this.notify();
    return () => {
      const index = this.toasters.findIndex((entry) => entry.id === id);
      if (index < 0) return;
      this.toasters.splice(index, 1);
      this.syncLimit();
      this.notify();
    };
  }

  /** Updates one Toaster's limit; only the active (last registered) one is applied. */
  setLimitFor(id: symbol, limit: number): void {
    const entry = this.toasters.find((candidate) => candidate.id === id);
    if (!entry || entry.limit === limit) return;
    entry.limit = limit;
    this.syncLimit();
  }

  private notify() {
    for (const listener of this.listeners) {
      listener();
    }
  }

  private syncLimit(): void {
    const active = this.toasters[this.toasters.length - 1];
    this.applyLimit(active ? active.limit : DEFAULT_LIMIT);
  }

  /** Caps the live toast count; trims the oldest overflow immediately. */
  private applyLimit(limit: number): void {
    const safeLimit = Number.isFinite(limit) ? Math.max(0, Math.trunc(limit)) : DEFAULT_LIMIT;
    if (safeLimit === this.limit) return;
    this.limit = safeLimit;
    if (this.toasts.length > safeLimit) {
      const { kept, overflow } = trimToLimit(this.toasts, safeLimit);
      this.toasts = kept;
      this.notify();
      for (const item of overflow) {
        item.onDismiss?.(item.id);
      }
    }
  }

  add(title: ReactNode, options: ToastOptions = {}): string {
    const id = options.id || `shin-toast-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
    // Never accumulate toast closures in the module singleton during SSR.
    if (typeof window === "undefined") return id;
    const newToast: ToastItem = {
      ...options,
      id,
      title,
      variant: normalizeVariant(options.variant),
      createdAt: Date.now(),
      revision: 0,
      duration: options.duration ?? DEFAULT_DURATION,
      dismissible: options.dismissible ?? true,
    };

    // Re-using an id replaces the existing card and moves it to the front.
    // Detach the replaced card and run its dismiss callback before the new
    // toast is live, so a callback calling `toast.dismiss(id)` cannot remove
    // the replacement that shares its id.
    const replaced = this.toasts.find((t) => t.id === id);
    if (replaced) {
      this.toasts = this.toasts.filter((t) => t.id !== id);
    }
    try {
      replaced?.onDismiss?.(replaced.id);
    } finally {
      // Re-read after callbacks: they may have added or dismissed other toasts.
      const current = this.toasts.filter((t) => t.id !== id);
      const next = [newToast, ...current];
      const { kept, overflow } = trimToLimit(next, this.limit);
      this.toasts = kept;
      this.notify();

      // Trimmed cards must still fire their dismissal callback.
      for (const item of overflow) {
        item.onDismiss?.(item.id);
      }
    }

    return id;
  }

  /** Merges a patch into a live toast. A new `duration` restarts its countdown. */
  update(id: string, patch: ToastUpdate): string | undefined {
    let found = false;
    this.toasts = this.toasts.map((current) => {
      if (current.id !== id) return current;
      found = true;
      const next: ToastItem = { ...current, ...patch, revision: current.revision + 1 };
      next.variant = normalizeVariant(patch.variant ?? current.variant);
      if (patch.duration !== undefined) next.createdAt = Date.now();
      return next;
    });
    if (found) this.notify();
    return found ? id : undefined;
  }

  /** Removes one toast (`id`) or every toast; `auto` marks a countdown expiry. */
  dismiss(id?: string, auto = false) {
    const removed = id ? this.toasts.filter((t) => t.id === id) : this.toasts;
    if (!removed.length) return;

    this.toasts = id ? this.toasts.filter((t) => t.id !== id) : [];
    this.notify();

    for (const item of removed) {
      item.onDismiss?.(item.id);
      if (auto) item.onAutoClose?.(item.id);
    }
  }
}

export const toastStore = new ToastStore();

/** Stable auto-close callback for the Toaster's countdown timer. */
export const autoCloseToast = (id: string) => toastStore.dismiss(id, true);

/**
 * Global Toast Dispatcher API.
 */
export function toast(title: ReactNode, options?: ToastOptions) {
  return toastStore.add(title, options);
}

toast.success = (title: ReactNode, options?: Omit<ToastOptions, "variant">) => {
  return toastStore.add(title, { ...options, variant: "success" });
};

toast.error = (title: ReactNode, options?: Omit<ToastOptions, "variant">) => {
  return toastStore.add(title, { ...options, variant: "danger" });
};

toast.warning = (title: ReactNode, options?: Omit<ToastOptions, "variant">) => {
  return toastStore.add(title, { ...options, variant: "warning" });
};

toast.info = (title: ReactNode, options?: Omit<ToastOptions, "variant">) => {
  return toastStore.add(title, { ...options, variant: "info" });
};

/**
 * Sticky spinner toast that waits for a follow-up `toast.update` / `toast.promise`.
 */
toast.loading = (title: ReactNode, options?: Omit<ToastOptions, "variant" | "duration">) => {
  return toastStore.add(title, {
    ...options,
    loading: true,
    duration: Number.POSITIVE_INFINITY,
  });
};

/** Merges a patch into a live toast (no-op when the id is gone). */
toast.update = (id: string, patch: ToastUpdate) => {
  return toastStore.update(id, patch);
};

/**
 * Loading → success/error toast driven by a promise. Returns the original
 * promise (rejections still propagate to the caller).
 */
toast.promise = <T>(
  promise: Promise<T> | (() => Promise<T>),
  messages: ToastMessages<T>,
  options?: ToastOptions,
): Promise<T> => {
  const id = toast.loading(messages.loading, options);
  // Resolve on a microtask so a factory that throws synchronously still settles
  // the loading toast instead of leaving it stuck forever.
  const input = Promise.resolve().then(() => (typeof promise === "function" ? promise() : promise));
  const settle = (title: ReactNode, variant: ToastVariant): void => {
    toastStore.update(id, {
      ...options,
      title,
      variant,
      loading: false,
      duration: options?.duration ?? DEFAULT_DURATION,
    });
  };

  return input.then(
    (value) => {
      settle(resolveMessage(messages.success, value), "success");
      return value;
    },
    (error: unknown) => {
      settle(resolveMessage(messages.error, error), "danger");
      throw error;
    },
  );
};

toast.dismiss = (id?: string) => {
  toastStore.dismiss(id);
};

toast.clear = () => {
  toastStore.dismiss();
};
