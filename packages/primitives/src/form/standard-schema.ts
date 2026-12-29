import type {
  CustomValidator,
  SchemaOrValidator,
  StandardSchemaV1,
  StandardSchemaV1Issue,
} from "./types";

/**
 * Type guard for Standard Schema V1.
 */
export function isStandardSchema(schema: unknown): schema is StandardSchemaV1 {
  return (
    typeof schema === "object" &&
    schema !== null &&
    "~standard" in schema &&
    typeof (schema as StandardSchemaV1)["~standard"] === "object" &&
    (schema as StandardSchemaV1)["~standard"] !== null &&
    typeof (schema as StandardSchemaV1)["~standard"].validate === "function"
  );
}

/**
 * Converts a path array from Standard Schema issues to a dot-delimited string key.
 */
function formatPath(path?: ReadonlyArray<PropertyKey | { readonly key: PropertyKey }>): string {
  if (!path || path.length === 0) return "_form";

  return path
    .map((segment) => {
      if (typeof segment === "object" && segment !== null && "key" in segment) {
        return String(segment.key);
      }
      return String(segment);
    })
    .join(".");
}

/**
 * Normalizes Standard Schema issues into a Record<string, string> error map.
 */
function normalizeIssues(issues: ReadonlyArray<StandardSchemaV1Issue>): Record<string, string> {
  const errors: Record<string, string> = {};

  for (const issue of issues) {
    const key = formatPath(issue.path);
    // Keep first error message per field
    if (!Object.hasOwn(errors, key)) {
      errors[key] = issue.message;
    }
  }

  return errors;
}

/**
 * Validates data against either a Standard Schema or a custom validator function.
 */
export async function validateWithSchema<
  TValues extends Record<string, unknown> = Record<string, unknown>,
>(
  schema: SchemaOrValidator<TValues>,
  values: TValues,
): Promise<{ isValid: boolean; errors: Record<string, string>; value?: TValues }> {
  if (isStandardSchema(schema)) {
    const result = await schema["~standard"].validate(values);

    if (result.issues && result.issues.length > 0) {
      return {
        isValid: false,
        errors: normalizeIssues(result.issues),
      };
    }

    return {
      isValid: true,
      errors: {},
      // The schema's output: coercions, defaults and transforms applied.
      ...("value" in result ? { value: result.value as TValues } : {}),
    };
  }

  if (typeof schema === "function") {
    const customResult = await (schema as CustomValidator<TValues>)(values);
    const hasErrors = Object.keys(customResult).length > 0;

    return {
      isValid: !hasErrors,
      errors: customResult,
    };
  }

  return {
    isValid: true,
    errors: {},
  };
}
