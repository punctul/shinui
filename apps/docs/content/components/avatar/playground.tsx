"use client";

import { Avatar } from "@punctul/core/avatar";
import { definePlayground } from "@/components/playground/define-playground";

const SAMPLE_PHOTO = "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=160";

interface AvatarPlaygroundProps {
  size: "sm" | "md" | "lg" | "xl";
  color: "default" | "primary" | "secondary" | "accent" | "success" | "warning" | "danger";
  status: "online" | "busy" | "away" | "offline" | "none";
  showImage: boolean;
  fallback: string;
  alt: string;
}

export const Playground = definePlayground<AvatarPlaygroundProps>({
  component: "Avatar",
  controls: {
    size: {
      options: ["sm", "md", "lg", "xl"],
      default: "md",
    },
    color: {
      kind: "color",
      options: ["default", "primary", "secondary", "accent", "success", "warning", "danger"],
      default: "default",
      description: "Intent tint for fallback initials and background",
    },
    status: {
      demo: true,
      options: ["online", "busy", "away", "offline", "none"],
      default: "online",
    },
    showImage: {
      default: false,
    },
    fallback: {
      default: "SU",
    },
    alt: {
      default: "Sarah Connor",
    },
  },
  snippet: (values) => `<Avatar
  size="${values.size}"${values.color !== "default" ? `\n  color="${values.color}"` : ""}${values.showImage ? "\n  src={SAMPLE_PHOTO}" : ""}
  fallback="${values.fallback}"
  alt="${values.alt}"${values.status !== "none" ? `\n  status="${values.status}"` : ""}
/>`,
  render: (values) => {
    const statusVal =
      values.status === "none"
        ? undefined
        : (values.status as "online" | "busy" | "away" | "offline");

    return (
      <Avatar
        size={values.size}
        color={values.color === "default" ? undefined : values.color}
        {...(statusVal ? { status: statusVal } : {})}
        {...(values.showImage ? { src: SAMPLE_PHOTO } : {})}
        fallback={values.fallback}
        alt={values.alt}
      />
    );
  },
});
