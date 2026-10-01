export interface FaqItem {
  question: string;
  answer: string;
}

export interface FaqGroup {
  id: string;
  title: string;
  items: readonly FaqItem[];
}

export const FAQ_GROUPS: readonly FaqGroup[] = [
  {
    id: "compatibility",
    title: "Compatibility & setup",
    items: [
      {
        question: "Which React version does ShinUI require?",
        answer:
          "React 19 or newer. The library uses ref-as-a-prop, Actions, useActionState, and the modern RSC model; React 18 is not supported.",
      },
      {
        question: "Does ShinUI work with Next.js App Router?",
        answer:
          "Yes. The docs app is a Next.js App Router application. Static components render on the server, and interactive components opt into a client boundary through dedicated subpaths.",
      },
      {
        question: "Do I need Tailwind CSS?",
        answer:
          "No. ShinUI is styled with native CSS custom properties. Tailwind v4 users can import the optional bridge at @punctul/tokens/tailwind.",
      },
      {
        question: "Which browsers are supported?",
        answer:
          "Modern evergreen browsers, with the Popover API baseline (2024) as the practical floor. Native <dialog>, <details name>, and CSS @starting-style are used progressively.",
      },
    ],
  },
  {
    id: "architecture",
    title: "Architecture & RSC",
    items: [
      {
        question: "What does “server by default” mean?",
        answer:
          "A component that needs no state, effects, or browser APIs stays a Server Component. Interactivity lives in a dedicated client subpath such as @punctul/core/button/interactive.",
      },
      {
        question: "Does a static component really ship zero client JavaScript?",
        answer:
          "When rendered as a Server Component, its code runs on the server and no component runtime is sent to the browser. Import only the subpaths you render into a client bundle.",
      },
      {
        question: "Can I use one component without adopting the whole library?",
        answer:
          "Yes. Every public surface is a granular subpath, and the CLI can eject a single component or hook into your project.",
      },
      {
        question: "Why is @floating-ui/dom the only external positioning dependency?",
        answer:
          "Anchored overlays need collision-aware coordinates. The library keeps that one mathematical primitive and implements the rest of the overlay behavior in-house.",
      },
    ],
  },
  {
    id: "styling",
    title: "Styling & theming",
    items: [
      {
        question: "How do I customize colors?",
        answer:
          "Override the semantic tokens in @punctul/tokens (for example --shin-primary, --shin-surface, and --shin-chart-1) rather than component class names. See the Theming & Tokens guide.",
      },
      {
        question: "Does dark mode require JavaScript?",
        answer:
          "No. The token set declares light and dark values under :root and .dark. A theme toggle only needs to change the class; components re-render through CSS.",
      },
      {
        question: "What are the density scales?",
        answer:
          "Exactly three: compact, default, and ultra. Density is exposed as a data attribute on components and remaps semantic spacing tokens.",
      },
    ],
  },
  {
    id: "data-ui",
    title: "Data UI & charts",
    items: [
      {
        question: "How large a list can VirtualList handle?",
        answer:
          "The virtualization engine targets 100,000+ rows with O(log N) range lookup, overscan, and content-visibility. The benchmarks page runs a live stress suite.",
      },
      {
        question: "Are the charts accessible?",
        answer:
          "Charts that encode values as geometry render a visually hidden semantic data table by default. Interactions also expose keyboard paths and live announcements.",
      },
      {
        question: "Can I use the data table without virtualization?",
        answer:
          "Yes. DataTable works as a normal semantic table and adds sorting, filtering, selection, column controls, pagination, CSV export, and optional row virtualization.",
      },
    ],
  },
  {
    id: "distribution",
    title: "Distribution & maintenance",
    items: [
      {
        question: "Should I install packages or eject source?",
        answer:
          "Use package subpaths when you want upstream updates and automatic tree-shaking. Eject source when you need to own and modify the implementation, such as in a design system.",
      },
      {
        question: "How do I update ejected components?",
        answer:
          "Use bunx shinui diff to compare local files with the registry, then re-add the component with the overwrite flag when you are ready to take the upstream version.",
      },
      {
        question: "Is ShinUI 0.x production-ready?",
        answer:
          "It is a focused pre-1.0 release with broad test coverage, but APIs can still change between minor versions. Pin versions and review the package changelogs before upgrading.",
      },
    ],
  },
];

export const LANDING_FAQ_ITEMS: readonly FaqItem[] = [
  FAQ_GROUPS[0]!.items[0]!,
  FAQ_GROUPS[0]!.items[1]!,
  FAQ_GROUPS[0]!.items[2]!,
  FAQ_GROUPS[1]!.items[0]!,
  FAQ_GROUPS[4]!.items[0]!,
];
