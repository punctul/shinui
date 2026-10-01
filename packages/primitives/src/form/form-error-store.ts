export type FormErrorLayer = Record<string, string>;

export interface FormErrorStore {
  /** Merged error for a single field (server > instance > local precedence). */
  getError: (name: string) => string | undefined;
  /** Stable aggregate snapshot for consumers that need the whole map. */
  getSnapshot: () => Record<string, string>;
  setLocal: (name: string, message: string) => void;
  clearLocal: (name: string) => void;
  /** Replace the local layer (schema results), clearing removed keys. */
  replaceLocal: (errors: FormErrorLayer) => void;
  /** Replace an external layer (`server` from props, `instance` from useForm). */
  setLayer: (layer: "server" | "instance", errors: FormErrorLayer) => void;
  /** Subscribe to a single field's error changes. */
  subscribeField: (name: string, listener: () => void) => () => void;
  /** Subscribe to any error change (aggregate consumers). */
  subscribeAll: (listener: () => void) => () => void;
  clearAll: () => void;
}

/**
 * External (non-React-state) error store with per-field subscriptions.
 *
 * Keeping errors out of React state and notifying per field means a change to
 * one field's error only re-renders that field — not the whole form — while the
 * aggregate snapshot stays referentially stable for `useSyncExternalStore`.
 */
export function createFormErrorStore(): FormErrorStore {
  const layers = {
    local: new Map<string, string>(),
    instance: new Map<string, string>(),
    server: new Map<string, string>(),
  };
  const fieldListeners = new Map<string, Set<() => void>>();
  const allListeners = new Set<() => void>();
  let snapshot: Record<string, string> | null = null;

  const getError = (name: string): string | undefined =>
    layers.server.get(name) ?? layers.instance.get(name) ?? layers.local.get(name);

  const invalidate = () => {
    snapshot = null;
  };

  const notifyKeys = (keys: Iterable<string>) => {
    const seen = new Set<string>();
    for (const key of keys) {
      if (seen.has(key)) continue;
      seen.add(key);
      const listeners = fieldListeners.get(key);
      if (listeners) {
        for (const listener of listeners) listener();
      }
    }
    for (const listener of allListeners) listener();
  };

  const replaceLayer = (target: Map<string, string>, next: FormErrorLayer) => {
    const changed = new Set<string>();
    for (const key of target.keys()) {
      if (!Object.hasOwn(next, key)) changed.add(key);
    }
    for (const [key, value] of Object.entries(next)) {
      if (target.get(key) !== value) changed.add(key);
    }
    if (changed.size === 0) return;
    target.clear();
    for (const [key, value] of Object.entries(next)) target.set(key, value);
    invalidate();
    notifyKeys(changed);
  };

  const setLocal = (name: string, message: string) => {
    if (layers.local.get(name) === message) return;
    layers.local.set(name, message);
    invalidate();
    notifyKeys([name]);
  };

  const clearLocal = (name: string) => {
    if (!layers.local.has(name)) return;
    layers.local.delete(name);
    invalidate();
    notifyKeys([name]);
  };

  const setLayer = (layer: "server" | "instance", errors: FormErrorLayer) => {
    replaceLayer(layers[layer], errors);
  };

  const getSnapshot = (): Record<string, string> => {
    if (snapshot) return snapshot;
    const out: Record<string, string> = {};
    for (const [key, value] of layers.local) out[key] = value;
    for (const [key, value] of layers.instance) out[key] = value;
    for (const [key, value] of layers.server) out[key] = value;
    snapshot = out;
    return out;
  };

  const subscribeField = (name: string, listener: () => void): (() => void) => {
    let listeners = fieldListeners.get(name);
    if (!listeners) {
      listeners = new Set();
      fieldListeners.set(name, listeners);
    }
    listeners.add(listener);
    return () => {
      listeners?.delete(listener);
      if (listeners && listeners.size === 0) fieldListeners.delete(name);
    };
  };

  const subscribeAll = (listener: () => void): (() => void) => {
    allListeners.add(listener);
    return () => {
      allListeners.delete(listener);
    };
  };

  const clearAll = () => {
    const changed = new Set<string>([
      ...layers.local.keys(),
      ...layers.instance.keys(),
      ...layers.server.keys(),
    ]);
    layers.local.clear();
    layers.instance.clear();
    layers.server.clear();
    invalidate();
    if (changed.size > 0) notifyKeys(changed);
  };

  return {
    getError,
    getSnapshot,
    setLocal,
    clearLocal,
    replaceLocal: (errors: FormErrorLayer) => replaceLayer(layers.local, errors),
    setLayer,
    subscribeField,
    subscribeAll,
    clearAll,
  };
}
