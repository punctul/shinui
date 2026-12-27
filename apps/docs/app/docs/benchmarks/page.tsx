import { DocSection } from "@/components/docs/DocSection";
import { DocsPageShell } from "@/components/docs/DocsPageShell";
import { OverviewPage } from "@/components/docs/OverviewPage";
import type { TocItem } from "@/components/docs/toc-types";
import { buildPageMetadata } from "@/lib/doc-metadata";
import { BenchmarkStressSuite } from "./BenchmarkStressSuite";

export const metadata = buildPageMetadata({
  title: "Benchmarks — ShinUI",
  description:
    "Live ShinUI performance benchmarks: 100,000-item virtual list, virtual data table, and SVG micro-charts.",
  path: "/docs/benchmarks",
});

const BENCHMARKS_TOC: readonly TocItem[] = [
  { id: "overview", label: "Overview" },
  { id: "stress-suite", label: "Live stress suite" },
];

export default function BenchmarksPage() {
  return (
    <DocsPageShell toc={BENCHMARKS_TOC}>
      <OverviewPage
        eyebrow="Performance suite"
        title="Live performance & stress benchmarks"
        breadcrumb="Benchmarks"
        breadcrumbHref="/docs"
        description={
          <>
            Real-world load testing: <strong>100,000 log entries</strong>,{" "}
            <strong>5,000-row virtual table</strong> with row sparklines, and{" "}
            <strong>SVG micro-charts</strong> built on an in-house chart engine.
          </>
        }
      >
        <DocSection
          id="stress-suite"
          title="Live stress suite"
          description="All three scenarios render live in your browser — switch tabs to feel the difference."
        >
          <BenchmarkStressSuite />
        </DocSection>
      </OverviewPage>
    </DocsPageShell>
  );
}
