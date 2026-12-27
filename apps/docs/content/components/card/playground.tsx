"use client";

import { Badge } from "@punctul/core/badge";
import { Button } from "@punctul/core/button";
import {
  Card,
  CardAction,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardImage,
  CardTitle,
} from "@punctul/core/card";
import { Text } from "@punctul/core/typography";
import { SHIN_ICON_SIZES as ICONS } from "@punctul/tokens";
import { ArrowRight } from "lucide-react";
import { definePlayground } from "@/components/playground/define-playground";

const SAMPLE_COVER = "https://images.unsplash.com/photo-1497366754035-f200968a6e72?w=800";

interface CardPlaygroundProps {
  variant: "default" | "elevated" | "glass";
  interactive: boolean;
  density: "default" | "compact" | "ultra";
  orientation: "vertical" | "horizontal";
  title: string;
  description: string;
  content: string;
  showImage: boolean;
  ratio: "video" | "square" | "auto";
  showAction: boolean;
  hasFooter: boolean;
  footerAlign: "start" | "end" | "between";
}

export const Playground = definePlayground<CardPlaygroundProps>({
  component: "Card",
  controls: {
    variant: {
      options: ["default", "elevated", "glass"],
      default: "default",
    },
    interactive: {
      default: false,
    },
    density: {
      options: ["default", "compact", "ultra"],
      default: "default",
    },
    orientation: {
      options: ["vertical", "horizontal"],
      default: "vertical",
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
    showImage: {
      default: true,
    },
    ratio: {
      options: ["video", "square", "auto"],
      default: "video",
    },
    showAction: {
      default: true,
    },
    hasFooter: {
      default: true,
    },
    footerAlign: {
      options: ["start", "end", "between"],
      default: "start",
    },
  },
  snippet: (values) =>
    `<Card
  variant="${values.variant}"${values.interactive ? "\n  interactive" : ""}
  density="${values.density}"${values.orientation !== "vertical" ? `\n  orientation="${values.orientation}"` : ""}
>${values.showImage ? `\n  <CardImage src="/cover.jpg" alt="${values.title}"${values.ratio !== "video" ? `\n    ratio="${values.ratio}"` : ""}\n  />` : ""}
  <CardHeader>
    <CardTitle>${values.title}</CardTitle>
    <CardDescription>${values.description}</CardDescription>${values.showAction ? '\n    <CardAction>\n      <Badge variant="soft" color="accent">New</Badge>\n    </CardAction>' : ""}
  </CardHeader>
  <CardContent>
    <Text>${values.content}</Text>
  </CardContent>${
    values.hasFooter
      ? `\n  <CardFooter${values.footerAlign !== "start" ? ` align="${values.footerAlign}"` : ""}>\n    <Button variant="outline" density="compact" rightSlot={<ArrowRight size={14} />}>\n      View Metrics\n    </Button>\n    <Button variant="ghost" density="compact">Dismiss</Button>\n  </CardFooter>`
      : ""
  }
</Card>`,
  render: (values) => {
    return (
      <Card
        variant={values.variant}
        interactive={values.interactive || undefined}
        density={values.density}
        orientation={values.orientation}
      >
        {values.showImage && (
          <CardImage src={SAMPLE_COVER} alt={values.title} ratio={values.ratio} />
        )}
        <CardHeader>
          <CardTitle>{values.title}</CardTitle>
          <CardDescription>{values.description}</CardDescription>
          {values.showAction && (
            <CardAction>
              <Badge variant="soft" color="accent">
                New
              </Badge>
            </CardAction>
          )}
        </CardHeader>
        <CardContent>
          <Text>{values.content}</Text>
        </CardContent>
        {values.hasFooter && (
          <CardFooter align={values.footerAlign}>
            <Button variant="outline" density="compact" rightSlot={<ArrowRight size={ICONS.sm} />}>
              View Metrics
            </Button>
            <Button variant="ghost" density="compact">
              Dismiss
            </Button>
          </CardFooter>
        )}
      </Card>
    );
  },
});
