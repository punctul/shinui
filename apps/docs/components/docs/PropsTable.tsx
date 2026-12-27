import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@punctul/core/table";
import { InlineCode, Text } from "@punctul/core/typography";
import { VisuallyHidden } from "@punctul/core/visually-hidden";
import type { DocPropItem } from "@/content/types";
import { MutedCell } from "./TableCellText";

interface PropsTableProps {
  props: DocPropItem[];
  emptyMessage?: string | undefined;
  kind?: "props" | "returns";
  showDefault?: boolean;
}

export function PropsTable({
  props,
  emptyMessage,
  kind = "props",
  showDefault = kind === "props",
}: PropsTableProps) {
  if (props.length === 0) {
    return (
      <Text variant="muted" className="mt-lg mb-2xl">
        {emptyMessage ??
          (kind === "returns"
            ? "Returns void or no return value."
            : "Inherits standard HTML attributes with no required component-specific props.")}
      </Text>
    );
  }

  // Check if any prop has a specific subcomponent declared
  const hasSubcomponents = props.some((p) => p.component !== undefined);
  if (!hasSubcomponents) {
    return renderSingleTable(props, kind, showDefault);
  }

  // Group props by component
  const groups = new Map<string, DocPropItem[]>();
  for (const item of props) {
    const compName = item.component || "Root Component";
    const group = groups.get(compName);
    if (group) {
      group.push(item);
    } else {
      groups.set(compName, [item]);
    }
  }

  return (
    <div className="mt-lg mb-2xl flex flex-col gap-2xl">
      {Array.from(groups.entries()).map(([compName, compProps]) => (
        <div key={compName} className="flex flex-col gap-sm">
          <div className="flex items-center gap-sm mb-2xs">
            <InlineCode>{compName.startsWith("<") ? compName : `<${compName}>`}</InlineCode>
            <Text as="span" variant="caption">
              ({compProps.length} {compProps.length === 1 ? "prop" : "props"})
            </Text>
          </div>
          {renderSingleTable(compProps, kind, showDefault)}
        </div>
      ))}
    </div>
  );
}

function renderSingleTable(items: DocPropItem[], kind: "props" | "returns", showDefault: boolean) {
  return (
    <Table
      density="default"
      className="min-w-[36rem]"
      containerProps={{
        tabIndex: 0,
        role: "region",
        "aria-label": kind === "returns" ? "Return value properties" : "Component props",
      }}
    >
      <TableHeader>
        <TableRow>
          <TableHead className={showDefault ? "w-[22%]" : "w-1/4"}>
            {kind === "returns" ? "Return Key / Property" : "Property"}
          </TableHead>
          <TableHead className={showDefault ? "w-[25%]" : "w-[30%]"}>Type</TableHead>
          {showDefault && <TableHead className="w-[15%]">Default</TableHead>}
          <TableHead className={showDefault ? "w-[38%]" : "w-[45%]"}>Description</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {items.map((p) => (
          <TableRow key={`${p.component ?? ""}-${p.name}`}>
            <TableCell>
              <InlineCode>{p.name}</InlineCode>
              {p.required && (
                <Text as="span" color="danger" className="ml-2xs">
                  <strong aria-hidden="true">*</strong>
                  <VisuallyHidden> (required)</VisuallyHidden>
                </Text>
              )}
            </TableCell>
            <TableCell>
              <InlineCode>{p.type}</InlineCode>
            </TableCell>
            {showDefault && (
              <TableCell>
                <InlineCode>{p.defaultValue ?? "-"}</InlineCode>
              </TableCell>
            )}
            <MutedCell>{p.description}</MutedCell>
          </TableRow>
        ))}
      </TableBody>
    </Table>
  );
}
