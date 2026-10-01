import type { DocItem } from "../../types";

export const doc = {
  slug: "avatar",
  title: "Avatar",
  description:
    "User avatar component with automatic image fallback to initials or placeholder icon, status indicators, and grouped overlapping stack.",
  rsc: true,
  npmImport: 'import { Avatar, AvatarGroup } from "@punctul/core/avatar";',
  props: [
    {
      component: "Avatar",
      name: "src",
      type: "string",
      description: "Image URL for the avatar",
    },
    {
      component: "Avatar",
      name: "alt",
      type: "string",
      description: "Accessibility text alternative for image",
    },
    {
      component: "Avatar",
      name: "fallback",
      type: "ReactNode",
      description: "Fallback text or initials displayed when image fails to load",
    },
    {
      component: "Avatar",
      name: "size",
      type: "'sm' | 'md' | 'lg' | 'xl'",
      defaultValue: "'md'",
      description: "Diameter dimension scale",
    },
    {
      component: "Avatar",
      name: "status",
      type: "'online' | 'offline' | 'busy' | 'away'",
      description: "Optional colored presence indicator dot",
    },
    {
      component: "Avatar",
      name: "color",
      type: "ShinColorProp",
      description:
        "Semantic intent token (primary, accent, success, etc.) or custom CSS color for initials fallback background tint and text (0 KB inline styles for tokens)",
    },
    {
      component: "AvatarGroup",
      name: "max",
      type: "number",
      description: "Maximum avatars visible before truncating into a '+N' counter bubble",
    },
    {
      component: "AvatarGroup",
      name: "spacing",
      type: "'tight' | 'normal'",
      defaultValue: "'normal'",
      description: "Negative overlap spacing between stacked avatars",
    },
    {
      component: "AvatarGroup",
      name: "size",
      type: "'sm' | 'md' | 'lg' | 'xl'",
      description: "Default avatar size inherited by group members and the '+N' overflow bubble",
    },
  ],
} satisfies DocItem;
