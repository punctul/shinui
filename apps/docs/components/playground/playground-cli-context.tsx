"use client";

import { createContext, type ReactNode, use } from "react";

const PlaygroundCliContext = createContext<string | undefined>(undefined);

export function PlaygroundCliProvider({
  cliEject,
  children,
}: {
  cliEject: string | undefined;
  children: ReactNode;
}) {
  return <PlaygroundCliContext value={cliEject}>{children}</PlaygroundCliContext>;
}

export function usePlaygroundCli(): string | undefined {
  return use(PlaygroundCliContext);
}
