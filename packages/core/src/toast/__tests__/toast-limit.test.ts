import { expect, test } from "bun:test";
import { toast, toastStore } from "../toast-store";

test("a loading toast outlives ordinary ones when the limit trims", () => {
  const unregister = toastStore.registerToaster(Symbol(), 2);
  toast.clear();
  const id = toast.loading("Uploading");
  toast("one");
  toast("two");
  expect(toast.update(id, { title: "Upload failed" })).toBe(id);
  expect(toastStore.getSnapshot().map((item) => item.title)).toEqual(["two", "Upload failed"]);
  toast.clear();
  unregister();
});

test("loading toasts may exceed the limit; a limit of 0 still removes them", () => {
  const id = Symbol();
  const unregister = toastStore.registerToaster(id, 1);
  toast.clear();
  toast.loading("first");
  toast.loading("second");
  toast("done");
  expect(toastStore.getSnapshot().map((item) => item.title)).toEqual(["done", "second", "first"]);
  toastStore.setLimitFor(id, 0);
  expect(toastStore.getSnapshot()).toEqual([]);
  unregister();
});
