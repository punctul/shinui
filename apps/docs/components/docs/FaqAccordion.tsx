import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@punctul/core/accordion";
import { Text } from "@punctul/core/typography";
import type { FaqItem } from "@/content/faq";

export interface FaqAccordionProps {
  items: readonly FaqItem[];
  idPrefix?: string | undefined;
}

/**
 * Native <details name="..."> FAQ list. Fully server-rendered: expansion,
 * keyboard support, and animation are handled by the platform and CSS.
 */
export function FaqAccordion({ items, idPrefix = "faq" }: FaqAccordionProps) {
  return (
    <Accordion type="single">
      {items.map((item, index) => (
        <AccordionItem key={item.question} value={`${idPrefix}-${index}`}>
          <AccordionTrigger>{item.question}</AccordionTrigger>
          <AccordionContent>
            <Text as="p" variant="muted">
              {item.answer}
            </Text>
          </AccordionContent>
        </AccordionItem>
      ))}
    </Accordion>
  );
}
