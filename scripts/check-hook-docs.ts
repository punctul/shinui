import { existsSync, readdirSync, readFileSync } from "node:fs";
import { resolve } from "node:path";
import { extractInterfaceMembers, splitDocNames, splitTopLevelParams } from "./lib/api-docs";

/**
 * CI / quality gate: keeps hook reference docs aligned with the public API.
 *
 * 1. Every hook shipped through the CLI registry has a docs slug.
 * 2. Every option member on the hook's exported Options/Props interface appears
 *    in the doc's Parameters table.
 * 3. Every member of the hook's exported Return/Result interface appears in the
 *    doc's Return Value table.
 *
 * This complements `check-docs.ts` (metadata + links) and the docs content
 * registry build (playground controls vs. documented defaults). It does not
 * attempt to compare TypeScript type _strings_, only the API surface names.
 *
 * Run with `bun run check:hook-docs`.
 */

const ROOT = resolve(import.meta.dirname, "..");
const HOOKS_DIR = resolve(ROOT, "apps/docs/content/hooks");
const PRIMITIVES_DIR = resolve(ROOT, "packages/primitives/src");
const CLI_REGISTRY = resolve(ROOT, "packages/cli/src/registry/components.json");

interface DocProp {
  name: string;
  component?: string;
}

interface DocModule {
  doc: {
    slug: string;
    props: DocProp[];
    returns?: DocProp[];
  };
}

interface ApiSpec {
  /** Source file relative to packages/primitives/src. */
  file: string;
  /** Options/Props interface to check against `props`. */
  options?: string;
  /** Return/Result interface to check against `returns`. */
  returns?: string;
  /** Check exported function parameter names against `props`. */
  params?: boolean;
  /** Expected parameter names for hooks whose signature is not a local function declaration. */
  paramNames?: readonly string[];
  /** Expected return labels when the hook has no Return/Result interface. */
  returnNames?: readonly string[];
}

/**
 * Hooks whose docs are intentionally covered by a combined page or are
 * low-level passthroughs can omit an entry here. Every entry that is present is
 * checked strictly.
 */
const API_SPECS: Record<string, ApiSpec> = {
  "use-animated-list": {
    file: "motion/use-animated-list.ts",
    params: true,
    returnNames: ["entries"],
  },
  "use-animated-number": {
    file: "motion/use-animated-number.ts",
    options: "UseAnimatedNumberOptions",
  },
  "use-clipboard": {
    file: "a11y/use-clipboard.ts",
    options: "UseClipboardOptions",
    returns: "UseClipboardReturn",
  },
  "use-color-mode": {
    file: "sensors/use-color-mode.ts",
    options: "UseColorModeOptions",
  },
  "use-controllable-state": {
    file: "state/use-controllable-state.ts",
    options: "UseControllableStateProps",
  },
  "use-debounce": {
    file: "performance/use-debounce.ts",
    params: true,
    returnNames: ["debouncedValue", "debouncedFn"],
  },
  "use-dismiss": {
    file: "a11y/use-dismiss.ts",
    options: "UseDismissOptions",
  },
  "use-flip-transition": {
    file: "motion/use-flip-transition.ts",
    returnNames: ["playFlip"],
  },
  "use-form-reset": {
    file: "form/use-form-reset.ts",
    params: true,
  },
  "use-isomorphic-layout-effect": {
    file: "performance/use-isomorphic-layout-effect.ts",
    paramNames: ["effect", "deps"],
  },
  "use-floating": {
    file: "overlay/use-floating.ts",
    options: "UseFloatingOptions",
  },
  "use-floating-overlay": {
    file: "overlay/use-floating-overlay.ts",
    options: "UseFloatingOverlayOptions",
    returns: "UseFloatingOverlayResult",
  },
  "use-file-picker": {
    file: "form/use-file-picker.ts",
    options: "UseFilePickerOptions",
    returns: "UseFilePickerReturn",
  },
  "use-form": {
    file: "form/types.ts",
    options: "UseFormOptions",
    returns: "UseFormReturn",
  },
  "use-hotkey": {
    file: "a11y/use-hotkey.ts",
    options: "HotkeyOptions",
  },
  "use-hover": {
    file: "performance/use-hover.ts",
    options: "UseHoverOptions",
  },
  "use-intersection-observer": {
    file: "performance/use-intersection-observer.ts",
    options: "UseIntersectionObserverOptions",
  },
  "use-item-collection": {
    file: "state/use-item-collection.ts",
    returns: "UseItemCollectionReturn",
  },
  "use-local-storage": {
    file: "sensors/use-local-storage.ts",
    options: "UseLocalStorageOptions",
  },
  "use-measure": {
    file: "performance/use-measure.ts",
    returnNames: ["refCallback", "bounds"],
  },
  "use-media-query": {
    file: "sensors/use-media-query.ts",
    params: true,
    returnNames: ["matches"],
  },
  "use-merged-refs": {
    file: "performance/use-merged-refs.ts",
    params: true,
    returnNames: ["mergeRef"],
  },
  "use-modal-meta": {
    file: "overlay/use-modal-meta.ts",
    returns: "ModalMeta",
  },
  "use-mounted": {
    file: "sensors/use-mounted.ts",
    returnNames: ["isMounted"],
  },
  "use-native-dialog": {
    file: "overlay/use-native-dialog.ts",
    params: true,
  },
  "use-selection": {
    file: "state/use-selection.ts",
    options: "UseSelectionOptions",
    returns: "UseSelectionResult",
  },
  "use-stick-to-bottom": {
    file: "performance/use-stick-to-bottom.ts",
    options: "UseStickToBottomOptions",
    returns: "UseStickToBottomResult",
  },
  "use-toggle": {
    file: "state/use-toggle.ts",
    params: true,
    returnNames: ["value", "toggle", "setValue"],
  },
  "use-presence": {
    file: "motion/use-presence.ts",
    options: "UsePresenceOptions",
    returns: "UsePresenceResult",
  },
  "use-reduced-motion": {
    file: "sensors/use-reduced-motion.ts",
    returnNames: ["prefersReducedMotion"],
  },
  "use-roving-focus": {
    file: "a11y/use-roving-focus.ts",
    options: "UseRovingFocusOptions",
    returns: "UseRovingFocusReturn",
  },
  "use-roving-registry": {
    file: "a11y/use-roving-registry.ts",
    options: "UseRovingRegistryOptions",
    returns: "RovingRegistry",
  },
  "use-scroll": {
    file: "sensors/use-scroll.ts",
    returns: "ScrollPosition",
  },
  "use-scroll-spy": {
    file: "sensors/use-scroll-spy.ts",
    options: "UseScrollSpyOptions",
  },
  "use-sliding-indicator": {
    file: "performance/use-sliding-indicator.ts",
    options: "UseSlidingIndicatorOptions",
    returns: "UseSlidingIndicatorResult",
  },
  "use-virtual-list": {
    file: "performance/use-virtual-list.ts",
    options: "UseVirtualListOptions",
    returns: "UseVirtualListReturn",
  },
};

const errors: string[] = [];

const COMPANION_COMPONENTS = new Set(["readFormValues", "useRegisterRovingItem"]);

function documentedNames(items: DocProp[] | undefined): Set<string> {
  const names = new Set<string>();
  for (const item of items ?? []) {
    // Rows grouped under companion exports (e.g. readFormValues) are not
    // members of the hook's own options/return object.
    if (item.component !== undefined && COMPANION_COMPONENTS.has(item.component)) continue;
    for (const rawName of splitDocNames(item.name)) {
      names.add(rawName);
      names.add(rawName.replace(/^\.{3}/, ""));
    }
  }
  return names;
}

function extractExportedFunctionParams(source: string): string[] {
  const params: string[] = [];
  const declarationRe = /\bexport\s+(?:async\s+)?function\s+([A-Za-z_$][\w$]*)/g;
  for (const match of source.matchAll(declarationRe)) {
    let index = (match.index ?? 0) + match[0].length;
    while (index < source.length && source[index] !== "(") {
      if (source[index] === "<") {
        let depth = 0;
        while (index < source.length) {
          if (source[index] === "<") depth += 1;
          else if (source[index] === ">") {
            depth -= 1;
            if (depth === 0) {
              index += 1;
              break;
            }
          }
          index += 1;
        }
        continue;
      }
      index += 1;
    }
    if (source[index] !== "(") continue;
    const start = index + 1;
    let depth = 1;
    index += 1;
    while (index < source.length && depth > 0) {
      const char = source[index];
      if (char === "(") depth += 1;
      else if (char === ")") depth -= 1;
      index += 1;
    }
    const rawParams = source.slice(start, index - 1);
    for (const part of splitTopLevelParams(rawParams)) {
      const name = /^(?:\.\.\.)?([A-Za-z_$][\w$]*)/.exec(part)?.[1];
      if (name) params.push(name);
    }
  }
  return params;
}

function readCliHookSlugs(): string[] {
  if (!existsSync(CLI_REGISTRY)) return [];
  const parsed: unknown = JSON.parse(readFileSync(CLI_REGISTRY, "utf8"));
  let entries: unknown[] = [];
  if (Array.isArray(parsed)) {
    entries = parsed;
  } else if (typeof parsed === "object" && parsed !== null) {
    entries = Object.values(parsed).flatMap((value) => (Array.isArray(value) ? value : [value]));
  }

  const slugs: string[] = [];
  for (const entry of entries) {
    if (typeof entry !== "object" || entry === null || !("name" in entry)) continue;
    const name = entry.name;
    const type = "type" in entry ? entry.type : undefined;
    if (typeof name === "string" && name.startsWith("use-") && type === "hook") {
      slugs.push(name);
    }
  }
  return slugs.toSorted();
}

async function loadDoc(slug: string): Promise<DocModule["doc"] | null> {
  try {
    const module = (await import(`${HOOKS_DIR}/${slug}/doc.ts`)) as DocModule;
    return module.doc;
  } catch {
    return null;
  }
}

const docsBySlug = new Map<string, DocModule["doc"]>();
for (const entry of readdirSync(HOOKS_DIR, { withFileTypes: true })) {
  if (!entry.isDirectory() || !entry.name.startsWith("use-")) continue;
  const doc = await loadDoc(entry.name);
  if (doc === null) {
    errors.push(`apps/docs/content/hooks/${entry.name}/doc.ts could not be loaded`);
    continue;
  }
  docsBySlug.set(entry.name, doc);
}

const cliHookSlugs = readCliHookSlugs();
for (const slug of cliHookSlugs) {
  if (!docsBySlug.has(slug)) {
    errors.push(
      `declared hook "${slug}" has no apps/docs/content/hooks/${slug}/ page (CLI-ejectable hooks must be documented)`,
    );
  }
}

for (const [slug, spec] of Object.entries(API_SPECS)) {
  const doc = docsBySlug.get(slug);
  if (doc === undefined) continue; // coverage check above reports the missing page.

  const sourcePath = resolve(PRIMITIVES_DIR, spec.file);
  if (!existsSync(sourcePath)) {
    errors.push(`${slug}: source file not found at packages/primitives/src/${spec.file}`);
    continue;
  }
  const source = readFileSync(sourcePath, "utf8");

  if (spec.options !== undefined) {
    const members = extractInterfaceMembers(source, spec.options);
    if (members === null) {
      errors.push(
        `${slug}: could not find interface ${spec.options} in packages/primitives/src/${spec.file}`,
      );
    } else {
      const documented = documentedNames(doc.props);
      const missing = members.filter((member) => !documented.has(member));
      if (missing.length > 0) {
        errors.push(
          `${slug}: options missing from doc.ts props -> ${missing.join(", ")} (interface ${spec.options})`,
        );
      }
    }
  }

  if (spec.returns !== undefined) {
    const members = extractInterfaceMembers(source, spec.returns);
    if (members === null) {
      errors.push(
        `${slug}: could not find interface ${spec.returns} in packages/primitives/src/${spec.file}`,
      );
    } else {
      const documented = documentedNames(doc.returns);
      const missing = members.filter((member) => !documented.has(member));
      if (missing.length > 0) {
        errors.push(
          `${slug}: return members missing from doc.ts returns -> ${missing.join(", ")} (interface ${spec.returns})`,
        );
      }
    }
  }

  if (spec.params) {
    const params = extractExportedFunctionParams(source);
    if (params.length === 0) {
      errors.push(`${slug}: could not find exported function parameters in ${spec.file}`);
    } else {
      const documented = documentedNames(doc.props);
      const missing = params.filter((param) => !documented.has(param));
      if (missing.length > 0) {
        errors.push(`${slug}: parameters missing from doc.ts props -> ${missing.join(", ")}`);
      }
    }
  }

  if (spec.paramNames !== undefined) {
    const documented = documentedNames(doc.props);
    const missing = spec.paramNames.filter((name) => !documented.has(name));
    if (missing.length > 0) {
      errors.push(`${slug}: parameters missing from doc.ts props -> ${missing.join(", ")}`);
    }
  }

  if (spec.returnNames !== undefined) {
    const documented = documentedNames(doc.returns);
    const missing = spec.returnNames.filter((name) => !documented.has(name));
    if (missing.length > 0) {
      errors.push(`${slug}: returns missing from doc.ts returns -> ${missing.join(", ")}`);
    }
  }
}

if (errors.length > 0) {
  console.error(`check:hook-docs failed with ${errors.length} issue(s):\n`);
  for (const error of errors) console.error(`  • ${error}`);
  process.exit(1);
}

console.log(
  `check:hook-docs — ${docsBySlug.size} hook pages, ${cliHookSlugs.length} CLI hook entries, ${Object.keys(API_SPECS).length} API contracts OK.`,
);
