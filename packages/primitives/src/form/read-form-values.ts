/**
 * Reads a form's values with proper HTML5 coercion, so schema validation sees
 * numbers as numbers, checkboxes as booleans, and repeated names (checkbox
 * groups / `<select multiple>`) as arrays instead of collapsing to the last
 * entry. Registered elements are overlaid afterwards for custom/controlled
 * inputs that may not be part of the native form.
 *
 * Duck-typed (no `instanceof`) so it is safe under SSR / test DOMs.
 */
function setFormField(result: Record<string, unknown>, name: string, value: unknown): void {
  Object.defineProperty(result, name, {
    value,
    enumerable: true,
    writable: true,
    configurable: true,
  });
}

function getFormField(result: Record<string, unknown>, name: string): unknown {
  return Object.hasOwn(result, name) ? result[name] : undefined;
}

/** True for `disabled` controls, including ones inside `<fieldset disabled>`. */
export function isDisabledControl(el: Element): boolean {
  return Boolean((el as { disabled?: boolean }).disabled || el.matches?.(":disabled"));
}

function readControlElement(
  el: Element,
  name: string,
  checkboxCounts: Map<string, number>,
  arrayNames: Set<string>,
  result: Record<string, unknown>,
): void {
  if (isDisabledControl(el)) return;
  const tag = el.tagName;
  if (tag === "BUTTON") return;

  if (arrayNames.has(name)) {
    const existing = getFormField(result, name);
    const list = Array.isArray(existing) ? existing : [];
    const value = (el as { value?: unknown }).value;
    if (value !== undefined) {
      list.push(value);
      setFormField(result, name, list);
    }
    return;
  }

  if (tag === "SELECT") {
    const select = el as HTMLSelectElement;
    setFormField(
      result,
      name,
      select.multiple
        ? Array.from(select.selectedOptions).map((option) => option.value)
        : select.value,
    );
    return;
  }

  if (tag === "TEXTAREA") {
    setFormField(result, name, (el as HTMLTextAreaElement).value);
    return;
  }

  if (tag === "INPUT" || "type" in el) {
    const input = el as HTMLInputElement;
    const type = input.type;
    if (type === "button" || type === "submit" || type === "reset" || type === "image") {
      return;
    }
    if (type === "checkbox") {
      if ((checkboxCounts.get(name) ?? 0) > 1) {
        const existing = getFormField(result, name);
        const list = Array.isArray(existing) ? (existing as string[]) : [];
        if (input.checked) list.push(input.value);
        setFormField(result, name, list);
      } else {
        setFormField(result, name, input.checked);
      }
      return;
    }
    if (type === "radio") {
      if (input.checked) setFormField(result, name, input.value);
      else if (!Object.hasOwn(result, name)) setFormField(result, name, "");
      return;
    }
    if (type === "number") {
      setFormField(result, name, input.value === "" ? "" : Number(input.value));
      return;
    }
    if (type === "file") {
      setFormField(result, name, input.files);
      return;
    }
    if ("value" in input && input.value !== undefined) {
      setFormField(result, name, input.value);
    }
    return;
  }

  if ("value" in el && (el as { value?: unknown }).value !== undefined) {
    setFormField(result, name, (el as { value: unknown }).value);
  }
}

export function readFormValues(
  form: { elements?: ArrayLike<Element> } | null,
  overlay?: Iterable<{ name: string; element: Element | null }>,
): Record<string, unknown> {
  const result: Record<string, unknown> = {};
  const elements = form?.elements ? Array.from(form.elements) : [];
  const seen = new Set<Element>(elements);

  // Count checkboxes per name: a single checkbox stays boolean, while a group
  // (several inputs sharing a name) becomes an array of checked values.
  const checkboxCounts = new Map<string, number>();
  // Custom multi-value controls (e.g. Combobox multiple) mark their hidden
  // inputs so repeated names stay an array even with a single selection.
  const arrayNames = new Set<string>();
  for (const el of elements) {
    if (isDisabledControl(el)) continue;
    if (el.getAttribute?.("data-shin-value-type") === "array") {
      const markerName = (el as { name?: unknown }).name;
      if (typeof markerName === "string" && markerName.length > 0) arrayNames.add(markerName);
    }
    if (el.tagName !== "INPUT" || (el as HTMLInputElement).type !== "checkbox") continue;
    const name = (el as { name?: unknown }).name;
    if (typeof name === "string" && name.length > 0) {
      checkboxCounts.set(name, (checkboxCounts.get(name) ?? 0) + 1);
    }
  }

  for (const el of elements) {
    const name = (el as { name?: unknown }).name;
    if (typeof name !== "string" || name.length === 0) continue;
    readControlElement(el, name, checkboxCounts, arrayNames, result);
  }

  if (overlay) {
    // Materialize once: callers may pass a live iterator (e.g. Map#values()).
    // Only read elements not already visited via `form.elements` so native
    // multi-selects, files, radios, and checkbox groups are never clobbered.
    const extraEntries = Array.from(overlay).filter(
      ({ element }) => element !== null && !seen.has(element) && !isDisabledControl(element),
    );

    const overlayCheckboxCounts = new Map<string, number>();
    const overlayArrayNames = new Set(arrayNames);
    for (const { name, element } of extraEntries) {
      if (!element) continue;
      if (element.getAttribute?.("data-shin-value-type") === "array") {
        overlayArrayNames.add(name);
      }
      if ((element as { type?: string }).type === "checkbox") {
        overlayCheckboxCounts.set(name, (overlayCheckboxCounts.get(name) ?? 0) + 1);
      }
    }

    for (const { name, element } of extraEntries) {
      if (!element || typeof name !== "string" || name.length === 0) continue;
      readControlElement(element, name, overlayCheckboxCounts, overlayArrayNames, result);
    }
  }

  return result;
}
