# Recipes

Copy the shape, adapt the data, and read the matching API reference before changing props.

## 1. Server card and action button

```tsx
// app/page.tsx — Server Component (no "use client")
import { Button } from "@punctul/core/button";
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from "@punctul/core/card";
import { Text } from "@punctul/core/typography";

export default function Page() {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Production dashboard</CardTitle>
      </CardHeader>
      <CardContent>
        <Text variant="muted">Last deploy 12 minutes ago.</Text>
      </CardContent>
      <CardFooter>
        <Button href="/projects">Open project</Button>
        <Button variant="ghost">Dismiss</Button>
      </CardFooter>
    </Card>
  );
}
```

Use `Button href` only when the control should look like a button while navigating. Ordinary
navigation links stay native anchors.

## 2. Modal with a trigger and a footer

```tsx
"use client";

import { Button } from "@punctul/core/button";
import {
  Modal,
  ModalClose,
  ModalContent,
  ModalFooter,
  ModalHeader,
  ModalTitle,
  ModalTrigger,
} from "@punctul/core/modal";

export function DeleteProjectDialog({ onConfirm }: { onConfirm: () => void }) {
  return (
    <Modal>
      <ModalTrigger render={<Button color="danger">Delete project</Button>} />
      <ModalContent>
        <ModalHeader>
          <ModalTitle>Delete this project?</ModalTitle>
        </ModalHeader>
        <ModalFooter>
          <ModalClose render={<Button variant="outline">Cancel</Button>} />
          <Button color="danger" onClick={onConfirm}>
            Delete
          </Button>
        </ModalFooter>
      </ModalContent>
    </Modal>
  );
}
```

Use `AlertDialog` instead when the action is destructive and must be a blocking confirmation with
no backdrop dismissal.

## 3. Form with a Server Action

```tsx
// app/users/new/page.tsx — Server Component
import { Form, FormControl, FormField, FormLabel, FormMessage, FormSubmit } from "@punctul/core/form";
import { Input } from "@punctul/core/input";

export default function NewUserPage() {
  async function createUser(formData: FormData) {
    "use server";
    // Validate and persist. Throw or return field errors for the form.
    const email = String(formData.get("email") ?? "");
    if (!email.includes("@")) throw new Error("Invalid email");
  }

  return (
    <Form action={createUser}>
      <FormField name="email">
        <FormLabel required>Email</FormLabel>
        <FormControl>
          <Input type="email" required />
        </FormControl>
        <FormMessage />
      </FormField>
      <FormSubmit>Create user</FormSubmit>
    </Form>
  );
}
```

For client-side validation, pass `schema` or use HTML5 constraints. For server errors, pass
`serverErrors` from `useActionState`. Do not hand-wire label/input/error IDs.

## 4. Sortable, filterable table

```tsx
"use client";

import { DataTable, type ColumnDef } from "@punctul/core/table/data";

interface Service {
  id: number;
  name: string;
  status: string;
}

const columns: ColumnDef<Service>[] = [
  { id: "name", header: "Service", accessorKey: "name", enableSorting: true },
  { id: "status", header: "Status", accessorKey: "status" },
];

export function ServicesTable({ services }: { services: Service[] }) {
  return (
    <DataTable
      data={services}
      columns={columns}
      getRowId={(row) => row.id}
      enableSorting
      enableFiltering
    />
  );
}
```

Add `virtualized` and `virtualHeight` for large result sets. Keep static tables on
`@punctul/core/table` instead of importing the client DataTable entry.

## 5. Line chart

```tsx
"use client";

import { LineChart } from "@punctul/core/line-chart";

const latency = [
  { time: "00:00", value: 42 },
  { time: "06:00", value: 38 },
  { time: "12:00", value: 61 },
  { time: "18:00", value: 55 },
];

export function LatencyChart() {
  return (
    <LineChart
      data={latency}
      xKey="time"
      color="primary"
      ariaLabel="API latency over the last 24 hours"
      tooltipValueLabel="Latency (ms)"
    />
  );
}
```

Client chart families are `LineChart`, `AreaChart`, `BarChart`, `ScatterChart`, and
`CandlestickChart`; `BoxPlotChart`, `DonutChart`, `FunnelChart`, `GaugeChart`, `HeatmapChart`,
`RadarChart`, `RadialBarChart`, `SankeyChart`, `Sparkline`, `TreemapChart`, and `WaterfallChart`
are RSC-safe. Use `@punctul/core/chart` for static primitives and `@punctul/core/chart/interactive`
only when composing a custom interactive chart.

## 6. Searchable combobox

```tsx
"use client";

import {
  Combobox,
  ComboboxContent,
  ComboboxEmpty,
  ComboboxInput,
  ComboboxItem,
  ComboboxList,
  ComboboxTrigger,
} from "@punctul/core/combobox";

const frameworks = ["Next.js", "React", "Vite", "Bun"];

export function FrameworkPicker({
  value,
  onValueChange,
}: {
  value: string;
  onValueChange: (value: string) => void;
}) {
  return (
    <Combobox value={value} onValueChange={onValueChange}>
      <ComboboxTrigger aria-label="Framework" placeholder="Choose a framework" />
      <ComboboxContent>
        <ComboboxInput placeholder="Search frameworks…" />
        <ComboboxList>
          <ComboboxEmpty>No frameworks found.</ComboboxEmpty>
          {frameworks.map((framework) => (
            <ComboboxItem key={framework} value={framework}>
              {framework}
            </ComboboxItem>
          ))}
        </ComboboxList>
      </ComboboxContent>
    </Combobox>
  );
}
```

For a simple native select, use `NativeSelect` from `@punctul/core/select/native`. For a custom
non-searchable dropdown, use `Select`.

## 7. Large list

```tsx
"use client";

import { VirtualList } from "@punctul/core/virtual-list";

export function EventFeed({ events }: { events: { id: string; title: string }[] }) {
  return (
    <VirtualList data={events} itemHeight={56} overscan={6} style={{ height: 480 }}>
      {(event) => (
        <div key={event.id} className="flex h-14 items-center px-md">
          {event.title}
        </div>
      )}
    </VirtualList>
  );
}
```

Use `DataTable` for tabular data, `VirtualGrid` for card grids, and `TreeView` for hierarchies.
Do not render thousands of rows without virtualization.

