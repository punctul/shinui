import { readFileSync } from "node:fs";
import { relative, resolve } from "node:path";
import { SHIN_DURATIONS, SHIN_EASINGS, SHIN_MOTIONS } from "../packages/tokens/src/index";
import { walkFiles } from "./lib/files";

/**
 * CI / Quality Gate: enforces the motion contract across core stylesheets.
 *
 * 1. Animation/transition timing and easing use tokens. Raw timing values need a
 *    `motion-contract-allow` comment and a matching prefers-reduced-motion rule.
 * 2. Infinite loops declare `animation-iteration-count: var(--shin-animation-iteration, infinite)`.
 * 3. Keyframes animate allowlisted composited/paint properties only; layout
 *    exceptions require a `motion-contract-allow` comment.
 * 4. Transitions never animate layout properties or `all`, and discrete
 *    `display`/`overlay` transitions require `allow-discrete`.
 * 5. Duplicate keyframes must have identical bodies; every keyframe is used.
 * 6. The docs motion page keyframe table lists every defined keyframe exactly.
 */

const ROOT = resolve(import.meta.dirname, "..");
const CORE_DIR = resolve(ROOT, "packages/core/src");
const DOCS_MOTION_PAGE = resolve(ROOT, "apps/docs/app/docs/motion/page.tsx");
const ALLOW_MARKER = "motion-contract-allow";

export interface MotionCssSource {
  path: string;
  css: string;
}

interface MotionDeclaration {
  property: string;
  value: string;
  line: number;
  allow: boolean;
}

interface MotionBlock {
  prelude: string;
  line: number;
  declarations: MotionDeclaration[];
  children: MotionBlock[];
  parent: MotionBlock | null;
  pendingAllow: boolean;
}

const collapse = (value: string): string => value.replace(/\s+/g, " ").trim();

function parseMotionCss(text: string): MotionBlock {
  const root: MotionBlock = {
    prelude: "root",
    line: 1,
    declarations: [],
    children: [],
    parent: null,
    pendingAllow: false,
  };
  let current = root;
  let buffer = "";
  let tokenLine = 1;
  let line = 1;
  let index = 0;

  const flushDeclaration = () => {
    const raw = collapse(buffer);
    buffer = "";
    const colon = raw.indexOf(":");
    if (colon === -1) return;
    const property = raw.slice(0, colon).trim();
    const value = raw.slice(colon + 1).trim();
    if (!property || !value) return;
    current.declarations.push({
      property,
      value,
      line: tokenLine,
      allow: current.pendingAllow,
    });
    current.pendingAllow = false;
  };

  while (index < text.length) {
    const char = text[index] ?? "";

    if (char === "/" && text[index + 1] === "*") {
      index += 2;
      let comment = "";
      while (index < text.length && !(text[index] === "*" && text[index + 1] === "/")) {
        if (text[index] === "\n") line++;
        comment += text[index] ?? "";
        index++;
      }
      index += 2;
      if (comment.includes(ALLOW_MARKER)) current.pendingAllow = true;
      continue;
    }

    if (char === '"' || char === "'") {
      if (buffer.length === 0) tokenLine = line;
      const quote = char;
      buffer += char;
      index++;
      while (index < text.length && text[index] !== quote) {
        const inner = text[index] ?? "";
        if (inner === "\\") {
          buffer += inner;
          index++;
          if (index < text.length) {
            if (text[index] === "\n") line++;
            buffer += text[index] ?? "";
            index++;
          }
          continue;
        }
        if (inner === "\n") line++;
        buffer += inner;
        index++;
      }
      if (index < text.length) {
        buffer += text[index] ?? "";
        index++;
      }
      continue;
    }

    if (char === "\n") {
      line++;
      if (buffer.length > 0) buffer += " ";
      index++;
      continue;
    }

    if (char === "{") {
      const prelude = collapse(buffer);
      buffer = "";
      const child: MotionBlock = {
        prelude,
        line: tokenLine,
        declarations: [],
        children: [],
        parent: current,
        pendingAllow: false,
      };
      current.children.push(child);
      current = child;
      index++;
      continue;
    }

    if (char === "}") {
      if (buffer.trim().length > 0) flushDeclaration();
      buffer = "";
      current = current.parent ?? root;
      index++;
      continue;
    }

    if (char === ";") {
      flushDeclaration();
      index++;
      continue;
    }

    if (buffer.length === 0 && /\s/.test(char)) {
      index++;
      continue;
    }

    if (buffer.length === 0) tokenLine = line;
    buffer += char;
    index++;
  }

  if (buffer.trim().length > 0) flushDeclaration();
  return root;
}

function walkBlocks(block: MotionBlock, visit: (block: MotionBlock) => void): void {
  visit(block);
  for (const child of block.children) walkBlocks(child, visit);
}

const MOTION_TIMING_PROPS = new Set([
  "animation",
  "animation-delay",
  "animation-duration",
  "animation-timing-function",
  "transition",
  "transition-delay",
  "transition-duration",
  "transition-timing-function",
]);

const BANNED_TRANSITION_PROPS = new Set([
  "all",
  "width",
  "height",
  "inline-size",
  "block-size",
  "top",
  "left",
  "right",
  "bottom",
  "inset",
  "inset-inline",
  "inset-block",
  "grid-template-rows",
  "grid-template-columns",
  "background-position",
  "filter",
]);

const ALLOWED_KEYFRAME_PROPS = new Set([
  "opacity",
  "transform",
  "translate",
  "scale",
  "rotate",
  "stroke-dashoffset",
  "stroke-dasharray",
  "stroke",
  "fill",
  "fill-opacity",
  "stroke-opacity",
]);

const TIME_LITERAL = /-?(?:\d*\.?\d+)(?:ms|s)\b/g;
const EASING_LITERAL =
  /(?:^|[\s,])(?:ease|ease-in|ease-out|ease-in-out|linear|step-start|step-end)(?=$|[\s,])|(?:cubic-bezier|steps|linear)\(/;
const MOTION_TOKEN_FALLBACK = /var\(\s*--shin-(?:duration|ease|transition|motion)-[a-z0-9-]+\s*,/g;
const MOTION_TOKEN_REF = /var\(\s*(--shin-(?:duration|ease|transition|motion)-[a-z0-9-]+)/g;
const PURE_TOKEN_VAR = /var\(\s*--shin-[a-z0-9-]+\s*\)/g;
const INFINITE_ITERATION = "var(--shin-animation-iteration, infinite)";

function splitTopLevel(value: string): string[] {
  const parts: string[] = [];
  let depth = 0;
  let current = "";
  for (const char of value) {
    if (char === "(") depth++;
    if (char === ")") depth = Math.max(0, depth - 1);
    if (char === "," && depth === 0) {
      parts.push(current);
      current = "";
      continue;
    }
    current += char;
  }
  parts.push(current);
  return parts;
}

interface TransitionSegment {
  property: string;
  allowDiscrete: boolean;
}

function transitionSegments(property: string, value: string): TransitionSegment[] {
  if (property === "transition-property") {
    return splitTopLevel(value)
      .map((part) => part.trim().toLowerCase())
      .filter((part) => part.length > 0 && part !== "none")
      .map((part) => ({ property: part, allowDiscrete: false }));
  }
  if (property !== "transition") return [];

  const segments: TransitionSegment[] = [];
  for (const raw of splitTopLevel(value)) {
    const segment = raw.trim();
    if (!segment || segment === "none") continue;
    const match = /^([a-z-]+)/.exec(segment);
    if (!match?.[1]) continue;
    segments.push({
      property: match[1],
      allowDiscrete: /\ballow-discrete\b/.test(segment),
    });
  }
  return segments;
}

function escapeRegExp(value: string): string {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

export interface MotionAnalysis {
  violations: string[];
  files: number;
  keyframes: string[];
}

export function analyzeMotionSources(
  sources: readonly MotionCssSource[],
  docsPageText?: string,
): MotionAnalysis {
  const violations: string[] = [];
  const keyframeDefs = new Map<string, Array<{ path: string; line: number; body: string }>>();
  const animatedRefs = new Set<string>();
  const reducedSelectors: string[] = [];

  const parsed = sources.map((source) => ({
    path: source.path,
    root: parseMotionCss(source.css),
  }));

  const motionTokenDefinitions = new Set([
    ...Object.keys(SHIN_DURATIONS).map((key) => `--shin-duration-${key}`),
    ...Object.keys(SHIN_EASINGS).map((key) => `--shin-ease-${key}`),
    ...Object.keys(SHIN_MOTIONS).map((key) => `--shin-motion-${key}`),
    "--shin-transition-fast",
    "--shin-transition-normal",
    "--shin-transition-slow",
    "--shin-transition-spatial",
    "--shin-animation-iteration",
  ]);

  // First pass: collect reduced-motion selectors and keyframe definitions.
  for (const { path, root } of parsed) {
    walkBlocks(root, (block) => {
      const keyframeMatch = /^@keyframes\s+([a-z0-9-]+)/.exec(block.prelude);
      if (keyframeMatch?.[1]) {
        const body = block.children
          .map(
            (step) =>
              `${step.prelude}{${step.declarations
                .map((decl) => `${decl.property}:${collapse(decl.value)}`)
                .join(";")}}`,
          )
          .join("|");
        const list = keyframeDefs.get(keyframeMatch[1]) ?? [];
        list.push({ path, line: block.line, body });
        keyframeDefs.set(keyframeMatch[1], list);
      }

      if (
        /^@media\b/.test(block.prelude) &&
        /prefers-reduced-motion:\s*reduce/.test(block.prelude)
      ) {
        const collect = (child: MotionBlock) => {
          if (!/^@(?:media|supports|layer)\b/.test(child.prelude)) {
            reducedSelectors.push(child.prelude);
          }
          for (const nested of child.children) collect(nested);
        };
        collect(block);
      }
    });
  }

  const reducedText = reducedSelectors.join("\n");

  // Second pass: validate declarations, keyframe steps, loops, and transitions.
  for (const { path, root } of parsed) {
    walkBlocks(root, (block) => {
      const isKeyframeStep = block.parent !== null && /^@keyframes\s+/.test(block.parent.prelude);

      const iteration = block.declarations.find(
        (decl) => decl.property === "animation-iteration-count",
      );
      const normalizedIteration = iteration ? collapse(iteration.value) : "";

      if (
        iteration &&
        /\binfinite\b/.test(iteration.value) &&
        normalizedIteration !== INFINITE_ITERATION
      ) {
        violations.push(
          `${path}:${iteration.line}  animation-iteration-count uses raw infinite → ${INFINITE_ITERATION}`,
        );
      }

      for (const decl of block.declarations) {
        const { property, value, line, allow } = decl;

        for (const match of value.matchAll(MOTION_TOKEN_FALLBACK)) {
          violations.push(
            `${path}:${line}  ${property} uses a motion-token fallback (${match[0]}…) → tokens are always defined`,
          );
        }

        for (const match of value.matchAll(MOTION_TOKEN_REF)) {
          const token = match[1];
          if (token && !motionTokenDefinitions.has(token)) {
            violations.push(`${path}:${line}  ${property} references undefined ${token}`);
          }
        }

        if (isKeyframeStep && !allow && !ALLOWED_KEYFRAME_PROPS.has(property)) {
          violations.push(
            `${path}:${line}  keyframe animates "${property}" → use transform/opacity/SVG paint or add a ${ALLOW_MARKER} comment`,
          );
        }

        if (property === "animation" || property === "animation-name") {
          const references = value.replace(PURE_TOKEN_VAR, " ");
          for (const match of references.matchAll(/\bshin-[a-z0-9-]+\b/g)) {
            animatedRefs.add(match[0]);
          }
        }

        if (property === "animation" && /\binfinite\b/.test(value)) {
          if (normalizedIteration !== INFINITE_ITERATION) {
            violations.push(
              `${path}:${line}  infinite animation must declare animation-iteration-count: ${INFINITE_ITERATION}`,
            );
          }
        }

        if (!MOTION_TIMING_PROPS.has(property)) continue;

        const stripped = value.replace(PURE_TOKEN_VAR, " ").replace(/\s+/g, " ");
        const rawTimes = [...stripped.matchAll(TIME_LITERAL)].filter(
          (match) => Number(match[0].replace(/(?:ms|s)$/, "")) !== 0,
        );

        if (rawTimes.length > 0) {
          if (!allow) {
            violations.push(
              `${path}:${line}  ${property} uses raw timing "${rawTimes[0]?.[0]}" → use --shin-duration-* or add a ${ALLOW_MARKER} comment`,
            );
          } else {
            const classes = [...block.prelude.matchAll(/\.[a-z][a-z0-9_-]*/g)].map(
              (match) => match[0],
            );
            for (const cls of classes) {
              const disabled = new RegExp(`${escapeRegExp(cls)}(?![a-z0-9_-])`).test(reducedText);
              if (!disabled) {
                violations.push(
                  `${path}:${line}  ${property} allows raw timing on ${cls} but no prefers-reduced-motion rule disables it`,
                );
              }
            }
          }
        }

        if (EASING_LITERAL.test(stripped) && !allow) {
          violations.push(
            `${path}:${line}  ${property} uses a raw easing → use --shin-ease-* or add a ${ALLOW_MARKER} comment`,
          );
        }

        if (property === "transition" || property === "transition-property") {
          for (const segment of transitionSegments(property, value)) {
            if (BANNED_TRANSITION_PROPS.has(segment.property) && !allow) {
              violations.push(
                `${path}:${line}  transition animates "${segment.property}" → use transform/opacity or add a ${ALLOW_MARKER} comment`,
              );
            }
            if (
              (segment.property === "display" || segment.property === "overlay") &&
              !segment.allowDiscrete
            ) {
              violations.push(
                `${path}:${line}  transition animates discrete "${segment.property}" without allow-discrete`,
              );
            }
          }
        }
      }
    });
  }

  for (const [name, defs] of keyframeDefs) {
    const first = defs[0];
    if (first) {
      for (const other of defs.slice(1)) {
        if (other.body !== first.body) {
          violations.push(
            `${other.path}:${other.line}  @keyframes ${name} differs from ${first.path}:${first.line} → duplicate keyframes must stay identical`,
          );
        }
      }
    }
    if (!animatedRefs.has(name)) {
      for (const def of defs) {
        violations.push(
          `${def.path}:${def.line}  @keyframes ${name} is never referenced by an animation declaration`,
        );
      }
    }
  }

  if (docsPageText !== undefined) {
    const table = /const KEYFRAMES = \[([\s\S]*?)\] as const;/.exec(docsPageText)?.[1];
    if (!table) {
      violations.push("apps/docs/app/docs/motion/page.tsx is missing the KEYFRAMES table");
    } else {
      const documented = new Set(
        [...table.matchAll(/\bshin-[a-z0-9-]+\b/g)].map((match) => match[0]),
      );
      for (const name of keyframeDefs.keys()) {
        if (!documented.has(name)) {
          violations.push(`docs motion keyframe table is missing "${name}"`);
        }
      }
      for (const name of documented) {
        if (!keyframeDefs.has(name)) {
          violations.push(`docs motion keyframe table lists unknown "${name}"`);
        }
      }
    }
  }

  return {
    violations,
    files: sources.length,
    keyframes: [...keyframeDefs.keys()].toSorted(),
  };
}

if (import.meta.main) {
  const sources = walkFiles(CORE_DIR, { extensions: [".css"] }).map((file) => ({
    path: relative(ROOT, file),
    css: readFileSync(file, "utf8"),
  }));
  const docsPageText = readFileSync(DOCS_MOTION_PAGE, "utf8");
  const result = analyzeMotionSources(sources, docsPageText);

  if (result.violations.length > 0) {
    console.error(`✖ Found ${result.violations.length} motion contract violation(s):\n`);
    for (const violation of result.violations) console.error(`  • ${violation}`);
    console.error(
      `\nUse --shin-duration-* / --shin-ease-* tokens, declare animation-iteration-count: ${INFINITE_ITERATION} on loops, and mark documented exceptions with a \`${ALLOW_MARKER}\` comment.`,
    );
    process.exit(1);
  }

  console.log(
    `✔ Motion contract verified across ${result.files} stylesheets (${result.keyframes.length} keyframes, tokens, reduced-motion rules, and docs keyframe table in sync).`,
  );
}
