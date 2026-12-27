export interface CoverageBaseline {
  lines?: number;
  functions?: number;
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function readRatio(value: unknown, field: string): number | undefined {
  if (value === undefined) return undefined;
  if (typeof value !== "number" || !Number.isFinite(value)) {
    throw new Error(`Invalid coverage baseline: "${field}" must be a finite number.`);
  }
  return value;
}

export function parseCoverageBaseline(raw: string): CoverageBaseline {
  let parsed: unknown;
  try {
    parsed = JSON.parse(raw);
  } catch (error) {
    const reason = error instanceof Error ? error.message : String(error);
    throw new Error(`Invalid coverage baseline JSON: ${reason}`);
  }
  if (!isRecord(parsed)) {
    throw new Error("Invalid coverage baseline: root must be a JSON object.");
  }
  const lines = readRatio(parsed.lines, "lines");
  const functions = readRatio(parsed.functions, "functions");
  return {
    ...(lines !== undefined ? { lines } : {}),
    ...(functions !== undefined ? { functions } : {}),
  };
}

export function ratchetCoverageBaseline(
  baseline: CoverageBaseline,
  current: { lines: number; functions: number },
): { lines: number; functions: number } {
  return {
    lines: Math.max(baseline.lines ?? 0, current.lines),
    functions: Math.max(baseline.functions ?? 0, current.functions),
  };
}
