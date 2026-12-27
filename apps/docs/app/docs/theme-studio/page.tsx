import { DocSection } from "@/components/docs/DocSection";
import { DocsPageShell } from "@/components/docs/DocsPageShell";
import { OverviewPage } from "@/components/docs/OverviewPage";
import type { TocItem } from "@/components/docs/toc-types";
import { buildPageMetadata } from "@/lib/doc-metadata";
import { ThemeStudio } from "./ThemeStudio";

export const metadata = buildPageMetadata({
  title: "OKLCH theme studio — ShinUI",
  description:
    "Tune brand hue, chroma, radius, and density against live ShinUI components and export copy-ready tokens.css.",
  path: "/docs/theme-studio",
});

const THEME_STUDIO_TOC: readonly TocItem[] = [
  { id: "overview", label: "Overview" },
  { id: "studio", label: "Theme studio" },
];

export default function ThemeStudioPage() {
  return (
    <DocsPageShell toc={THEME_STUDIO_TOC}>
      <OverviewPage
        eyebrow="Theming"
        title="OKLCH theme studio"
        breadcrumb="Theme studio"
        breadcrumbHref="/docs"
        description={
          <>
            Tune the brand hue, chroma, radius, and density against live ShinUI components, then
            export copy-ready <strong>tokens.css</strong> overrides.
          </>
        }
      >
        <DocSection
          id="studio"
          title="Live tuning"
          description="The preview updates CSS custom properties only — no component re-render or JS theming runtime."
        >
          <ThemeStudio />
        </DocSection>
      </OverviewPage>
    </DocsPageShell>
  );
}
