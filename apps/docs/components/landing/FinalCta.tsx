import { Badge } from "@punctul/core/badge";
import { Button } from "@punctul/core/button";
import { Card, CardContent } from "@punctul/core/card";
import { CodeBlock } from "@punctul/core/codeblock";
import { Heading, Text } from "@punctul/core/typography";
import { ArrowRight, BookOpen, Gauge } from "lucide-react";
import { INSTALL_PACKAGES } from "@/content/snippets";
import { SHINUI_VERSION } from "@/lib/site";

const QUICK_START = `${INSTALL_PACKAGES}
# or eject the source
bunx shinui init && bunx shinui add button`;

export function FinalCta() {
  return (
    <Card variant="elevated" className="overflow-hidden">
      <CardContent className="grid gap-xl lg:grid-cols-[1.1fr_0.9fr] lg:items-center">
        <div className="space-y-md">
          <div className="flex flex-wrap items-center gap-sm">
            <Badge variant="soft" density="compact">
              {SHINUI_VERSION}
            </Badge>
            <Badge variant="outline" density="compact">
              MIT licensed
            </Badge>
          </div>
          <Heading level={2} size="h2">
            Start with one component. Keep the parts that earn their weight.
          </Heading>
          <Text variant="muted">
            ShinUI is intentionally small at the edges: one subpath, one token file, one component
            at a time. The docs show both the package path and the source-ejection path.
          </Text>
          <div className="flex flex-wrap gap-sm">
            <Button
              href="/docs/getting-started"
              variant="solid"
              leftSlot={<BookOpen size={16} />}
              rightSlot={<ArrowRight size={16} />}
            >
              Start building
            </Button>
            <Button href="/docs/benchmarks" variant="outline" leftSlot={<Gauge size={16} />}>
              See the benchmarks
            </Button>
          </div>
        </div>
        <CodeBlock
          code={QUICK_START}
          language="bash"
          variant="terminal"
          filename="terminal"
          density="compact"
        />
      </CardContent>
    </Card>
  );
}
