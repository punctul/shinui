import type { ShinDensity } from "@punctul/tokens";
import { Button } from "../button";

export interface CalendarFooterProps {
  density: ShinDensity;
  showTodayButton: boolean;
  todayLabel: string;
  onToday: () => void;
}

/** Internal Calendar footer. */
export function CalendarFooter({
  density,
  showTodayButton,
  todayLabel,
  onToday,
}: CalendarFooterProps) {
  if (!showTodayButton) return null;

  return (
    <div className="shin-calendar-footer">
      <Button variant="ghost" density={density} onClick={onToday}>
        {todayLabel}
      </Button>
    </div>
  );
}
