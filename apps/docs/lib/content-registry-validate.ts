import type { ControlDefinition } from "../components/playground/types";
import type { DocItem } from "../content/types";

/** Splits a union type on `|` while keeping quoted literals (which may contain `|`) intact. */
function splitLiteralMembers(type: string): string[] {
  const members: string[] = [];
  let current = "";
  let quote: string | null = null;
  for (const char of type) {
    if (quote !== null) {
      current += char;
      if (char === quote) quote = null;
      continue;
    }
    if (char === "'" || char === '"') {
      quote = char;
      current += char;
      continue;
    }
    if (char === "|") {
      members.push(current);
      current = "";
      continue;
    }
    current += char;
  }
  members.push(current);
  return members;
}

/** Returns the quoted-literal members of a doc prop type (e.g. 'a' | 'b' | undefined), or null when the type is not a literal union. */
export function parseLiteralUnion(type: string): string[] | null {
  const members = splitLiteralMembers(type)
    .map((member) => member.trim())
    .filter((member) => member !== "undefined");
  if (members.length < 2) return null;
  if (!members.every((member) => /^(['"]).*\1$/.test(member))) return null;
  return members.map((member) => member.slice(1, -1));
}

/** Unwraps a documented defaultValue (strips quotes, ignores undefined). */
export function parseDocDefault(defaultValue: string | undefined): string | null {
  if (defaultValue === undefined) return null;
  const value = defaultValue.trim();
  if (value === "" || value === "undefined") return null;
  if (
    (value.startsWith("'") && value.endsWith("'") && value.length >= 2) ||
    (value.startsWith('"') && value.endsWith('"') && value.length >= 2)
  ) {
    return value.slice(1, -1);
  }
  return value;
}

export function matchesDocDefault(
  docDefault: string,
  controlDefault: string | number | boolean,
): boolean {
  if (typeof controlDefault === "boolean") return docDefault === String(controlDefault);
  if (typeof controlDefault === "number") {
    const parsed = Number(docDefault);
    if (!Number.isNaN(parsed)) return parsed === controlDefault;
  }
  return docDefault === String(controlDefault);
}

export function normalizeDocPropNames(name: string): string[] {
  return name
    .split(" / ")
    .map((part) => part.replace(/^options\./, "").trim())
    .filter(Boolean);
}

/** Validates a playground module's controls against its documented prop table, returning error strings in control order. */
export function validatePlaygroundControls(
  kind: "components" | "hooks",
  slug: string,
  props: readonly DocItem["props"][number][],
  controls: Readonly<Record<string, ControlDefinition>>,
): string[] {
  const errors: string[] = [];

  // Index both the exact documented name (`options.timeout`) and its bare
  // property key (`timeout`) so controls are validated regardless of whether
  // the doc table uses an `options.` prefix. First wins: root props precede subcomponent/hook props.
  const propByName = new Map<string, DocItem["props"][number]>();
  for (const prop of props) {
    for (const name of normalizeDocPropNames(prop.name)) {
      if (!propByName.has(name)) propByName.set(name, prop);
    }
  }

  for (const [name, control] of Object.entries(controls)) {
    const prop = propByName.get(name);
    if (prop === undefined) continue; // playground-only helper controls (e.g. interactive) are allowed

    const isDemoControl = control.demo === true;
    // Color pickers and numeric knobs (preview sizes, timeouts) are demo-domain:
    // their initial values showcase the component rather than mirror the API default.
    const isDemoDomain =
      ("kind" in control && control.kind === "color") || typeof control.default === "number";

    if (!isDemoControl && !isDemoDomain && "options" in control && control.options !== undefined) {
      const union = parseLiteralUnion(prop.type);
      if (union !== null) {
        const options: readonly string[] = control.options;
        const unknown = options.filter((option) => !union.includes(option));
        if (unknown.length > 0) {
          errors.push(
            `content/${kind}/${slug}/playground.tsx control "${name}": options [${unknown.join(", ")}] are not part of the documented type "${prop.type}"`,
          );
        }
      }
    }

    const docDefault = parseDocDefault(prop.defaultValue);
    if (
      !isDemoControl &&
      !isDemoDomain &&
      !prop.name.includes(" / ") &&
      docDefault !== null &&
      control.default !== undefined &&
      !matchesDocDefault(docDefault, control.default)
    ) {
      errors.push(
        `content/${kind}/${slug}/playground.tsx control "${name}": default ${JSON.stringify(control.default)} does not match documented defaultValue "${prop.defaultValue}" (mark the control with demo: true if this is an intentional showcase value)`,
      );
    }
  }

  return errors;
}
