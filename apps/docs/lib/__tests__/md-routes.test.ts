import { describe, expect, test } from "bun:test";
import {
  dynamic as compDynamic,
  dynamicParams as compDynamicParams,
  GET as getComponentMd,
  generateStaticParams as getComponentStaticParams,
} from "../../app/md/components/[slug]/route";
import {
  GET as getHookMd,
  generateStaticParams as getHookStaticParams,
  dynamic as hookDynamic,
  dynamicParams as hookDynamicParams,
} from "../../app/md/hooks/[slug]/route";

describe("markdown doc routes", () => {
  test("are statically generated with dynamicParams disabled", () => {
    expect(compDynamic).toBe("force-static");
    expect(compDynamicParams).toBe(false);
    expect(hookDynamic).toBe("force-static");
    expect(hookDynamicParams).toBe(false);
    expect(getComponentStaticParams().length).toBeGreaterThan(0);
    expect(getHookStaticParams().length).toBeGreaterThan(0);
  });

  test("serve public cache headers for valid slugs and no-store for 404s", async () => {
    const okComp = await getComponentMd(new Request("https://shinui.dev/md/components/button"), {
      params: Promise.resolve({ slug: "button" }),
    });
    expect(okComp.status).toBe(200);
    expect(okComp.headers.get("Content-Type")).toContain("text/markdown");
    expect(okComp.headers.get("Cache-Control")).toContain("public");

    const missingComp = await getComponentMd(
      new Request("https://shinui.dev/md/components/no-such-component"),
      { params: Promise.resolve({ slug: "no-such-component" }) },
    );
    expect(missingComp.status).toBe(404);
    expect(missingComp.headers.get("Cache-Control")).toBe("no-store");

    const okHook = await getHookMd(new Request("https://shinui.dev/md/hooks/use-debounce"), {
      params: Promise.resolve({ slug: "use-debounce" }),
    });
    expect(okHook.status).toBe(200);
    expect(okHook.headers.get("Cache-Control")).toContain("public");

    const missingHook = await getHookMd(new Request("https://shinui.dev/md/hooks/no-such-hook"), {
      params: Promise.resolve({ slug: "no-such-hook" }),
    });
    expect(missingHook.status).toBe(404);
    expect(missingHook.headers.get("Cache-Control")).toBe("no-store");
  });
});
