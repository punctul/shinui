"use client";

import {
  Breadcrumb,
  BreadcrumbEllipsis,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from "@punctul/core/breadcrumb";
import { SHIN_ICON_SIZES as ICONS } from "@punctul/tokens";
import { Home } from "lucide-react";
import { definePlayground } from "@/components/playground/define-playground";

interface BreadcrumbPlaygroundProps {
  separator: string;
  showHomeIcon: boolean;
  showEllipsis: boolean;
  itemCount: "2" | "3" | "4";
}

export const Playground = definePlayground<BreadcrumbPlaygroundProps>({
  component: "Breadcrumb",
  controls: {
    separator: {
      options: ["/", ">", "-", "•"],
      default: "/",
      description: "Visual separator between items",
    },
    itemCount: {
      options: ["2", "3", "4"],
      default: "3",
      description: "Number of hierarchy levels to display",
    },
    showHomeIcon: {
      default: true,
      description: "Display home icon on the root link",
    },
    showEllipsis: {
      default: false,
      description: "Collapse intermediate trail items with an ellipsis",
    },
  },
  snippet: (values) => {
    const sep =
      values.separator !== "/"
        ? `\n    <BreadcrumbSeparator>${values.separator}</BreadcrumbSeparator>`
        : "\n    <BreadcrumbSeparator />";
    return `<Breadcrumb>
  <BreadcrumbList>
    <BreadcrumbItem>
      <BreadcrumbLink href="/">${values.showHomeIcon ? "\n        <Home size={14} />" : ""}
        <span>Home</span>
      </BreadcrumbLink>
    </BreadcrumbItem>${values.showEllipsis ? `\n    <BreadcrumbSeparator />\n    <BreadcrumbItem>\n      <BreadcrumbEllipsis />\n    </BreadcrumbItem>` : ""}${sep}
    <BreadcrumbItem>
      <BreadcrumbLink href="/docs/components/button">Docs</BreadcrumbLink>
    </BreadcrumbItem>${values.itemCount !== "2" ? `${sep}\n    <BreadcrumbItem>\n      <BreadcrumbLink href="/docs/components/accordion">Components</BreadcrumbLink>\n    </BreadcrumbItem>` : ""}${values.itemCount === "4" ? `${sep}\n    <BreadcrumbItem>\n      <BreadcrumbPage>Breadcrumb</BreadcrumbPage>\n    </BreadcrumbItem>` : `${sep}\n    <BreadcrumbItem>\n      <BreadcrumbPage>Current</BreadcrumbPage>\n    </BreadcrumbItem>`}
  </BreadcrumbList>
</Breadcrumb>`;
  },
  render: (values) => {
    const sepNode =
      values.separator === "/" ? (
        <BreadcrumbSeparator />
      ) : (
        <BreadcrumbSeparator>{values.separator}</BreadcrumbSeparator>
      );
    return (
      <Breadcrumb>
        <BreadcrumbList>
          <BreadcrumbItem>
            <BreadcrumbLink href="/" className="inline-flex items-center gap-xs">
              {values.showHomeIcon && <Home size={ICONS.sm} aria-hidden="true" />}
              <span>Home</span>
            </BreadcrumbLink>
          </BreadcrumbItem>

          {values.showEllipsis && (
            <>
              {sepNode}
              <BreadcrumbItem>
                <BreadcrumbEllipsis />
              </BreadcrumbItem>
            </>
          )}

          {sepNode}
          <BreadcrumbItem>
            <BreadcrumbLink href="/docs/components/button">Docs</BreadcrumbLink>
          </BreadcrumbItem>

          {values.itemCount !== "2" && (
            <>
              {sepNode}
              <BreadcrumbItem>
                <BreadcrumbLink href="/docs/components/accordion">Components</BreadcrumbLink>
              </BreadcrumbItem>
            </>
          )}

          {sepNode}
          <BreadcrumbItem>
            <BreadcrumbPage>{values.itemCount === "4" ? "Breadcrumb" : "Current"}</BreadcrumbPage>
          </BreadcrumbItem>
        </BreadcrumbList>
      </Breadcrumb>
    );
  },
});
