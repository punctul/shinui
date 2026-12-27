/**
 * Slim navigation/search entry generated into `content/registry.ts` by
 * `scripts/build-content-registry.ts`. Everything except the doc-derived
 * `title`/`rsc` is derived at generate time: `cliEject` follows
 * `content/cli.ts`. The sidebar/search taxonomy lives in `content/nav.ts` —
 * never hand-authored here.
 */
export interface RegistryEntry {
  slug: string;
  title: string;
  /** One-line summary, used as command-palette search keywords. */
  description: string;
  cliEject: string;
  rsc: boolean;
}

export interface DocPropItem {
  name: string;
  type: string;
  defaultValue?: string;
  description: string;
  component?: string;
  required?: boolean;
}

export interface DocItem {
  slug: string;
  title: string;
  description: string;
  rsc: boolean;
  npmImport: string;
  props: DocPropItem[];
  returns?: DocPropItem[];
  returnType?: string;
  /** Short usage, behavior, accessibility, or limitation notes rendered under "Usage notes". */
  notes?: readonly string[];
}

/**
 * A `DocItem` merged with the generated registry data (`cliEject`) — the shape
 * handed to `DocArticle` for rendering.
 */
export type DocItemView = DocItem & Pick<RegistryEntry, "cliEject">;
