import { describe, expect, test } from "bun:test";
import { addRecentDoc, MAX_RECENT_DOCS, parseRecentDocs } from "../recent-docs";

describe("recent docs state", () => {
  test("deduplicates, moves to the front, and caps the list", () => {
    const previous = ["/docs/components/button", "/docs/components/card", "/docs/hooks/use-hotkey"];
    expect(addRecentDoc(previous, "/docs/components/card")).toEqual([
      "/docs/components/card",
      "/docs/components/button",
      "/docs/hooks/use-hotkey",
    ]);

    const full = Array.from({ length: MAX_RECENT_DOCS }, (_, index) => `/docs/${index}`);
    const next = addRecentDoc(full, "/docs/new");
    expect(next).toHaveLength(MAX_RECENT_DOCS);
    expect(next[0]).toBe("/docs/new");
    expect(next).not.toContain(`/docs/${MAX_RECENT_DOCS - 1}`);
  });

  test("tolerates malformed storage values", () => {
    expect(parseRecentDocs("not json")).toEqual([]);
    expect(parseRecentDocs('{"a":1}')).toEqual([]);
    expect(parseRecentDocs('["/docs", 3, null, "/docs/components/button"]')).toEqual([
      "/docs",
      "/docs/components/button",
    ]);
  });
});
