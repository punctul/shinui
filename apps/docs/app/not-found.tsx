import { Button } from "@punctul/core/button";
import { EmptyState, EmptyStateActions, EmptyStateIcon } from "@punctul/core/empty-state";
import { Heading, Text } from "@punctul/core/typography";
import type { Metadata } from "next";
import { Footer } from "@/components/layout/Footer";

export const metadata: Metadata = {
  title: "Page Not Found — ShinUI",
};

export default function NotFound() {
  return (
    <>
      <main
        id="main-content"
        tabIndex={-1}
        className="flex items-center justify-center px-xl py-3xl min-h-[60dvh]"
      >
        <EmptyState variant="ghost" className="max-w-lead">
          <EmptyStateIcon>
            <Text as="span" variant="semibold">
              404
            </Text>
          </EmptyStateIcon>
          <Heading level={1} size="display" className="mb-sm">
            This page went off-grid
          </Heading>
          <Text variant="lead" pretty className="max-w-lead mb-xl">
            The documentation page you are looking for does not exist or was moved. Try the docs
            home, the component catalog, or the live benchmarks.
          </Text>
          <EmptyStateActions className="gap-sm flex-wrap justify-center">
            <Button href="/docs" variant="solid">
              Docs home
            </Button>
            <Button href="/docs/components" variant="outline">
              Browse components
            </Button>
            <Button href="/docs/benchmarks" variant="ghost">
              Benchmarks
            </Button>
          </EmptyStateActions>
        </EmptyState>
      </main>
      <Footer />
    </>
  );
}
