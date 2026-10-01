import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@punctul/core/accordion";
import { Nav, NavLink } from "@punctul/core/nav";
import type { TocItem } from "./toc-types";

export interface MobileTableOfContentsProps {
  items: readonly TocItem[];
}

/**
 * Collapsible "On this page" section index for mobile and tablet viewports
 * below `xl` where the right sticky TOC pane is hidden. Pure Server Component
 * backed by native `<details>`.
 */
export function MobileTableOfContents({ items }: MobileTableOfContentsProps) {
  if (items.length <= 1) return null;

  return (
    <Accordion density="compact" className="xl:hidden mb-xl">
      <AccordionItem value="toc">
        <AccordionTrigger>On this page</AccordionTrigger>
        <AccordionContent>
          <Nav aria-label="Page sections" size="sm">
            {items.map((item) => (
              <NavLink key={item.id} href={`#${item.id}`}>
                {item.label}
              </NavLink>
            ))}
          </Nav>
        </AccordionContent>
      </AccordionItem>
    </Accordion>
  );
}
