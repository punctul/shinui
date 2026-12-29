"use client";

import { Alert, AlertDescription, AlertTitle } from "@punctul/core/alert";
import { Button } from "@punctul/core/button";
import { SHIN_ICON_SIZES as ICONS } from "@punctul/tokens";
import { TriangleAlert } from "lucide-react";
import { Component, type ReactNode } from "react";

interface PlaygroundErrorBoundaryProps {
  children: ReactNode;
}

interface PlaygroundErrorBoundaryState {
  error: Error | null;
}

/** Keeps a broken demo from taking down the whole documentation page. */
export class PlaygroundErrorBoundary extends Component<
  PlaygroundErrorBoundaryProps,
  PlaygroundErrorBoundaryState
> {
  state: PlaygroundErrorBoundaryState = { error: null };

  static getDerivedStateFromError(error: Error): PlaygroundErrorBoundaryState {
    return { error };
  }

  render() {
    if (this.state.error) {
      return (
        <Alert color="danger" startSlot={<TriangleAlert size={ICONS.md} />} className="mt-lg w-fit">
          <AlertTitle>Playground failed to render.</AlertTitle>
          <AlertDescription>{this.state.error.message}</AlertDescription>
          <Button
            type="button"
            variant="outline"
            density="compact"
            className="mt-sm w-fit"
            onClick={() => this.setState({ error: null })}
          >
            Retry
          </Button>
        </Alert>
      );
    }

    return this.props.children;
  }
}
