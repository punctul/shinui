import type { DocItem } from "../../types";

export const doc = {
  slug: "nav",
  title: "Nav",
  description:
    "Semantic navigation landmark with active-state links. Server Component by default; router-driven active links ship from the interactive subpath.",
  rsc: true,
  npmImport:
    'import { Nav, NavLink, NavSection, NavLabel, NavSkipLink } from "@punctul/core/nav";\nimport { NavLinkActive } from "@punctul/core/nav/interactive";',
  props: [
    {
      component: "Nav",
      name: "orientation",
      type: "'horizontal' | 'vertical'",
      defaultValue: "'vertical'",
      description: "Visual flow of the links",
    },
    {
      component: "Nav",
      name: "variant",
      type: "'ghost' | 'pill'",
      defaultValue: "'ghost'",
      description: "Link treatment; pill adds token padding, hover surface, and active tint",
    },
    {
      component: "Nav",
      name: "size",
      type: "'sm' | 'md'",
      defaultValue: "'md'",
      description: "Text and row sizing for links",
    },
    {
      component: "Nav",
      name: "aria-label",
      type: "string",
      required: true,
      description: "Accessible name for the navigation landmark",
    },
    {
      component: "NavSection",
      name: "label",
      type: "string",
      description:
        "Accessible name for the link group (role=group + aria-label); pair with the visual NavLabel",
    },
    {
      component: "NavLink",
      name: "isActive",
      type: "boolean",
      defaultValue: "false",
      description: "Adds data-active and aria-current to the link",
    },
    {
      component: "NavLink",
      name: "currentWhenActive",
      type: "'page' | 'location' | …",
      defaultValue: "'page'",
      description: "aria-current value applied while active",
    },
    {
      component: "NavLink",
      name: "render",
      type: "ReactElement | (props) => ReactElement",
      description:
        "Replaces the default <a> (e.g. render={<Link href={href} />} for the app router) — shin-nav-link, active-state/ARIA props, ref and your className stay merged on the rendered link",
    },
    {
      component: "NavLink",
      name: "href",
      type: "string",
      description: "Link URL; optional when `render` supplies its own anchor",
    },
    {
      component: "NavLinkActive",
      name: "exact",
      type: "boolean",
      defaultValue: "false",
      description: "Match pathname === href instead of a startsWith prefix match",
    },
    {
      component: "NavLinkActive",
      name: "match",
      type: "(pathname: string) => boolean",
      description: "Fully custom route matcher; overrides exact/prefix matching",
    },
    {
      component: "NavLinkActive",
      name: "render",
      type: "ReactElement | (props) => ReactElement",
      description:
        "Replaces the default <a> — same render escape hatch and merged props as NavLink, with active state supplied by the router pathname",
    },
    {
      component: "NavSkipLink",
      name: "href",
      type: "string",
      defaultValue: "'#main-content'",
      description: "Target main-content landmark anchor for keyboard skip navigation",
    },
    {
      component: "NavSkipLink",
      name: "children",
      type: "ReactNode",
      defaultValue: "'Skip to main content'",
      description: "Accessible skip-link label shown on keyboard focus",
    },
  ],
} satisfies DocItem;
