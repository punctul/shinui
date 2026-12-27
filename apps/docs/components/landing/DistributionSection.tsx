import { Badge } from "@punctul/core/badge";
import { Button } from "@punctul/core/button";
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from "@punctul/core/card";
import { CodeBlock } from "@punctul/core/codeblock";
import { InlineCode, Text } from "@punctul/core/typography";
import { SHIN_ICON_SIZES as ICONS } from "@punctul/tokens";
import { ArrowRight, Package, Terminal } from "lucide-react";
import { CLI_QUICKSTART, INSTALL_PACKAGES } from "@/content/snippets";

const PACKAGE_IMPORT_CODE = `import { Button } from "@punctul/core/button";`;

export function DistributionSection() {
  return (
    <div className="grid grid-cols-1 gap-lg lg:grid-cols-2">
      <Card className="h-full">
        <CardHeader>
          <div className="flex items-center justify-between gap-sm">
            <Badge variant="soft" density="compact" leftSlot={<Package size={ICONS.xs} />}>
              Package subpaths
            </Badge>
            <Text as="span" variant="caption">
              Recommended for product apps
            </Text>
          </div>
          <CardTitle>Stay on the upstream line</CardTitle>
        </CardHeader>
        <CardContent className="space-y-md">
          <Text variant="muted">
            Install the package, import only the subpaths you use, and let your bundler tree-shake
            the rest. Tokens and styles arrive as separate CSS entrypoints.
          </Text>
          <CodeBlock
            code={INSTALL_PACKAGES}
            language="bash"
            variant="terminal"
            filename="terminal"
          />
          <div className="flex flex-wrap items-center gap-sm">
            <Text as="p" variant="caption" className="grow">
              Packages are hosted on GitHub Packages and require a GitHub token with{" "}
              <InlineCode>read:packages</InlineCode> before installing.
            </Text>
            <Button
              href="/docs/getting-started#install"
              variant="ghost"
              density="compact"
              rightSlot={<ArrowRight size={ICONS.sm} />}
            >
              Setup steps
            </Button>
          </div>
          <CodeBlock
            code={PACKAGE_IMPORT_CODE}
            language="tsx"
            filename="button.tsx"
            className="mt-sm"
          />
        </CardContent>
        <CardFooter>
          <Button
            href="/docs/getting-started"
            variant="outline"
            density="compact"
            rightSlot={<ArrowRight size={ICONS.sm} />}
          >
            Install guide
          </Button>
        </CardFooter>
      </Card>

      <Card className="h-full">
        <CardHeader>
          <div className="flex items-center justify-between gap-sm">
            <Badge variant="outline" density="compact" leftSlot={<Terminal size={ICONS.xs} />}>
              CLI ejection
            </Badge>
            <Text as="span" variant="caption">
              Recommended for design systems
            </Text>
          </div>
          <CardTitle>Own the component source</CardTitle>
        </CardHeader>
        <CardContent className="space-y-md">
          <Text variant="muted">
            Eject the implementation, wire it to your local utilities, and customize without
            fighting a vendor API. <InlineCode>shinui diff</InlineCode> keeps upstream changes
            visible.
          </Text>
          <CodeBlock code={CLI_QUICKSTART} language="bash" variant="terminal" filename="terminal" />
        </CardContent>
        <CardFooter>
          <Button
            href="/docs/cli"
            variant="outline"
            density="compact"
            rightSlot={<ArrowRight size={ICONS.sm} />}
          >
            CLI &amp; distribution
          </Button>
        </CardFooter>
      </Card>
    </div>
  );
}
