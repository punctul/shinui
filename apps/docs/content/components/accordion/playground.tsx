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
    `<Accordion type="${values.type}" density="${values.density}">\n  <AccordionItem value="faq-1">\n    <AccordionTrigger>Does ShinUI use a third-party disclosure library?</AccordionTrigger>\n    <AccordionContent>\n      No. ShinUI uses native HTML <details> elements and a shared name attribute.\n    </AccordionContent>\n  </AccordionItem>\n  <AccordionItem value="faq-2">\n    <AccordionTrigger>How does accordion expansion animate?</AccordionTrigger>\n    <AccordionContent>\n      With CSS Grid (0fr -> 1fr) and no client JavaScript.\n    </AccordionContent>\n  </AccordionItem>\n</Accordion>`,
  render: (values) => {
    return (
      <Accordion type={values.type} density={values.density}>
        <AccordionItem value="faq-1">
          <AccordionTrigger>Does ShinUI use a third-party disclosure library?</AccordionTrigger>
          <AccordionContent>
            No. ShinUI uses native HTML &lt;details&gt; elements with a shared name attribute.
          </AccordionContent>
        </AccordionItem>
        <AccordionItem value="faq-2">
          <AccordionTrigger>How does accordion expansion animate?</AccordionTrigger>
          <AccordionContent>
            With CSS Grid (grid-template-rows: 0fr -&gt; 1fr) on HTML5 &lt;details
            name=&quot;...&quot;&gt;, with no client JavaScript.
          </AccordionContent>
        </AccordionItem>
      </Accordion>
    );
  },
});
