import { describe, expect, test } from "bun:test";
import { createFormErrorStore } from "../form-error-store";

describe("createFormErrorStore", () => {
  test("merges error layers with server > instance > local precedence", () => {
    const store = createFormErrorStore();
    store.setLocal("email", "local");
    store.setLayer("instance", { email: "instance" });
    store.setLayer("server", { email: "server" });

    expect(store.getError("email")).toBe("server");
    expect(store.getError("missing")).toBeUndefined();
  });

  test("keeps the aggregate snapshot stable until a layer changes", () => {
    const store = createFormErrorStore();
    store.setLocal("email", "invalid");

    const first = store.getSnapshot();
    expect(store.getSnapshot()).toBe(first);
    expect(first).toEqual({ email: "invalid" });

    store.setLocal("name", "required");
    const second = store.getSnapshot();
    expect(second).not.toBe(first);
    expect(second).toEqual({ email: "invalid", name: "required" });
  });

  test("notifies only the changed field plus aggregate subscribers", () => {
    const store = createFormErrorStore();
    let emailCalls = 0;
    let nameCalls = 0;
    let allCalls = 0;

    const unsubEmail = store.subscribeField("email", () => {
      emailCalls += 1;
    });
    const unsubName = store.subscribeField("name", () => {
      nameCalls += 1;
    });
    const unsubAll = store.subscribeAll(() => {
      allCalls += 1;
    });

    store.setLocal("email", "bad");
    expect(emailCalls).toBe(1);
    expect(nameCalls).toBe(0);
    expect(allCalls).toBe(1);

    store.clearLocal("email");
    expect(emailCalls).toBe(2);
    expect(allCalls).toBe(2);

    unsubEmail();
    unsubName();
    unsubAll();
    store.setLocal("email", "ignored");
    expect(emailCalls).toBe(2);
    expect(allCalls).toBe(2);
  });

  test("replaceLocal removes stale keys", () => {
    const store = createFormErrorStore();
    store.replaceLocal({ email: "bad", name: "required" });
    expect(store.getSnapshot()).toEqual({ email: "bad", name: "required" });

    store.replaceLocal({ email: "still bad" });
    expect(store.getSnapshot()).toEqual({ email: "still bad" });
  });

  test("setLayer replaces external layers and notifies removed keys", () => {
    const store = createFormErrorStore();
    let calls = 0;
    store.subscribeField("email", () => {
      calls += 1;
    });

    store.setLayer("server", { email: "server error" });
    expect(store.getError("email")).toBe("server error");
    expect(calls).toBe(1);

    store.setLayer("server", {});
    expect(store.getError("email")).toBeUndefined();
    expect(calls).toBe(2);
  });

  test("clearAll clears every layer and notifies each affected field once", () => {
    const store = createFormErrorStore();
    store.setLocal("email", "local");
    store.setLayer("instance", { email: "instance", name: "required" });
    store.setLayer("server", { role: "invalid" });

    let emailCalls = 0;
    store.subscribeField("email", () => {
      emailCalls += 1;
    });

    store.clearAll();
    expect(store.getSnapshot()).toEqual({});
    expect(emailCalls).toBe(1);
  });

  test("no-ops when values are unchanged", () => {
    const store = createFormErrorStore();
    store.setLocal("email", "bad");
    const snapshot = store.getSnapshot();

    store.setLocal("email", "bad");
    store.clearLocal("missing");
    store.setLayer("server", {});
    store.replaceLocal({ email: "bad" });

    expect(store.getSnapshot()).toBe(snapshot);
  });
});
