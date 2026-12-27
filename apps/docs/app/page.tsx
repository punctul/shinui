import { Badge } from "@punctul/core/badge";
import { Button } from "@punctul/core/button";
import { SHIN_ICON_SIZES as ICONS } from "@punctul/tokens";
import { ArrowRight, BookOpen, Zap } from "lucide-react";
import { DocSection } from "@/components/docs/DocSection";
import { OverviewPage } from "@/components/docs/OverviewPage";
import { ArchitectureSection } from "@/components/landing/ArchitectureSection";
import { DistributionSection } from "@/components/landing/DistributionSection";
import { EcosystemGrid } from "@/components/landing/EcosystemGrid";
import { FinalCta } from "@/components/landing/FinalCta";
import { HeroPreview } from "@/components/landing/HeroPreview";
import { LandingComparison } from "@/components/landing/LandingComparison";
import { LandingFaq } from "@/components/landing/LandingFaq";
import { LiveDataDemo } from "@/components/landing/LiveDataDemo";
import { PillarGrid } from "@/components/landing/PillarGrid";
import { ProofSection } from "@/components/landing/ProofSection";
import { TrustSection } from "@/components/landing/TrustSection";
import { Footer } from "@/components/layout/Footer";
import { SITE_STATS } from "@/content/site-stats";
import { buildPageMetadata } from "@/lib/doc-metadata";

export const metadata = buildPageMetadata({
  title: "ShinUI — Server-first UI for data-dense React applications",
  description:
    "ShinUI is a React 19 UI system for data-dense products: RSC-safe components, virtualized data UI for 100,000+ rows, headless hooks, in-house SVG/Canvas charts, and two distribution models.",
  path: "/",
});

const LANDING_SECTION = "max-w-shell mx-auto px-xl shin-scroll-reveal";
const LANDING_BAND = `${LANDING_SECTION} shin-docs-band`;

export default function HomePage() {
  return (
    <>
      <main id="main-content" tabIndex={-1}>
        <OverviewPage
          align="center"
          title={
            <>
              Server-first UI for <br />
              data-dense React applications
            </>
          }
          description={
            <>
              {SITE_STATS.componentCount} components, {SITE_STATS.hookCount} headless hooks, and{" "}
              {SITE_STATS.chartFamilyCount} chart families. RSC-safe components add 0 KB component
              JavaScript when rendered on the server, virtualization keeps 100,000-row lists
              responsive, and SVG/Canvas charts run without a chart runtime.
            </>
          }
          badges={
            <>
              <Badge density="compact" leftSlot={<Zap size={ICONS.xs} aria-hidden="true" />}>
                React 19 RSC
              </Badge>
              <Badge variant="outline" density="compact">
                Web platform first
              </Badge>
              <Badge variant="outline" density="compact">
                Bun + TypeScript 7
              </Badge>
              <Badge variant="soft" density="compact">
                @floating-ui/dom positioning
              </Badge>
            </>
          }
          actions={
            <>
              <Button
                href="/docs/getting-started"
                variant="solid"
                leftSlot={<BookOpen size={ICONS.lg} />}
                rightSlot={<ArrowRight size={ICONS.md} />}
              >
                Start building
              </Button>
              <Button href="/docs/components" variant="outline">
                Browse {SITE_STATS.componentCount} components
              </Button>
            </>
          }
          headerClassName="py-3xl px-xl max-w-hero mx-auto"
        >
          <HeroPreview />

          <DocSection
            id="why"
            title="Built on four principles"
            description="Server boundaries, native primitives, data UI, and source ownership are not add-ons. They are the reasons the library exists."
            className={LANDING_SECTION}
          >
            <PillarGrid />
          </DocSection>

          <DocSection
            id="catalog"
            title="The layers a data product needs"
            description="Dashboards need more than buttons and cards. ShinUI ships the interface, behavior, and visualization layers as separately importable pieces."
            className={LANDING_SECTION}
          >
            <EcosystemGrid />
          </DocSection>

          <DocSection
            id="live"
            title="The data UI, running on this page"
            description="A real 100,000-row virtual list and an interactive SVG chart — the only client island on the landing page."
            className={LANDING_BAND}
          >
            <LiveDataDemo />
          </DocSection>

          <DocSection
            id="architecture"
            title="Server by default is an import boundary"
            description="Static presentation stays on the server; interaction lives in explicit client subpaths. The boundary is visible in the import path."
            className={LANDING_SECTION}
          >
            <ArchitectureSection />
          </DocSection>

          <DocSection
            id="distribution"
            title="Use packages, or own the source"
            description="Stay on the upstream line with package subpaths, or eject the implementation and own it. Both models share the same tokens and component code."
            className={LANDING_SECTION}
          >
            <DistributionSection />
          </DocSection>

          <DocSection
            id="proof"
            title="Measured, not asserted"
            description="The data UI is part of the library. Component counts come from the documentation registry; benchmark figures come from the stress suite below."
            className={LANDING_BAND}
          >
            <ProofSection />
          </DocSection>

          <DocSection
            id="contract"
            title="Accessibility and theming are part of the contract"
            description="A component is not finished when it looks right. It needs a keyboard path, a semantic fallback, and tokens that survive dark mode."
            className={LANDING_SECTION}
          >
            <TrustSection />
          </DocSection>

          <DocSection
            id="comparison"
            title="Where ShinUI fits"
            description="A focused system for React 19 data products — not a universal UI suite. The tradeoffs are deliberate."
            className={LANDING_SECTION}
          >
            <LandingComparison />
          </DocSection>

          <DocSection
            id="faq"
            title="Questions before you adopt"
            description="Compatibility, RSC boundaries, styling, data UI, and maintenance."
            className={LANDING_SECTION}
          >
            <LandingFaq />
          </DocSection>

          <section aria-label="Get started with ShinUI" className="max-w-shell mx-auto px-xl mt-xl">
            <FinalCta />
          </section>
        </OverviewPage>
      </main>
      <Footer />
    </>
  );
}
