# Styling, tokens, and density

ShinUI components own their skin. Consumer code chooses intent through props and tokens; it does
not re-create the component's CSS.

## The component-first rule

1. **Component before markup.** If ShinUI ships the UI need, render it.
2. **Props before `className`.** `className` is layout-only: display, flex/grid, alignment, gap,
   size, margin, position, overflow, responsive visibility.
3. **Do not restate defaults.** `CardTitle` already owns the title scale; `Text variant="muted"`
   already owns the color/size. Adding typography utilities duplicates the component.
4. **Three repetitions become a component.** If the same visual recipe appears three times and no
   ShinUI component covers it, extract a local component or propose a core addition.

## `className` is layout-only

Allowed:

```tsx
<Card className="mt-lg max-w-content">
<Button className="w-full md:w-auto">
<Text className="mt-xs">
```

Not allowed:

```tsx
// Wrong: overrides surface/typography/padding owned by the component
<Card className="rounded-xl bg-slate-900 p-6 text-white shadow-lg">
<Button className="bg-red-500 px-8 font-bold text-white">
<Text className="text-sm font-semibold text-gray-500">
```

Use the component's API instead:

```tsx
<Button color="danger" density="compact" variant="solid">
<Text variant="small">
```

If a visual change is not expressible through props, compose a new component instead of fighting
the existing one with utilities.

## Tokens

Use CSS custom properties from `@punctul/tokens`:

| Purpose | Examples |
| :--- | :--- |
| Surfaces | `--shin-bg`, `--shin-surface`, `--shin-surface-secondary` |
| Text | `--shin-fg`, `--shin-fg-muted`, `--shin-fg-subtle` |
| Intent | `--shin-primary`, `--shin-secondary`, `--shin-accent`, `--shin-success`, `--shin-warning`, `--shin-danger`; on soft/outline/ghost surfaces use `--shin-c-ink` (or `--shin-warning-text`) |
| Borders | `--shin-border`, `--shin-border-subtle`, `--shin-border-control`, `--shin-border-hover`; use `--shin-border-control` for interactive control outlines (≥3:1) |
| Radius | `--shin-radius-sm`, `--shin-radius-md`, `--shin-radius-lg`, `--shin-radius-full` |
| Shadow | `--shin-shadow-sm`, `--shin-shadow-md`, `--shin-shadow-lg` |
| Typography | `--shin-text-*`, `--shin-leading-*`, `--shin-tracking-*`, `--shin-weight-*` |

Never hard-code hex/rgb colors or ad-hoc spacing for component chrome. Tokens automatically adapt
to light/dark mode.

## Density

Components that support density use exactly three values:

- `compact` — denser controls for dashboards and consoles.
- `default` — standard product UI.
- `ultra` — minimal padding for logs, HUDs, and very dense grids.

```tsx
<Button density="compact">Filter</Button>
<Table density="compact">…</Table>
<Form density="ultra">…</Form>
```

Do not invent `comfortable`, `cozy`, `large`, etc. Do not use density to compensate for a heading
or font-size problem. Density is passed per component via `density`; a wrapper `[data-density]`
only rescopes raw CSS, because components emitting their own `data-density="default"` reset it.
Under `@media (pointer: coarse)`, interactive controls (including `.shin-control` surfaces,
Checkbox/Radio labels, OTP boxes, and ColorPicker swatches) promote to `--shin-touch-target` (44px).

## Color intent

Use the `color` prop for semantic intent, not raw palette values:

```tsx
<Button color="danger">Delete</Button>
<Badge color="warning">Degraded</Badge>
<Alert color="success">Deployment complete</Alert>
```

Allowed intents are documented per component; common values are `primary`, `secondary`, `accent`,
`success`, `warning`, `danger`, and `default`. Custom CSS colors are supported where the component
documents `ShinColorProp`, but prefer tokens.

## Variants

Variants describe the surface treatment, not the intent:

```tsx
<Button variant="solid" color="primary">Save</Button>
<Button variant="outline" color="danger">Delete</Button>
<Button variant="ghost">Cancel</Button>
<Card variant="elevated">…</Card>
```

Do not invent variants or combine two layers of styling to imitate one. Read the component
reference for its exact union.

## Data attributes and CSS

ShinUI uses data attributes for variants and states:

- `[data-variant="…"]`
- `[data-color="…"]`
- `[data-density="compact|default|ultra"]`
- `[data-orientation="horizontal|vertical"]`
- `[data-state="open|closed|active|inactive"]`
- `[aria-selected="true"]`, `[aria-invalid="true"]`, `:disabled`

Do not create dynamic state classes such as `shin-button-selected`. Query ARIA/data attributes, or
compose the component that owns the state.

## Tailwind and app CSS

- Tailwind layout utilities are fine for placement.
- Do not use Tailwind color/typography/surface utilities to re-skin a ShinUI component in app
  shells.
- App-specific classes must use the `shin-` prefix for public CSS or `shin-docs-*` for
  documentation-only recipes. Never fork a component's `shin-*` class.
- Use `cn(...)` only to join layout classes; it intentionally does not resolve conflicting
  utilities.

## Motion

- Animate only `transform`/`opacity` or cheap SVG paint (`stroke-dashoffset`, `fill`, `stroke`);
  never `width`, `height`, `top`, `left`, `background-position`, or `filter` without a documented
  exception.
- Every duration/easing comes from `--shin-duration-*` / `--shin-ease-*`; infinite loops declare
  `animation-iteration-count: var(--shin-animation-iteration, infinite)`.
- Respect `prefers-reduced-motion`; motion components and hooks already do.

## Accessibility

- Give every icon-only button an `aria-label`.
- Keep `FormLabel` / `FormControl` / `FormMessage` wired through `FormField`.
- Do not remove focus outlines; use the component's focus styles.
- Do not disable keyboard handlers or `aria-*` state owned by overlays.
- For charts, supply `ariaLabel` and keep the accessible data table unless there is a documented
  reason not to.
