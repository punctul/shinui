import { Nav } from "@punctul/core/nav";
import { ScrollArea } from "@punctul/core/scroll-area";
import { Separator } from "@punctul/core/separator";
import { DocsMobileNavDrawer } from "./DocsMobileNavDrawer";
import { DocsNavTree } from "./DocsNavTree";
import { SidebarActiveScroller } from "./SidebarActiveScroller";

export function Sidebar() {
  return (
    <>
      <aside
        aria-label="Documentation navigation"
        className="shin-docs-sticky-pane hidden md:flex w-70 shrink-0"
      >
        <SidebarActiveScroller />
        <Nav
          aria-label="Documentation"
          variant="pill"
          size="md"
          className="h-full min-w-0 flex-1 pl-lg py-xl"
        >
          <ScrollArea className="h-full">
            <DocsNavTree />
          </ScrollArea>
        </Nav>
        <Separator orientation="vertical" />
      </aside>

      <DocsMobileNavDrawer />
    </>
  );
}
