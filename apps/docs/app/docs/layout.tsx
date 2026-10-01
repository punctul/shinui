import { ScrollProgress } from "@punctul/core/scroll-progress";
import type { ReactNode } from "react";
import { Footer } from "@/components/layout/Footer";
import { Sidebar } from "@/components/layout/Sidebar";

export default function DocsLayout({ children }: { children: ReactNode }) {
  return (
    <>
      <ScrollProgress height={2} mode="css" />
      <div className="flex max-w-page mx-auto w-full min-h-[calc(100dvh-var(--shin-docs-navbar-height))]">
        <Sidebar />
        <div className="flex-1 min-w-0">
          {children}
          <Footer />
        </div>
      </div>
    </>
  );
}
