"use client";

import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@punctul/core/accordion";
import { definePlayground } from "@/components/playground/define-playground";

interface AccordionPlaygroundProps {
  type: "single" | "multiple";
  density: "compact" | "default" | "ultra";
}

export const Playground = definePlayground<AccordionPlaygroundProps>({
  component: "Accordion",
  controls: {
    type: {
      options: ["single", "multiple"],
      default: "single",
    },
    density: {
      options: ["compact", "default", "ultra"],
      default: "default",
    },
  },
  snippet: (values) =>
    `<Accordion type="${values.type}" density="${values.density}">\n  <AccordionItem value="faq-1">\n    <AccordionTrigger>Does ShinUI depend on Radix Primitives?</AccordionTrigger>\n    <AccordionContent>\n      No. ShinUI micro-primitives are built web platform first.\n    </AccordionContent>\n  </AccordionItem>\n  <AccordionItem value="faq-2">\n    <AccordionTrigger>How does accordion expansion animate?</AccordionTrigger>\n    <AccordionContent>\n      Entirely via CSS Grid (0fr -> 1fr) with 0 KB JS.\n    </AccordionContent>\n  </AccordionItem>\n</Accordion>`,
  render: (values) => {
    return (
      <Accordion type={values.type} density={values.density}>
        <AccordionItem value="faq-1">
          <AccordionTrigger>Does ShinUI depend on Radix Primitives?</AccordionTrigger>
          <AccordionContent>
            No. ShinUI micro-primitives are built web platform first with zero runtime bloat and
            only a single mathematical dependency: @floating-ui/dom.
          </AccordionContent>
        </AccordionItem>
        <AccordionItem value="faq-2">
          <AccordionTrigger>How does accordion expansion animate?</AccordionTrigger>
          <AccordionContent>
            Entirely via CSS Grid (grid-template-rows: 0fr -&gt; 1fr) and HTML5 &lt;details
            name=&quot;...&quot;&gt;, shipping 0 KB JavaScript to the client.
          </AccordionContent>
        </AccordionItem>
      </Accordion>
    );
  },
});
