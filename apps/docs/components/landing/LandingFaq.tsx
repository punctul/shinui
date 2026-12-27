import { Badge } from "@punctul/core/badge";
import { Button } from "@punctul/core/button";
import { Heading, Text } from "@punctul/core/typography";
import { SHIN_ICON_SIZES as ICONS } from "@punctul/tokens";
import { ArrowRight } from "lucide-react";
import { LANDING_FAQ_ITEMS } from "@/content/faq";
import { FaqAccordion } from "../docs/FaqAccordion";

export function LandingFaq() {
  return (
    <div className="grid grid-cols-1 gap-xl lg:grid-cols-[0.7fr_1.3fr] lg:items-start">
      <div className="space-y-sm">
        <Badge variant="soft" density="compact">
          FAQ
        </Badge>
        <Heading level={3} size="h3">
          Short answers to common adoption questions
        </Heading>
        <Text variant="muted">
          The full FAQ covers compatibility, RSC boundaries, theming, data UI, and maintenance.
        </Text>
        <Button
          href="/docs/faq"
          variant="outline"
          density="compact"
          rightSlot={<ArrowRight size={ICONS.sm} />}
        >
          Read the full FAQ
        </Button>
      </div>
      <FaqAccordion items={LANDING_FAQ_ITEMS} idPrefix="landing-faq" />
    </div>
  );
}
