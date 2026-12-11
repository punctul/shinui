import type { ComponentType } from "react";
import type { TocItem } from "@/components/docs/toc-types";
import { ClickableCards } from "./components/card/clickable-cards";
import { ValidationRecipes } from "./components/form/validation-recipes";

/**
 * Extra documentation sections registered per component slug and rendered by
 * the `[slug]` route after the interactive playground. Content lives beside
 * its component — routes stay registry-driven with no per-slug branches.
 * `*_EXTRA_TOC` feeds the matching entries into the "On this page" panel.
 */
export const COMPONENT_EXTRAS: Record<string, ComponentType> = {
  card: ClickableCards,
  form: ValidationRecipes,
};

export const COMPONENT_EXTRA_TOC: Record<string, readonly TocItem[]> = {
  card: [{ id: "clickable-cards", label: "Clickable Cards" }],
  form: [{ id: "validation", label: "Validation Architecture" }],
};
