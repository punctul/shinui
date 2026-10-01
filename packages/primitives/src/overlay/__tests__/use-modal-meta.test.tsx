import { describe, expect, test } from "bun:test";
import { act, renderHook } from "@testing-library/react";
import { useModalMeta } from "../use-modal-meta";

describe("useModalMeta", () => {
  test("generates stable, prefixed ids and tracks title/description presence", () => {
    const { result } = renderHook(() => useModalMeta("dialog"));

    expect(result.current.contentId).toContain("shin-dialog-");
    expect(result.current.titleId).toContain("shin-dialog-title-");
    expect(result.current.descriptionId).toContain("shin-dialog-description-");
    expect(result.current.hasTitle).toBe(false);
    expect(result.current.hasDescription).toBe(false);

    act(() => {
      result.current.setHasTitle(true);
      result.current.setHasDescription(true);
    });

    expect(result.current.hasTitle).toBe(true);
    expect(result.current.hasDescription).toBe(true);
  });
});
