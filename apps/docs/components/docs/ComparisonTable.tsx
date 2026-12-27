import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@punctul/core/table";
import { Text } from "@punctul/core/typography";
import { cn } from "@punctul/shared/style";
import type { ComparisonRow } from "@/content/comparison";
import { MutedCell, StrongCell } from "./TableCellText";

interface ComparisonTableProps {
  rows: readonly ComparisonRow[];
  className?: string | undefined;
  showNote?: boolean;
}

/**
 * Capability-level comparison. The table intentionally uses "typical
 * alternative" rather than naming a winner; competitor details change faster
 * than a docs site should promise.
 */
export function ComparisonTable({ rows, className, showNote = true }: ComparisonTableProps) {
  return (
    <div className={cn("space-y-sm", className)}>
      <Table
        density="compact"
        className="min-w-[36rem]"
        containerProps={{
          tabIndex: 0,
          role: "region",
          "aria-label": "Capability comparison table",
        }}
      >
        <TableHeader>
          <TableRow>
            <TableHead scope="col">Dimension</TableHead>
            <TableHead scope="col">ShinUI</TableHead>
            <TableHead scope="col">Typical alternative</TableHead>
            <TableHead scope="col">Why it matters</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {rows.map((row) => (
            <TableRow key={row.dimension}>
              <StrongCell>{row.dimension}</StrongCell>
              <TableCell>{row.shinui}</TableCell>
              <MutedCell>{row.typical}</MutedCell>
              <MutedCell>{row.note ?? "—"}</MutedCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
      {showNote && (
        <Text variant="muted">
          Competitor capabilities and versions change constantly. Use this table to frame the
          decision, then verify the current behavior in each project&apos;s own documentation.
        </Text>
      )}
    </div>
  );
}
