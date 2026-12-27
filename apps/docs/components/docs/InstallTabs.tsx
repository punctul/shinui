"use client";

import { Card } from "@punctul/core/card";
import { CodeBlock } from "@punctul/core/codeblock";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@punctul/core/tabs";
import { ToggleGroup, ToggleGroupItem } from "@punctul/core/toggle-group";
import { Text } from "@punctul/core/typography";
import { useLocalStorage } from "@punctul/primitives/sensors";
import { useState } from "react";

const PACKAGE_MANAGERS = ["bun", "pnpm", "npm"] as const;

interface InstallTabsProps {
  cliEject: string;
  npmImport: string;
}

type PackageManager = "bun" | "pnpm" | "npm";
type InstallMode = "eject" | "subpath";

function parsePackageManager(raw: string): PackageManager {
  try {
    const parsed: unknown = JSON.parse(raw);
    if (parsed === "bun" || parsed === "pnpm" || parsed === "npm") return parsed;
  } catch {
    // Fallback for corrupted or non-JSON storage values.
  }
  return "bun";
}

const PKG_MANAGER_STORAGE_OPTIONS = {
  deserializer: parsePackageManager,
};

function getRequiredPackages(npmImport: string): string[] {
  const found = new Set<string>();
  for (const [specifier] of npmImport.matchAll(/@punctul\/[a-z0-9-]+/g)) {
    found.add(specifier);
  }
  return found.size > 0 ? [...found].sort() : ["@punctul/core", "@punctul/tokens"];
}

export function InstallTabs({ cliEject, npmImport }: InstallTabsProps) {
  const [pkgManager, setPkgManager] = useLocalStorage<PackageManager>(
    "shinui-pkg-manager",
    "bun",
    PKG_MANAGER_STORAGE_OPTIONS,
  );
  const [mode, setMode] = useState<InstallMode>("subpath");

  // Format CLI command based on package manager
  const getCliCommand = (pm: PackageManager, rawCli: string) => {
    const componentName = rawCli.replace(/^npx\s+shinui\s+add\s+/, "").trim();
    if (pm === "bun") {
      return `bunx shinui add ${componentName}`;
    }
    if (pm === "pnpm") {
      return `pnpm dlx shinui add ${componentName}`;
    }
    return `npx shinui add ${componentName}`;
  };

  const getSubpathInstallCommand = (pm: PackageManager) => {
    const packages = getRequiredPackages(npmImport).join(" ");
    if (pm === "bun") {
      return `bun add ${packages}`;
    }
    if (pm === "pnpm") {
      return `pnpm add ${packages}`;
    }
    return `npm install ${packages}`;
  };

  return (
    <Card className="mt-lg">
      <Tabs value={mode} onValueChange={(val) => setMode(val as InstallMode)} density="compact">
        <div className="flex flex-wrap items-center justify-between gap-sm px-lg py-sm">
          {/* Left: Mode Selection (Import vs Eject) */}
          <TabsList>
            <TabsTrigger value="subpath">Import package</TabsTrigger>
            <TabsTrigger value="eject">Eject source</TabsTrigger>
          </TabsList>

          {/* Right: Package Manager Switcher (bun / pnpm / npm) */}
          <ToggleGroup
            type="single"
            variant="soft"
            indicator="sliding"
            density="compact"
            value={pkgManager}
            onValueChange={(next) => {
              if (next) setPkgManager(next as PackageManager);
            }}
            aria-label="Package manager"
            className="lowercase"
          >
            {PACKAGE_MANAGERS.map((pm) => (
              <ToggleGroupItem key={pm} value={pm}>
                {pm}
              </ToggleGroupItem>
            ))}
          </ToggleGroup>
        </div>

        <div className="p-lg pt-sm">
          <TabsContent value="subpath">
            <Text variant="muted" className="mt-md mb-xs">
              1. Add the package with your package manager:
            </Text>
            <CodeBlock
              code={getSubpathInstallCommand(pkgManager)}
              language="bash"
              filename={`${pkgManager} terminal`}
              variant="terminal"
            />
            <Text variant="muted" className="mt-md mb-xs">
              2. Import from the package subpath:
            </Text>
            <CodeBlock code={npmImport} language="tsx" filename="component.tsx" variant="file" />
          </TabsContent>

          <TabsContent value="eject">
            <Text variant="muted" className="mt-md mb-xs">
              Copies the source into your project so you can edit it directly.
            </Text>
            <CodeBlock
              code={getCliCommand(pkgManager, cliEject)}
              language="bash"
              filename={`${pkgManager} terminal`}
              variant="terminal"
            />
          </TabsContent>
        </div>
      </Tabs>
    </Card>
  );
}
