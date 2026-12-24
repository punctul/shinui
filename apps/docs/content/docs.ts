import { COMPONENTS_DOCS, HOOKS_DOCS } from "./catalog";
import { getCliEject } from "./cli";
import { COMPONENT_REGISTRY, HOOK_REGISTRY } from "./registry";
import type { DocItem, DocItemView, RegistryEntry } from "./types";

const COMPONENT_ENTRY_BY_SLUG = new Map(COMPONENT_REGISTRY.map((entry) => [entry.slug, entry]));
const HOOK_ENTRY_BY_SLUG = new Map(HOOK_REGISTRY.map((entry) => [entry.slug, entry]));

function toView(doc: DocItem, entry: RegistryEntry | undefined): DocItemView {
  return {
    ...doc,
    cliEject: entry?.cliEject ?? getCliEject(doc.slug),
  };
}

export function getAllComponents(): DocItemView[] {
  return Object.values(COMPONENTS_DOCS).map((doc) =>
    toView(doc, COMPONENT_ENTRY_BY_SLUG.get(doc.slug)),
  );
}

export function getAllHooks(): DocItemView[] {
  return Object.values(HOOKS_DOCS).map((doc) => toView(doc, HOOK_ENTRY_BY_SLUG.get(doc.slug)));
}

export function getComponentDoc(slug: string): DocItemView | undefined {
  if (!Object.hasOwn(COMPONENTS_DOCS, slug)) return undefined;
  const doc = COMPONENTS_DOCS[slug as keyof typeof COMPONENTS_DOCS];
  return toView(doc, COMPONENT_ENTRY_BY_SLUG.get(doc.slug));
}

export function getHookDoc(slug: string): DocItemView | undefined {
  if (!Object.hasOwn(HOOKS_DOCS, slug)) return undefined;
  const doc = HOOKS_DOCS[slug as keyof typeof HOOKS_DOCS];
  return toView(doc, HOOK_ENTRY_BY_SLUG.get(doc.slug));
}
