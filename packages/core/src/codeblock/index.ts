export { CodeBlock } from "./CodeBlock";
export { highlightCode, highlightLine } from "./micro-highlighter";
export * from "./types";

// The clipboard island is a client component and ships from the "copy" nested
// entry so this subpath stays a pure Server Component bundle.
