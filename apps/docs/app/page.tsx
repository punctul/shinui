import { Badge } from "@punctul/core/badge";
import { Button } from "@punctul/core/button";
import { ArrowRight, BookOpen, Gauge } from "lucide-react";
import type { Metadata } from "next";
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

export const metadata: Metadata = {
  title: "ShinUI — Server-first UI for data-dense React applications",
  description:
    "ShinUI is a React 19 UI system for data-dense products: RSC-safe components, 100k-row virtualization, zero-dependency charts, headless hooks, and two distribution models.",
};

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
              {SITE_STATS.chartFamilyCount} chart families. Static components ship 0 KB client
              JavaScript, virtualization keeps 100,000 rows responsive, and every chart is built
              in-house. No Radix, no TanStack, no chart runtime.
            </>
          }
          badges={
            <>
              <Badge density="compact">⚡ React 19 RSC</Badge>
              <Badge variant="outline" density="compact">
                Web Platform first
              </Badge>
              <Badge variant="outline" density="compact">
                Bun + TypeScript 7
              </Badge>
              <Badge variant="soft" density="compact">
                1 external positioning dependency
              </Badge>
            </>
          }
          actions={
            <>
              <Button
                href="/docs/getting-started"
                variant="solid"
                leftSlot={<BookOpen size={18} />}
                rightSlot={<ArrowRight size={16} />}
              >
                Start building
              </Button>
              <Button href="/docs/components" variant="outline">
                Browse {SITE_STATS.componentCount} components
              </Button>
              <Button href="/docs/benchmarks" variant="ghost" leftSlot={<Gauge size={18} />}>
                Run the benchmarks
              </Button>
            </>
          }
          headerClassName="py-3xl px-xl max-w-hero mx-auto"
        >
          <HeroPreview />

          <DocSection
            id="why"
            title="Engineered around four constraints"
            description="Server boundaries, native primitives, data UI, and source ownership are not add-ons. They are the reasons the library exists."
            className="max-w-shell mx-auto px-xl shin-scroll-reveal"
          >
            <PillarGrid />
          </DocSection>

          <DocSection
            id="catalog"
            title="A complete surface for data products"
            description="Dashboards need more than buttons and cards. ShinUI ships the interface, behavior, and visualization layers as separately importable pieces."
            className="max-w-shell mx-auto px-xl shin-scroll-reveal"
          >
            <EcosystemGrid />
          </DocSection>

          <DocSection
            id="live"
            title="The data UI, running in this page"
            description="A real 100,000-row virtual list and an interactive SVG chart. This is the only client island on the landing page."
            className="max-w-shell mx-auto px-xl shin-scroll-reveal"
          >
            <LiveDataDemo />
          </DocSection>

          <DocSection
            id="architecture"
            title="Server-first is an API boundary"
            description="Static presentation stays on the server; interaction lives in explicit client subpaths. The boundary is visible in the import path."
            className="max-w-shell mx-auto px-xl shin-scroll-reveal"
          >
            <ArchitectureSection />
          </DocSection>

          <DocSection
            id="distribution"
            title="Two ways to consume the same source"
            description="Stay on the upstream line with package subpaths, or eject the implementation and own it. Both models share the same tokens and component code."
            className="max-w-shell mx-auto px-xl shin-scroll-reveal"
          >
            <DistributionSection />
          </DocSection>

          <DocSection
            id="proof"
            title="Measured, not asserted"
            description="The data UI is part of the library, and the numbers come from the generated documentation registry."
            className="max-w-shell mx-auto px-xl shin-scroll-reveal"
          >
            <ProofSection />
          </DocSection>

          <DocSection
            id="contract"
            title="Accessibility and theming are part of the contract"
            description="A component is not finished when it looks right. It needs a keyboard path, a semantic fallback, and tokens that survive dark mode."
            className="max-w-shell mx-auto px-xl shin-scroll-reveal"
          >
            <TrustSection />
          </DocSection>

          <DocSection
            id="comparison"
            title="Where ShinUI fits"
            description="A focused system for React 19 data products — not a universal UI suite. The tradeoffs are deliberate."
            className="max-w-shell mx-auto px-xl shin-scroll-reveal"
          >
            <LandingComparison />
          </DocSection>

          <DocSection
            id="faq"
            title="Questions worth answering before adoption"
            description="Compatibility, RSC boundaries, styling, data UI, and maintenance."
            className="max-w-shell mx-auto px-xl shin-scroll-reveal"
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
