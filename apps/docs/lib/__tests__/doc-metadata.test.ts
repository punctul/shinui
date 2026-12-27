import { describe, expect, test } from "bun:test";
import { buildPageMetadata } from "../doc-metadata";

const OG_IMAGE_URL = "/icons/icon-512x512.png";

describe("buildPageMetadata", () => {
  test("builds canonical, Open Graph, and Twitter metadata for a guide page", () => {
    const metadata = buildPageMetadata({
      title: "Getting started — ShinUI",
      description: "d",
      path: "/docs/getting-started",
    });

    expect(metadata).toMatchObject({
      title: "Getting started — ShinUI",
      description: "d",
      alternates: { canonical: "/docs/getting-started" },
      openGraph: {
        type: "website",
        siteName: "ShinUI",
        title: "Getting started — ShinUI",
        description: "d",
        url: "/docs/getting-started",
        images: [{ url: OG_IMAGE_URL, width: 512, height: 512, alt: "ShinUI" }],
      },
      twitter: {
        card: "summary",
        title: "Getting started — ShinUI",
        description: "d",
        images: [OG_IMAGE_URL],
      },
    });
  });

  test("uses / as the home canonical and social URL", () => {
    const metadata = buildPageMetadata({
      title: "ShinUI — Server-first UI for data-dense React applications",
      description: "ShinUI home",
      path: "/",
    });

    expect(metadata).toMatchObject({
      alternates: { canonical: "/" },
      openGraph: { url: "/" },
    });
  });
});
