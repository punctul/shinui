"use client";

import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@punctul/core/accordion";
import { Nav, NavLink } from "@punctul/core/nav";
import { useRef } from "react";
import type { TocItem } from "./toc-types";

interface MobileTableOfContentsProps {
  items: readonly TocItem[];
}

/**
 * Collapsible "On this page" section index for mobile and tablet viewports
 * below `xl` where the right sticky TOC pane is hidden. Backed by native
 * `<details>` and closes automatically when a section link is selected.
 */
export function MobileTableOfContents({ items }: MobileTableOfContentsProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  if (items.length <= 1) return null;

  const closeDisclosure = () => {
    const details = containerRef.current?.querySelector("details");
    if (details) details.open = false;
  };

  return (
    <div ref={containerRef} className="xl:hidden mb-xl">
      <Accordion density="compact">
        <AccordionItem value="toc">
          <AccordionTrigger>On this page</AccordionTrigger>
          <AccordionContent>
            <Nav aria-label="Page sections" size="sm">
              {items.map((item) => (
                <NavLink key={item.id} href={`#${item.id}`} onClick={closeDisclosure}>
                  {item.label}
                </NavLink>
              ))}
            </Nav>
          </AccordionContent>
        </AccordionItem>
      </Accordion>
    </div>
  );
}
