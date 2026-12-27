import type { ShinDensity } from "@punctul/tokens";
import { Button } from "../button";

interface CalendarFooterProps {
  density: ShinDensity | undefined;
  showTodayButton: boolean;
  todayLabel: string;
  todayDisabled?: boolean | undefined;
  onToday: () => void;
}

/** Internal Calendar footer. */
export function CalendarFooter({
  density,
  showTodayButton,
  todayLabel,
  todayDisabled = false,
  onToday,
}: CalendarFooterProps) {
  if (!showTodayButton) return null;

  return (
    <div className="shin-calendar-footer">
      <Button variant="ghost" density={density} disabled={todayDisabled} onClick={onToday}>
        {todayLabel}
      </Button>
    </div>
  );
}
