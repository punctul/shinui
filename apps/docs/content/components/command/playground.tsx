"use client";

import {
  Command,
  type CommandDataItem,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
  CommandShortcut,
} from "@punctul/core/command";
import { Gauge, PlusCircle, Settings, Webhook } from "lucide-react";
import { definePlayground } from "@/components/playground/define-playground";

interface CommandPlaygroundProps {
  density: "compact" | "default" | "ultra";
  placeholder: string;
  showShortcuts: boolean;
  disabledItem: boolean;
  virtualized: boolean;
}

const ITEM_CONTENT_CLASS = "inline-flex items-center gap-sm";

const VIRTUALIZED_ITEMS: CommandDataItem[] = Array.from({ length: 1000 }, (_, index) => ({
  id: `frame-${index}`,
  value: `Frame ${String(index + 1).padStart(4, "0")}`,
  group: index < 250 ? "Frames" : index < 500 ? "Layers" : index < 750 ? "Components" : "Other",
  shortcut: index % 10 === 0 ? `⌘${index / 10}` : undefined,
  onSelect: () => {},
}));

export const Playground = definePlayground<CommandPlaygroundProps>({
  component: "Command",
  controls: {
    density: {
      options: ["compact", "default", "ultra"],
      default: "compact",
      description: "Item spacing and typography scale",
    },
    placeholder: {
      demo: true,
      default: "Search docs or type a command...",
      description: "Input search placeholder",
    },
    showShortcuts: {
      default: true,
      description: "Render keyboard shortcut badges",
    },
    disabledItem: {
      default: false,
      description: "Disable one of the command items",
    },
    virtualized: {
      default: false,
      description: "Render 1,000 data-driven results with virtualization",
    },
  },
  snippet: (values) => `<Command density="${values.density}"${
    values.virtualized ? " items={frames}" : ""
  }>
  <CommandInput placeholder="${values.placeholder}" />
  <CommandList${values.virtualized ? " virtualized itemHeight={36}" : ""}>
    <CommandEmpty>No results found.</CommandEmpty>${
      values.virtualized
        ? ""
        : `
    <CommandGroup heading="Quick Actions">
      <CommandItem onSelect={() => handleAction("new")}>
        <PlusCircle size={15} />
        <span>Create New Project</span>${values.showShortcuts ? "\n        <CommandShortcut>⌘N</CommandShortcut>" : ""}
      </CommandItem>
      <CommandItem${values.disabledItem ? " disabled" : ""} onSelect={() => handleAction("settings")}>
        <Settings size={15} />
        <span>System Settings</span>${values.showShortcuts ? "\n        <CommandShortcut>⌘S</CommandShortcut>" : ""}
      </CommandItem>
    </CommandGroup>
    <CommandGroup heading="Navigation">
      <CommandItem onSelect={() => handleAction("benchmarks")}>
        <Gauge size={15} />
        <span>Live benchmarks</span>${values.showShortcuts ? "\n        <CommandShortcut>⌘B</CommandShortcut>" : ""}
      </CommandItem>
    </CommandGroup>`
    }
  </CommandList>
</Command>`,
  render: (values) =>
    values.virtualized ? (
      <Command density={values.density} items={VIRTUALIZED_ITEMS}>
        <CommandInput placeholder={values.placeholder} />
        <CommandList virtualized itemHeight={36}>
          <CommandEmpty>No results found.</CommandEmpty>
        </CommandList>
      </Command>
    ) : (
      <Command density={values.density}>
        <CommandInput placeholder={values.placeholder} />
        <CommandList>
          <CommandEmpty>No results found.</CommandEmpty>
          <CommandGroup heading="Quick Actions">
            <CommandItem onSelect={() => alert("Create new project")}>
              <span className={ITEM_CONTENT_CLASS}>
                <PlusCircle size={15} aria-hidden="true" />
                <span>Create New Project</span>
              </span>
              {values.showShortcuts && <CommandShortcut>⌘N</CommandShortcut>}
            </CommandItem>
            <CommandItem disabled={values.disabledItem} onSelect={() => alert("System settings")}>
              <span className={ITEM_CONTENT_CLASS}>
                <Settings size={15} aria-hidden="true" />
                <span>System Settings</span>
              </span>
              {values.showShortcuts && <CommandShortcut>⌘S</CommandShortcut>}
            </CommandItem>
          </CommandGroup>
          <CommandGroup heading="Navigation">
            <CommandItem onSelect={() => alert("Open Live benchmarks")}>
              <span className={ITEM_CONTENT_CLASS}>
                <Gauge size={15} aria-hidden="true" />
                <span>Live benchmarks</span>
              </span>
              {values.showShortcuts && <CommandShortcut>⌘B</CommandShortcut>}
            </CommandItem>
            <CommandItem onSelect={() => alert("Open Hooks Catalog")}>
              <span className={ITEM_CONTENT_CLASS}>
                <Webhook size={15} aria-hidden="true" />
                <span>Hooks Catalog</span>
              </span>
              {values.showShortcuts && <CommandShortcut>⌘H</CommandShortcut>}
            </CommandItem>
          </CommandGroup>
        </CommandList>
      </Command>
    ),
});
