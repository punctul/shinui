import { expect, test } from "bun:test";
import { renderHook } from "@testing-library/react";
import { useLocalStorage } from "../use-local-storage";

test("an inline deserializer does not change the value identity", () => {
  window.localStorage.setItem("identity", '{"a":1}');
  const { result, rerender } = renderHook(() =>
    useLocalStorage("identity", { a: 0 }, { deserializer: (raw) => JSON.parse(raw) }),
  );
  const first = result.current[0];
  rerender();
  expect(result.current[0]).toBe(first);
  window.localStorage.removeItem("identity");
});
