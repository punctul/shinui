import type { ReactNode } from "react";
import { MobileTableOfContents } from "./MobileTableOfContents";
import { TableOfContents } from "./TableOfContents";
import type { TocItem } from "./toc-types";

interface DocsPageShellProps {
  toc: readonly TocItem[];
  children: ReactNode;
}

/**
 * Page-level docs grid. The TOC lives with the page (not the persistent docs
 * layout) so its items are known on the server and survive client navigation
 * without scanning the DOM.
 */
export function DocsPageShell({ toc, children }: DocsPageShellProps) {
  return (
    <div className="flex w-full">
      <main
        id="main-content"
        tabIndex={-1}
        className="shin-docs-measure-root flex-1 min-w-0 py-2xl px-xl md:px-3xl max-w-content mx-auto"
      >
        <MobileTableOfContents items={toc} />
        {children}
      </main>
      <TableOfContents items={toc} />
    </div>
  );
}
