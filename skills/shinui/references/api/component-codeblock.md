<!-- AUTO-GENERATED from apps/docs/content/components/codeblock/doc.ts by apps/docs/scripts/build-agent-skill.ts. Do not edit. -->

# CodeBlock

> React Server Component (RSC) · [Live documentation](/docs/components/codeblock)

Syntax-highlighted code block with an internal micro-lexer, line numbers, terminal dots, and a copy action.

## Installation

Eject the source into your project:

```bash
npx shinui add codeblock
```

Or import the published package:

```tsx
import { CodeBlock } from "@punctul/core/codeblock";
import { CopyButton } from "@punctul/core/codeblock/copy";
```

## Props

### CodeBlock

| Property | Type | Default | Description |
| :--- | :--- | :--- | :--- |
| code | string | — | Raw source code string to highlight (children are rendered as a fallback) |
| language | string | 'tsx' | Programming language identifier for syntax grammar |
| variant | 'terminal' \| 'file' \| 'ghost' | 'file' | Chrome and background style (terminal dots, file tab, or ghost bare block) |
| density | 'compact' \| 'default' \| 'ultra' | 'compact' | Padding and font size density |
| showLineNumbers | boolean | false | Displays numbered line column on left side |
| highlightLines | number[] | [] | Array of line numbers highlighted with distinct accent |
| copyable | boolean | true | Displays copy button in top right corner |
| filename | string | — | File name or title displayed in the header tab |
| trustedHtml | string | — | Pre-highlighted, TRUSTED HTML markup injected via dangerouslySetInnerHTML; never pass raw user input. Used instead of the internal micro-lexer |
| maxHeight | number \| string | — | Caps the code viewport height and turns it into a scroll area |
| copyText | string | — | Plain text copied to the clipboard for `trustedHtml`-only blocks |

### CopyButton

| Property | Type | Default | Description |
| :--- | :--- | :--- | :--- |
| text * | string | — | Source string copied to the clipboard |
| timeout | number | 2000 | Milliseconds the copied state stays visible |
| label | string | 'Copy code' | Accessible label of the idle button |
| copiedLabel | string | 'Copied' | Accessible label shown after a successful copy |
| errorLabel | string | 'Copy failed' | Accessible label announced when the clipboard write is rejected (also surfaced in a hidden live region) |
| color | ShinColorProp | — | Semantic intent token or custom CSS color for the copy button |
| variant | 'solid' \| 'soft' \| 'outline' \| 'ghost' | 'outline' | Visual skin forwarded to the underlying Button |
| density | 'compact' \| 'default' \| 'ultra' | 'ultra' | Control density forwarded to the underlying Button |

### highlightCode

| Property | Type | Default | Description |
| :--- | :--- | :--- | :--- |
| code | string | — | Runs the internal micro-lexer and returns highlighted HTML lines (theme via shin-code-* CSS custom properties) |

### highlightLine

| Property | Type | Default | Description |
| :--- | :--- | :--- | :--- |
| line | string | — | Highlights a single line of code; used internally by the full-block highlighter |

## Source

/docs/components/codeblock
