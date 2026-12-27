import { Badge } from "@punctul/core/badge";
import { Button } from "@punctul/core/button";
import { Card, CardContent, CardHeader, CardTitle } from "@punctul/core/card";
import { Text } from "@punctul/core/typography";
import { SHIN_ICON_SIZES as ICONS } from "@punctul/tokens";
import { ArrowRight } from "lucide-react";
import { COMPARISON_ROWS, FIT_CARDS } from "@/content/comparison";
import { ComparisonTable } from "../docs/ComparisonTable";

export function LandingComparison() {
  return (
    <div className="space-y-lg">
      <ComparisonTable rows={COMPARISON_ROWS.slice(0, 5)} />
      <div className="grid grid-cols-1 gap-lg md:grid-cols-2">
        {FIT_CARDS.map((card) => (
          <Card key={card.title}>
            <CardHeader>
              <Badge
                variant={card.tone === "positive" ? "soft" : "outline"}
                density="compact"
                className="w-fit"
              >
                {card.title}
              </Badge>
              <CardTitle>{card.heading}</CardTitle>
            </CardHeader>
            <CardContent>
              <Text variant="muted">{card.body}</Text>
            </CardContent>
          </Card>
        ))}
      </div>
      <div>
        <Button
          href="/docs/comparison"
          variant="ghost"
          density="compact"
          rightSlot={<ArrowRight size={ICONS.sm} />}
        >
          Read the full comparison
        </Button>
      </div>
    </div>
  );
}
