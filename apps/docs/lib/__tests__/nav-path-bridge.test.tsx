import { describe, expect, mock, test } from "bun:test";
import { act } from "react";
import { hydrateRoot } from "react-dom/client";
import { renderToString } from "react-dom/server";

(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;

let currentPathname = "/docs/components/button";
mock.module("next/navigation", () => ({
  usePathname: () => currentPathname,
}));

const { NavPathBridge } = await import("../../components/layout/NavPathBridge");
const { RECENT_DOCS_STORAGE_KEY } = await import("../recent-docs");

describe("NavPathBridge recent docs", () => {
  test("keeps stored history when hydrating a direct load", async () => {
    currentPathname = "/docs/components/button";
    // shinui-dogfood: allow test seeds localStorage to verify hydration keeps stored history
    window.localStorage.setItem(RECENT_DOCS_STORAGE_KEY, JSON.stringify(["/docs/components/card"]));

    const tree = (
      <NavPathBridge>
        <span>docs</span>
      </NavPathBridge>
    );
    const container = document.createElement("div");
    container.innerHTML = renderToString(tree);
    document.body.appendChild(container);

    let root: ReturnType<typeof hydrateRoot> | undefined;
    await act(async () => {
      root = hydrateRoot(container, tree);
    });
    await act(async () => {});
    await act(async () => {
      root?.unmount();
    });

    // shinui-dogfood: allow test reads localStorage to assert the stored history after hydration
    expect(JSON.parse(window.localStorage.getItem(RECENT_DOCS_STORAGE_KEY) ?? "[]")).toEqual([
      "/docs/components/button",
      "/docs/components/card",
    ]);
  });
});
