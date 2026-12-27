import { describe, expect, test } from "bun:test";
import { OVERVIEW_GROUPS } from "../../content/nav";
import { isDocsRoute, SITE_NAV } from "../site";

function isActive(
  link: { href: string; match?: (pathname: string) => boolean },
  pathname: string,
): boolean {
  if (link.match) return link.match(pathname);
  const normalized =
    link.href.length > 1 && link.href.endsWith("/") ? link.href.slice(0, -1) : link.href;
  return pathname === normalized || pathname.startsWith(`${normalized}/`);
}

describe("docs route predicate", () => {
  test("matches known overview, component, and hook routes", () => {
    expect(isDocsRoute("/docs/components/button")).toBe(true);
    expect(isDocsRoute("/docs/hooks/use-form")).toBe(true);
    expect(isDocsRoute("/docs/getting-started")).toBe(true);
  });

  test("rejects unknown docs and non-docs routes", () => {
    expect(isDocsRoute("/docs/components/not-real")).toBe(false);
    expect(isDocsRoute("/nope")).toBe(false);
  });
});

describe("site nav matching", () => {
  test("every overview route matches at least one primary nav item", () => {
    for (const group of OVERVIEW_GROUPS) {
      for (const item of group.items) {
        expect(SITE_NAV.some((link) => isActive(link, item.href))).toBe(true);
      }
    }
  });

  test("theme-studio matches exactly the Docs item", () => {
    const matches = SITE_NAV.filter((link) => isActive(link, "/docs/theme-studio"));
    expect(matches.map((link) => link.label)).toEqual(["Docs"]);
  });
});
