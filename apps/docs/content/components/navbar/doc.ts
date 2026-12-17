import type { DocItem } from "../../types";

export const doc = {
  slug: "navbar",
  title: "Navbar",
  description:
    "Sticky top bar with token-driven surfaces, a centered content rail, and rAF-throttled scroll-hide behaviour. Compose brand, navigation, and actions inside NavbarInner.",
  rsc: false,
  npmImport: 'import { Navbar, NavbarInner } from "@punctul/core/navbar";',
  props: [
    {
      component: "Navbar",
      name: "variant",
      type: "'solid' | 'blur' | 'transparent' | 'ghost'",
      defaultValue: "'solid'",
      description: "Surface treatment; ghost keeps only layout and behavior",
    },
    {
      component: "Navbar",
      name: "hideOnScroll",
      type: "boolean",
      defaultValue: "true",
      description: "Hide when scrolling down, reveal when scrolling up",
    },
    {
      component: "Navbar",
      name: "hideThreshold",
      type: "number",
      defaultValue: "120",
      description: "Scroll depth (px) that must be exceeded before hiding",
    },
    {
      component: "Navbar",
      name: "children",
      type: "ReactNode",
      required: true,
      description: "Brand, navigation, and actions composed by the consumer",
    },
  ],
} satisfies DocItem;
