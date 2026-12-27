# RSC and client boundaries

ShinUI is server-first. Most components are React Server Components (zero client JS); interactive
behavior lives in explicit client entrypoints or client sub-components.

## The rule

- A **server component** can render a **client component**. That does not make the page a client
  component.
- Add `"use client"` only to the file that actually needs state, effects, refs, event handlers, or
  browser APIs.
- Keep the client island as small as possible; pass serializable data from the server component.

## Entrypoint map

| Import | Kind | Use for |
| :--- | :--- | :--- |
| `@punctul/core/button` | Server | Static buttons, links, form actions. |
| `@punctul/core/button/interactive` | Client | Ripple, loading state, haptic feedback. |
| `@punctul/core/card`, `badge`, `alert`, `typography` | Server | Layout and presentation. |
| `@punctul/core/table` | Server | Static semantic table primitives. |
| `@punctul/core/table/data` | Client | DataTable with sorting, filtering, selection, virtualization. |
| `@punctul/core/chart` | Server | Static chart primitives and layout helpers. |
| `@punctul/core/chart/interactive` | Client | Tooltip, crosshair, brush zoom, interactive legend. |
| `@punctul/core/line-chart`, `area-chart`, `bar-chart`, `scatter-chart`, `candlestick-chart` | Client | Interactive chart families (they use client interaction/reduced-motion hooks). |
| `@punctul/core/box-plot-chart`, `donut-chart`, `funnel-chart`, `gauge-chart`, `heatmap-chart`, `radar-chart`, `radial-bar-chart`, `sankey-chart`, `sparkline`, `treemap-chart`, `waterfall-chart` | Server | Static RSC-safe chart families; interactive tooltips are opt-in subpaths (for example `heatmap-chart/interactive`). |
| `@punctul/core/modal`, `alert-dialog`, `popover`, `dropdown-menu`, `tooltip` | Client | Interactive overlays. |
| `@punctul/core/nav` | Server | Navigation landmarks, sections, labels, anchors. |
| `@punctul/core/nav/interactive` | Client | Router-driven active links. |
| `@punctul/core/select/native` | Server | Native `<select>` wrapper. |
| `@punctul/core/select` | Client | Custom floating select. |
| `@punctul/primitives/*` | Client | Headless hooks; only inside `"use client"` files. |

When unsure, check the reference file for the component: it states **React Server Component (RSC)**
or **Client component**.

## Pattern: server page, small client island

```tsx
// app/projects/page.tsx — Server Component (no directive)
import { Button } from "@punctul/core/button";
import { Card, CardContent, CardHeader, CardTitle } from "@punctul/core/card";
import { ProjectActions } from "./project-actions";

export default async function ProjectsPage() {
  const projects = await listProjects();

  return (
    <div className="grid gap-md">
      {projects.map((project) => (
        <Card key={project.id}>
          <CardHeader>
            <CardTitle>{project.name}</CardTitle>
          </CardHeader>
          <CardContent>
            <ProjectActions projectId={project.id} />
            <Button href={`/projects/${project.id}`} variant="outline">
              Open
            </Button>
          </CardContent>
        </Card>
      ))}
    </div>
  );
}
```

```tsx
// app/projects/project-actions.tsx — the only client island
"use client";

import { Modal, ModalClose, ModalContent, ModalTitle, ModalTrigger } from "@punctul/core/modal";
import { Button } from "@punctul/core/button";
import { deleteProject } from "./actions";

export function ProjectActions({ projectId }: { projectId: string }) {
  return (
    <Modal>
      <ModalTrigger render={<Button color="danger">Delete</Button>} />
      <ModalContent>
        <ModalTitle>Delete project?</ModalTitle>
        <ModalClose render={<Button variant="outline">Cancel</Button>} />
        <form action={deleteProject}>
          <input type="hidden" name="id" value={projectId} />
          <Button type="submit" color="danger">
            Delete
          </Button>
        </form>
      </ModalContent>
    </Modal>
  );
}
```

The server page imports a client component; it does not need `"use client"` itself.

## Common mistakes

### Adding `"use client"` to a page

```tsx
// Don't: turns the whole tree into a client bundle
"use client";

export default function Page() {
  return <Button>Save</Button>;
}
```

Move the interactive part into its own file instead.

### Using hooks in a server component

`useState`, `useEffect`, `useRef`, `useActionState`, and event handlers need a client component.
A server component can render a client component that uses them.

### Reaching for `ButtonInteractive` by default

Use `Button` unless the interaction genuinely needs ripple, loading, or haptic feedback. Every
client entrypoint adds bundle weight.

### Importing the interactive layer for static data

Use `@punctul/core/table` for static tables and `@punctul/core/chart` for static chart primitives.
Only import `table/data` or `chart/interactive` when the interaction is needed.

### Passing non-serializable props across the boundary

Server components can pass serializable values to client components. Do not pass functions,
class instances, or DOM nodes unless the client component is the one creating them.

## Data flow

- Fetch data in the server component.
- Pass plain rows/objects to client components.
- Keep mutations in Server Actions or route handlers.
- Use `useActionState`/`useOptimistic` inside the client island for pending and optimistic UI.
- Do not fetch from `useEffect` when a server component can fetch instead.

## Entrypoints added for newer features

- `AlertDialog`: use `@punctul/core/alert-dialog/slots` for server-safe `AlertDialogHeader` and `AlertDialogFooter`.
- Hooks: `useStickToBottom` is `@punctul/primitives/performance`; `useSelection` is `@punctul/primitives/state`; `useFormReset` is `@punctul/primitives/form`.
- Pure helpers: `parseAnsi` from `@punctul/shared/ansi`; `diffLines` from `@punctul/shared/diff`.
