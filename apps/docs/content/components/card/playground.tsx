"use client";

import { Button } from "@punctul/core/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@punctul/core/card";
import { Text } from "@punctul/core/typography";
import { ArrowRight } from "lucide-react";
import { definePlayground } from "@/components/playground/define-playground";

interface CardPlaygroundProps {
  variant: "default" | "elevated" | "glass" | "interactive";
  interactive: boolean;
  density: "default" | "compact" | "ultra";
  title: string;
  description: string;
  content: string;
  hasFooter: boolean;
}

export const Playground = definePlayground<CardPlaygroundProps>({
  component: "Card",
  controls: {
    variant: {
      options: ["default", "elevated", "glass", "interactive"],
      default: "default",
    },
    interactive: {
      default: false,
    },
    density: {
      options: ["default", "compact", "ultra"],
      default: "default",
    },
    title: {
      default: "Project Performance",
    },
    description: {
      default: "Weekly cluster analytics and resource usage",
    },
    content: {
      default: "High-performance interface styled with OKLCH surface tokens.",
    },
    hasFooter: {
      default: true,
    },
  },
  snippet: (values) =>
    `<Card variant="${values.variant}"${values.interactive ? " interactive" : ""} density="${values.density}">\n  <CardHeader>\n    <CardTitle>${values.title}</CardTitle>\n    <CardDescription>${values.description}</CardDescription>\n  </CardHeader>\n  <CardContent>\n    <Text>${values.content}</Text>\n  </CardContent>${
      values.hasFooter
        ? '\n  <CardFooter>\n    <Button variant="outline" density="compact">View Metrics</Button>\n  </CardFooter>'
        : ""
    }\n</Card>`,
  render: (values) => {
    return (
      <Card
        variant={values.variant}
        interactive={values.interactive || undefined}
        density={values.density}
      >
        <CardHeader>
          <CardTitle>{values.title}</CardTitle>
          <CardDescription>{values.description}</CardDescription>
        </CardHeader>
        <CardContent>
          <Text>{values.content}</Text>
        </CardContent>
        {values.hasFooter && (
          <CardFooter>
            <Button variant="outline" density="compact" rightSlot={<ArrowRight size={14} />}>
              View Metrics
            </Button>
          </CardFooter>
        )}
      </Card>
    );
  },
});
