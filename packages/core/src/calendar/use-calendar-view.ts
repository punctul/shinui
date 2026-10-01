"use client";

import { useState } from "react";
import type { CalendarCaptionLayout } from "./types";

export type CalendarView = "day" | "month" | "year";

interface ViewState {
  layout: CalendarCaptionLayout;
  view: CalendarView;
}

/**
 * Internal calendar level state.
 *
 * The visible level is derived from `captionLayout`: non-level captions always
 * render the day grid, so switching layouts never requires a state-sync effect.
 */
export function useCalendarView(captionLayout: CalendarCaptionLayout) {
  const [state, setState] = useState<ViewState>({ layout: captionLayout, view: "day" });

  // Adjust state during render when the layout prop changes (React's documented
  // alternative to a synchronization effect). The next render starts at day.
  if (state.layout !== captionLayout) {
    setState({ layout: captionLayout, view: "day" });
  }
  const view: CalendarView = state.layout === captionLayout ? state.view : "day";

  const setView = (nextView: CalendarView) => {
    setState({ layout: captionLayout, view: nextView });
  };

  return { view, setView };
}
